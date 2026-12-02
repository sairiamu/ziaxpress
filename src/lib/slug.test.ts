import { describe, it, expect } from "vitest";
import { slugify, isValidSlug } from "./slug";
import { RESERVED_SLUGS } from "@/config/reserved-slugs";

describe("Slug Utilities", () => {
  it("slugifies text correctly handling accents, spaces, and special characters", () => {
    expect(slugify("Mama Samia Store")).toBe("mama-samia-store");
    expect(slugify("Dar es Salaam Electronics!")).toBe("dar-es-salaam-electronics");
    expect(slugify("Café & Restaurant")).toBe("cafe-restaurant");
    expect(slugify("  Multiple   Spaces  ")).toBe("multiple-spaces");
    expect(slugify("---hyphens---")).toBe("hyphens");
    expect(slugify(12345)).toBe("");
  });

  it("validates slugs per SPEC 03 and LIMITS", () => {
    expect(isValidSlug("mama-samia-store")).toBe(true);
    expect(isValidSlug("store123")).toBe(true);

    // Length boundaries (min 3, max 40)
    expect(isValidSlug("ab")).toBe(false); // length 2 (< 3)
    expect(isValidSlug("abc")).toBe(true); // length 3
    expect(isValidSlug("a".repeat(40))).toBe(true); // length 40
    expect(isValidSlug("a".repeat(41))).toBe(false); // length 41 (> 40)

    // Invalid formatting
    expect(isValidSlug("Mama-Samia")).toBe(false); // uppercase
    expect(isValidSlug("store_name")).toBe(false); // underscore
    expect(isValidSlug("-store")).toBe(false); // leading hyphen
    expect(isValidSlug("store-")).toBe(false); // trailing hyphen
    expect(isValidSlug("store--name")).toBe(false); // consecutive hyphens

    // Reserved words blocklist
    for (const word of RESERVED_SLUGS) {
      expect(isValidSlug(word)).toBe(false);
    }

    // Invalid types
    expect(isValidSlug(null)).toBe(false);
    expect(isValidSlug(undefined)).toBe(false);
    expect(isValidSlug(123 as unknown)).toBe(false);
  });
});
