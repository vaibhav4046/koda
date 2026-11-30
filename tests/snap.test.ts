import { describe, expect, it } from "vitest";
import { SNAP_MAX_BYTES, validateSnap } from "@/lib/snap";

describe("validateSnap", () => {
  it("accepts PNG and JPEG up to 4 MB", () => {
    expect(validateSnap({ type: "image/png", size: 1024 })).toBeNull();
    expect(validateSnap({ type: "image/jpeg", size: SNAP_MAX_BYTES })).toBeNull();
  });

  it("rejects missing, empty, oversized and non-image uploads", () => {
    expect(validateSnap(null)).toMatch(/image/);
    expect(validateSnap({ type: "image/png", size: 0 })).toMatch(/empty/);
    expect(validateSnap({ type: "image/jpeg", size: SNAP_MAX_BYTES + 1 })).toMatch(/4 MB/);
    expect(validateSnap({ type: "image/gif", size: 10 })).toMatch(/PNG or JPEG/);
    expect(validateSnap({ type: "text/plain", size: 10 })).toMatch(/PNG or JPEG/);
  });
});
