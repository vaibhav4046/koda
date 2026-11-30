import { describe, expect, it } from "vitest";
import { parseYouTubeFeed } from "@/lib/watch/feeds/youtube";
import { parseSubscriptionsCsv } from "@/lib/watch/videos";
import { curateTranscript, formatStamp, parseTranscript, transcriptNoteBody, videoIdOf } from "@/lib/transcriptNote";

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
 <title>Test Channel</title>
 <entry>
  <id>yt:video:abcDEF12345</id>
  <yt:videoId>abcDEF12345</yt:videoId>
  <title>Attention from scratch &amp; why it works</title>
  <link rel="alternate" href="https://www.youtube.com/watch?v=abcDEF12345"/>
  <author><name>Test Channel</name></author>
  <published>2026-11-28T10:00:00+00:00</published>
  <media:group>
   <media:title>Attention from scratch</media:title>
   <media:thumbnail url="https://i2.ytimg.com/vi/abcDEF12345/hqdefault.jpg" width="480" height="360"/>
   <media:description>We build self-attention step by step.</media:description>
   <media:community><media:statistics views="12345"/></media:community>
  </media:group>
 </entry>
 <entry>
  <yt:videoId>bad id!</yt:videoId>
  <title>Broken</title>
 </entry>
</feed>`;

describe("YouTube Atom feed", () => {
  it("parses yt:videoId and media:group into a youtube Paper", () => {
    const [v, ...rest] = parseYouTubeFeed(FEED);
    expect(rest).toHaveLength(0); // invalid video id dropped
    expect(v).toMatchObject({
      id: "youtube:abcDEF12345",
      source: "youtube",
      title: "Attention from scratch & why it works",
      abstract: "We build self-attention step by step.",
      authors: ["Test Channel"],
      upvotes: 12345,
      url: "https://www.youtube.com/watch?v=abcDEF12345",
      thumbnailUrl: "https://i2.ytimg.com/vi/abcDEF12345/hqdefault.jpg",
      publishedAt: "2026-11-28T10:00:00.000Z",
    });
  });

  it("reads Takeout subscriptions.csv and rejects other files", () => {
    const csv = "Channel Id,Channel Url,Channel Title\nUCXUPKJO5MZQN11PqgIvyuvQ,http://www.youtube.com/channel/UCXUPKJO5MZQN11PqgIvyuvQ,Andrej Karpathy\nnot-an-id,x,y\n";
    expect(parseSubscriptionsCsv(csv)).toEqual([{ id: "UCXUPKJO5MZQN11PqgIvyuvQ", name: "Andrej Karpathy" }]);
    expect(() => parseSubscriptionsCsv("a,b\n1,2")).toThrow(/subscriptions\.csv/);
  });
});

// Written for this test (not copied from any video): a "build a GPT from scratch" style lecture excerpt.
const LECTURE = `0:00
Today we build a small GPT language model from scratch in PyTorch.
0:42
First we tokenize the text into characters and map each character to an integer.
1:30 The model predicts the next token given the previous tokens in the context window.
2:15 Self-attention lets every token look at earlier tokens: weights = softmax(q @ k.T / sqrt(d)).
3:05 We mask future tokens so the language model cannot cheat by reading ahead.
4:10 Multi-head attention runs several attention heads in parallel and concatenates them.
5:20 Residual connections and layer norm keep the deep transformer trainable.
6:45 Finally we train the model with cross entropy loss and sample new text token by token.`;

describe("transcript to study note", () => {
  it("parses bare-stamp lines and inline stamps", () => {
    const segs = parseTranscript(LECTURE);
    expect(segs).toHaveLength(8);
    expect(segs[0]).toEqual({ t: 0, text: "Today we build a small GPT language model from scratch in PyTorch." });
    expect(segs[2].t).toBe(90);
    expect(formatStamp(3725)).toBe("1:02:05");
  });

  it("formats a paper-style note with timestamp links", () => {
    const url = "https://www.youtube.com/watch?v=abcDEF12345";
    const segs = parseTranscript(LECTURE);
    const curated = curateTranscript(segs);
    const body = transcriptNoteBody({ title: "GPT from scratch", url, transcript: LECTURE }, curated, segs);
    for (const h of ["## Abstract", "## Sections", "## Key ideas", "## Code and equations mentioned", "## Glossary", "## Watch these 2 minutes"]) expect(body).toContain(h);
    expect(body).toMatch(/\[2:15\]\(https:\/\/www\.youtube\.com\/watch\?v=abcDEF12345&t=135s\)/); // softmax line is code-ish
    expect(curated.claims.length).toBeGreaterThan(0);
    expect(curated.claims.every((c) => c.t !== undefined)).toBe(true);
    expect(curated.terms).toContain("token");
  });

  it("only accepts real YouTube watch links", () => {
    expect(videoIdOf("https://www.youtube.com/watch?v=abcDEF12345&t=3s")).toBe("abcDEF12345");
    expect(videoIdOf("https://youtu.be/abcDEF12345")).toBe("abcDEF12345");
    expect(videoIdOf("https://evil.example/watch?v=abcDEF12345")).toBeNull();
  });
});
