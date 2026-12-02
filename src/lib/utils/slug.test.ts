import { describe, it, expect } from "vitest";
import { slugify, isValidSlug, RESERVED_SLUGS } from "./slug";

describe("Slug Utilities", () => {
  it("slugifies text correctly", () => {
    expect(slugify("Mama Samia Store")).toBe("mama-samia-store");
    expect(slugify("Dar es Salaam Electronics!")).toBe("dar-es-salaam-electronics");
    expect(slugify("  Multiple   Spaces  ")).toBe("multiple-spaces");
  });

  it("validates slugs per SPEC 03", () => {
    expect(isValidSlug("mama-samia-store")).toBe(true);
    expect(isValidSlug("store123")).toBe(true);

    // Too short (< 3 chars)
    expect(isValidSlug("ab")).toBe(false);

    // Too long (> 40 chars)
    expect(isValidSlug("a".repeat(41))).toBe(false);

    // Invalid characters or uppercase
    expect(isValidSlug("Mama-Samia")).toBe(false);
    expect(isValidSlug("store_name")).toBe(false);

    // Reserved words
    for (const word of RESERVED_SLUGS) {
      expect(isValidSlug(word)).toBe(false);
    }
  });
});
