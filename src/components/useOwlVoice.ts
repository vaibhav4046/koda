import { useCallback, useEffect, useRef, useState } from "react";
import { AVATARS, DEFAULT_AVATAR } from "@/lib/avatars";
import type { AvatarId } from "@/lib/avatars";
import type { ChatAnswer } from "@/lib/types";
import { splitForSpeech, toSpeakable } from "@/lib/voice";
import { ensureTurn, finishTurn, markStage, recentTurns, summarize } from "@/lib/voiceLatency";
import type { LatencySummary, TurnLatency } from "@/lib/voiceLatency";
import { ApiError } from "./api";
import { fetchTimedClip } from "./avatars/lipsync";
import type { TimedClip } from "./avatars/lipsync";
import { playback } from "./owlAudio";
import type { Mouth } from "./owlAudio";
import { createRig, playSynth, playTimedClip } from "./owlPlayback";
import type { AudioRig, Playing } from "./owlPlayback";
import { THINKING_ACK, chatEvents, runClauseQueue, speakableClauses } from "./voiceStream";
import type { SpokenClause } from "./voiceStream";

export type { Mouth } from "./owlAudio";

export interface OwlVoice {
  mouth: Mouth;
  isSpeaking: boolean;
  /** Sentences spoken so far in the current reply (live captions). */
  spoken: string;
  /** True when the browser blocked audio until the user taps (mobile autoplay rules). */
  needsTap: boolean;
  unlock: () => void;
  /** `as` overrides the hook's avatar for this reply (the picker previews any avatar with one hook). */
  speak: (text: string, as?: AvatarId) => Promise<void>;
  stop: () => void;
  /** Streams /api/chat/stream and speaks clause by clause as tokens arrive; resolves with the verified answer (null if cut off). */
  askStream?: (question: string, opts?: { slugs?: string[]; as?: AvatarId }) => Promise<ChatAnswer | null>;
  /** Stage timings (ms after end of speech / send) of the last finished streamed turn. */
  latency?: TurnLatency | null;
  /** p50/p90 over the last 20 turns. */
  latencySummary?: LatencySummary;
}

const CLOSED: Mouth = { open: 0, round: 0 };

async function* fromList(items: string[]): AsyncGenerator<SpokenClause> {
  for (const text of items) yield { text, isAck: false };
}

/**
 * Speaks a reply clause by clause: clause 1 plays while clause 2 is synthesised by /api/tts (ElevenLabs flash, per-clause
 * with-timestamps so lip-sync stays exact). Without neural TTS it falls back to the browser's most natural voice.
 * askStream() starts speaking on the first streamed clause instead of waiting for the whole answer.
 */
export function useOwlVoice(avatar: AvatarId = DEFAULT_AVATAR): OwlVoice {
  const [mouth, setMouth] = useState<Mouth>(CLOSED);
  const [isSpeaking, setSpeaking] = useState(false);
  const [spoken, setSpoken] = useState("");
  const [needsTap, setNeedsTap] = useState(false);
  const [latency, setLatency] = useState<TurnLatency | null>(null);
  const token = useRef(0);
  const streamAbort = useRef<AbortController | null>(null);
  const rig = useRef<AudioRig | null>(null);
  const playing = useRef<Playing | null>(null);
  const blocked = useRef<string | null>(null);
  const useSynth = useRef(false);
  const current = useRef<AvatarId>(avatar);
  current.current = avatar;

  const ensureRig = useCallback((): AudioRig => (rig.current ??= createRig()), []);

  const halt = useCallback(() => {
    rig.current?.audio.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    playing.current?.cancel();
    playing.current = null;
    playback.speaking = false;
    setMouth(CLOSED);
    setSpeaking(false);
  }, []);

  const stop = useCallback(() => {
    token.current += 1;
    streamAbort.current?.abort();
    streamAbort.current = null;
    halt();
  }, [halt]);

  const run = useCallback((p: Playing): Promise<void> => {
    playing.current = p;
    playback.speaking = true;
    return p.done;
  }, []);

  const speakSynth = useCallback((text: string, as: AvatarId) => run(playSynth(text, AVATARS[as].gender, setMouth)), [run]);

  const fetchClip = useCallback(async (sentence: string, as: AvatarId): Promise<TimedClip | null> => {
    if (useSynth.current) return null;
    try {
      return await fetchTimedClip(sentence, as);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 501) useSynth.current = true;
      return null;
    }
  }, []);

  /** Plays clauses as they arrive; marks ttsFirstAudio (clip ready) and audioStart (sound playing). */
  const speakFrom = useCallback(
    (source: AsyncIterable<SpokenClause>, as: AvatarId, mine: number): Promise<void> =>
      runClauseQueue<TimedClip | null>(source, {
        synth: (text) => fetchClip(text, as),
        isCurrent: () => mine === token.current,
        play: async (item, timed, remaining) => {
          const started = () => void (item.isAck || markStage("audioStart"));
          if (!item.isAck) {
            markStage("ttsFirstAudio");
            setSpoken((s) => `${s} ${item.text}`.trim());
          }
          setSpeaking(true);
          try {
            if (timed) await run(playTimedClip(ensureRig(), timed, setMouth, started));
            else {
              started();
              await speakSynth(item.text, as);
            }
          } catch (e: unknown) {
            if (e instanceof DOMException && e.name === "NotAllowedError") {
              blocked.current = remaining().join(" ");
              setNeedsTap(true);
              return "halt";
            }
            if (mine === token.current) await speakSynth(item.text, as);
          }
          return "ok";
        },
      }),
    [ensureRig, fetchClip, run, speakSynth],
  );

  const speak = useCallback(
    async (text: string, as: AvatarId = current.current) => {
      stop();
      const mine = token.current;
      const sentences = splitForSpeech(toSpeakable(text));
      if (!sentences.length) return;
      setSpoken("");
      setSpeaking(true);
      await speakFrom(fromList(sentences), as, mine);
      if (mine === token.current) halt();
    },
    [halt, speakFrom, stop],
  );

  const askStream = useCallback(
    async (question: string, opts: { slugs?: string[]; as?: AvatarId } = {}): Promise<ChatAnswer | null> => {
      stop();
      const mine = token.current;
      const ctrl = new AbortController();
      streamAbort.current = ctrl;
      ensureTurn();
      setSpoken("");
      let answer: ChatAnswer | null = null;
      try {
        await speakFrom(speakableClauses(chatEvents(question, opts.slugs, ctrl.signal), (a) => (answer = a)), opts.as ?? current.current, mine);
      } catch (e: unknown) {
        if (!ctrl.signal.aborted) throw e;
      } finally {
        const turn = finishTurn();
        if (turn) setLatency(turn);
        if (mine === token.current) halt();
      }
      return answer;
    },
    [halt, speakFrom, stop],
  );

  /** Must run inside a user gesture: creates/resumes the AudioContext and replays anything the browser blocked. */
  const unlock = useCallback(() => {
    const { ctx } = ensureRig();
    void ctx.resume();
    setNeedsTap(false);
    const pending = blocked.current;
    blocked.current = null;
    if (pending) void speak(pending);
  }, [ensureRig, speak]);

  // Pre-synthesise the "thinking" acknowledgement once per avatar (cached client- and server-side).
  useEffect(() => {
    void fetchClip(THINKING_ACK, avatar);
  }, [avatar, fetchClip]);

  useEffect(
    () => () => {
      token.current += 1;
      halt();
      void rig.current?.ctx.close();
      rig.current = null;
    },
    [halt],
  );

  return { mouth, isSpeaking, spoken, needsTap, unlock, speak, stop, askStream, latency, latencySummary: summarize(recentTurns()) };
}
