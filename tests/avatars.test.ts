import { describe, expect, it } from "vitest";
import { TtsBody, elevenVoiceFor } from "@/app/api/tts/voices";
import { AVATAR_IDS, AVATARS, avatarOf } from "@/lib/avatars";
import { charViseme, visemeAt, visemesForWord, visemesFromAlignment } from "@/lib/visemes";
import { composeGreeting, voiceSystemPrompt } from "@/lib/voice";

describe("tts voice allowlist", () => {
  it("maps each avatar to its own premade voice, two male and two female", () => {
    const ids = AVATAR_IDS.map((avatar) => elevenVoiceFor({ voice: "A", avatar }));
    expect(new Set(ids).size).toBe(4);
    expect(ids).toEqual(AVATAR_IDS.map((a) => AVATARS[a].elevenVoiceId));
    expect(AVATAR_IDS.map((a) => AVATARS[a].gender).sort()).toEqual(["female", "female", "male", "male"]);
  });

  it("never accepts a raw voice id or an unknown avatar from the client", () => {
    const parsed = TtsBody.parse({ text: "hi", voiceId: "attacker-voice", avatar: "nia" });
    expect(parsed).toEqual({ text: "hi", voice: "A", avatar: "nia" });
    expect(TtsBody.safeParse({ text: "hi", avatar: "mallory" }).success).toBe(false);
    expect(elevenVoiceFor(parsed)).toBe(AVATARS.nia.elevenVoiceId);
  });

  it("keeps preview lines short", () => {
    for (const a of AVATAR_IDS) expect(AVATARS[a].sample.length).toBeLessThanOrEqual(120);
  });
});

describe("avatar tone prompt", () => {
  it("appends the chosen avatar's name and tone to the plain-spoken prompt", () => {
    const prompt = voiceSystemPrompt([], "vera");
    expect(prompt).toContain("You are Vera");
    expect(prompt).toContain(AVATARS.vera.tonePrompt);
    expect(prompt).not.toContain(AVATARS.otto.tonePrompt);
    expect(prompt).toContain("No jargon");
  });

  it("falls back to the default avatar for unknown ids", () => {
    expect(avatarOf("nope").id).toBe("otto");
    expect(voiceSystemPrompt([], "nope")).toContain(AVATARS.otto.tonePrompt);
  });

  it("greets by name and closes in the avatar's tone", () => {
    const g = composeGreeting({ lastRun: undefined, filedTitles: [], deadlines: [{ id: "d", title: "Essay", due: new Date(Date.now() + 86_400_000).toISOString(), kind: "assignment", linked: [] }], libraryCount: 3, avatar: "nia" });
    expect(g.startsWith("Hey, it's Nia.")).toBe(true);
    expect(g.endsWith(AVATARS.nia.greetingClose)).toBe(true);
  });
});

describe("char -> viseme lip-sync", () => {
  it("maps letters and digraphs to mouth shapes", () => {
    const v = (word: string, i: number) => charViseme([...word], i);
    expect(v("map", 0)).toBe("MBP");
    expect(v("five", 0)).toBe("FV");
    expect(v("all", 0)).toBe("A");
    expect(v("oh", 0)).toBe("O");
    expect(v("food", 1)).toBe("U");
    expect(v("the", 0)).toBe("L");
    expect(v("see", 1)).toBe("E");
    expect(v("a b", 1)).toBeNull();
    expect(v("hi.", 2)).toBe("rest");
  });

  it("builds merged, timed cues that end at rest and are found by playback time", () => {
    const cues = visemesFromAlignment({
      characters: [..."Hi, Bob."],
      character_start_times_seconds: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7],
      character_end_times_seconds: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
    });
    expect(cues).toEqual([
      { t: 0, v: "E" }, { t: 0.1, v: "I" }, { t: 0.2, v: "rest" }, { t: 0.4, v: "MBP" }, { t: 0.5, v: "O" }, { t: 0.6, v: "MBP" }, { t: 0.7, v: "rest" },
    ]);
    expect(visemeAt(cues, -1)).toBe("rest");
    expect(visemeAt(cues, 0.45)).toBe("MBP");
    expect(visemeAt(cues, 0.55)).toBe("O");
    expect(visemeAt(cues, 5)).toBe("rest");
  });

  it("spreads a word's visemes over its duration for browser speech", () => {
    const cues = visemesForWord("mom", 1, 0.3);
    expect(cues.map((c) => c.v)).toEqual(["MBP", "O", "MBP", "rest"]);
    expect(cues[0].t).toBe(1);
    expect(cues.at(-1)?.t).toBe(1.3);
  });
});
