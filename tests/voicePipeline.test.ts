import { describe, expect, it } from "vitest";
import { VAD, initialVad, isTurnOver, silenceNeeded, vadStep } from "@/components/owlAudio";
import { limitFillers, pickTranscript, stripLeadingFiller, takeClause, toSpeakable } from "@/lib/voice";
import { percentile, summarize } from "@/lib/voiceLatency";

/** Feeds a token stream through takeClause the way the client does. */
function chunk(tokens: string[]): string[] {
  const out: string[] = [];
  let buf = "";
  let first = true;
  for (const t of tokens) {
    buf += t;
    for (let cut = takeClause(buf, first); cut; cut = takeClause(buf, first)) {
      out.push(toSpeakable(cut.clause));
      buf = cut.rest;
      first = false;
    }
  }
  if (toSpeakable(buf)) out.push(toSpeakable(buf));
  return out;
}

describe("takeClause (streaming TTS chunking)", () => {
  it("cuts the first clause at a comma once it has 6 words", () => {
    expect(takeClause("So the MemGPT paper you saved, basically pages", true)).toEqual({ clause: "So the MemGPT paper you saved,", rest: "basically pages" });
  });

  it("waits when the first clause is under 6 words", () => {
    expect(takeClause("Right, so the idea", true)).toBeNull();
    expect(takeClause("It pages memory. Then", true)).toBeNull();
  });

  it("never splits decimals, abbreviations or a half-streamed citation", () => {
    expect(takeClause("Accuracy drops to 21.4 percent in the middle", true)).toBeNull();
    expect(takeClause("Long prompts hurt models, e.g. GPT and Claude", false)).toBeNull();
    expect(takeClause("They lose facts placed mid-prompt [lost-in-the-mid", true)).toBeNull();
  });

  it("later clauses break at sentence ends, not short commas", () => {
    expect(takeClause("It works fine, mostly. Next bit", false)).toEqual({ clause: "It works fine, mostly.", rest: "Next bit" });
  });

  it("streams a cited answer into speakable clauses with citations stripped", () => {
    const tokens = ["Hmm— the Lost", " in the Middle paper", " you saved says models skip the middle [lost-in-the-middle#0].", " The start and end", " do fine [lost-in-the-middle#1]. Want the gist?"];
    expect(chunk(tokens)).toEqual([
      "Hmm— the Lost in the Middle paper you saved says models skip the middle.",
      "The start and end do fine.",
      "Want the gist?",
    ]);
  });
});

describe("limitFillers", () => {
  it("keeps the first leading filler of a reply", () => {
    expect(limitFillers("Hmm, so, the paper says", false)).toEqual({ text: "Hmm, the paper says", used: true });
  });

  it("drops fillers once one was used", () => {
    expect(limitFillers("Right, it pages memory, um, like an OS.", true)).toEqual({ text: "It pages memory like an OS.", used: true });
  });

  it("leaves ordinary words alone", () => {
    expect(limitFillers("So the model forgets", true)).toEqual({ text: "So the model forgets", used: true });
    expect(limitFillers("Well-known result.", false)).toEqual({ text: "Well-known result.", used: false });
  });

  it("strips a leading filler before citation verification", () => {
    expect(stripLeadingFiller("Hmm. It drops [a#0].")).toBe("It drops [a#0].");
  });
});

describe("pickTranscript", () => {
  it("prefers Whisper for technical terms", () => {
    expect(pickTranscript("what does mem GPT do", "What does MemGPT do?")).toBe("What does MemGPT do?");
  });
  it("keeps the browser text when Whisper hallucinates or is missing", () => {
    expect(pickTranscript("explain the self rag paper", "Thank you.")).toBe("explain the self rag paper");
    expect(pickTranscript("hello there", null)).toBe("hello there");
  });
});

describe("end-of-turn VAD", () => {
  it("needs 550 ms of silence, 350 ms after a question", () => {
    expect(silenceNeeded("tell me about memgpt")).toBe(550);
    expect(silenceNeeded("what is memgpt?")).toBe(350);
    expect(isTurnOver({ now: 1500, lastVoiceAt: 1000, isVoiceNow: false, text: "tell me" })).toBe(false);
    expect(isTurnOver({ now: 1550, lastVoiceAt: 1000, isVoiceNow: false, text: "tell me" })).toBe(true);
    expect(isTurnOver({ now: 1350, lastVoiceAt: 1000, isVoiceNow: false, text: "why?" })).toBe(true);
  });

  it("never ends during speech or without words", () => {
    expect(isTurnOver({ now: 9000, lastVoiceAt: 1000, isVoiceNow: true, text: "tell me" })).toBe(false);
    expect(isTurnOver({ now: 9000, lastVoiceAt: 1000, isVoiceNow: false, text: "  " })).toBe(false);
  });

  it("simulated utterance: turn closes 550 ms after the last voiced frame", () => {
    let s = initialVad(0);
    let closedAt: number | null = null;
    for (let t = 0; t <= 3000 && closedAt === null; t += 40) {
      const rms = t >= 200 && t < 1200 ? 0.1 : 0.002; // speech from 200 to 1200 ms
      const step = vadStep(s, rms, t, false);
      s = step.state;
      if (isTurnOver({ now: t, lastVoiceAt: s.lastVoiceAt, isVoiceNow: step.isVoice, text: t > 300 ? "tell me more" : "" })) closedAt = t;
    }
    expect(closedAt).not.toBeNull();
    expect((closedAt ?? 0) - s.lastVoiceAt).toBeGreaterThanOrEqual(VAD.silenceMs);
    expect((closedAt ?? 0) - s.lastVoiceAt).toBeLessThan(VAD.silenceMs + 40);
  });

  it("barge-in fires only after 180 ms of voice while the avatar speaks", () => {
    let s = initialVad(0);
    const fired: number[] = [];
    for (let t = 0; t <= 400; t += 20) {
      const step = vadStep(s, 0.2, t, true);
      s = step.state;
      if (step.bargeIn) fired.push(t);
    }
    expect(fired[0]).toBe(180);
    expect(vadStep(initialVad(0), 0.2, 500, false).bargeIn).toBe(false);
  });

  it("calibrates: a raised noise floor stops steady noise counting as voice", () => {
    let s = initialVad(0);
    for (let t = 0; t < 4000; t += 40) s = vadStep(s, 0.011, t, false).state; // just under the 0.012 minimum
    expect(s.floor).toBeGreaterThan(0.009);
    expect(vadStep(s, 0.025, 4000, false).isVoice).toBe(false); // < 3x floor
    expect(vadStep(s, 0.05, 4000, false).isVoice).toBe(true);
  });
});

describe("voice latency summary", () => {
  it("computes nearest-rank p50/p90 per stage over the last 20 turns", () => {
    expect(percentile([], 50)).toBeNull();
    expect(percentile([300, 100, 200], 50)).toBe(200);
    const turns = Array.from({ length: 25 }, (_, i) => ({ source: "typed" as const, at: i, llmFirstToken: i * 10 }));
    const s = summarize(turns);
    expect(s.turns).toBe(20);
    expect(s.p50.llmFirstToken).toBe(140);
    expect(s.p90.llmFirstToken).toBe(220);
    expect(s.p50.ttsFirstAudio).toBeUndefined();
  });
});
