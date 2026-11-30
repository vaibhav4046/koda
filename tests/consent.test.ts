import { describe, expect, it } from "vitest";
import { applySignal, emptyProfile, loadProfile, saveProfile } from "@/lib/context/cognition";
import { consentState, forgetImport, listImports } from "@/lib/consent";
import { applyImport } from "@/lib/importers/apply";
import { parseBibtex } from "@/lib/importers/bibtex";
import { paper, useTempRoot } from "./helpers";

useTempRoot();

const bib = `@article{a, title = {Speculative decoding for inference}, eprint = {2211.17192}}
@article{b, title = {Speculative sampling makes inference cheap}, doi = {10.1145/1.2}}`;

describe("consent: forget an import", () => {
  it("removes exactly the import's signal and ids, keeping earlier taste", () => {
    saveProfile(applySignal(emptyProfile(), paper("p", "Robot grasping", ["robotics"], "robot grasping tactile"), "like"));
    const before = loadProfile();
    const parsed = parseBibtex(bib);
    applyImport(parsed, parsed.topics.map((t) => t.topic));
    expect(loadProfile().taste.speculative).toBeGreaterThan(0);
    expect(loadProfile().liked).toContain("arxiv:2211.17192");

    const [rec] = listImports();
    expect(consentState().imports[0]).toMatchObject({ kind: "bibtex", total: 2, kept: 2 });
    expect(JSON.stringify(consentState())).not.toContain("Speculative");
    forgetImport(rec.id);

    const after = loadProfile();
    expect(after.taste.speculative ?? 0).toBe(0);
    expect(after.liked).not.toContain("arxiv:2211.17192");
    // The earlier like survives (one decay step from the import remains, as for any later signal).
    expect(after.taste.robot).toBeCloseTo((before.taste.robot ?? 0) * 0.92, 5);
    expect(listImports()).toHaveLength(0);
  });
});
