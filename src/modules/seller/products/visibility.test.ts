import { describe, it, expect } from "vitest";
import { isProductPublic } from "./visibility";

describe("Product Visibility Rule (D-045)", () => {
  const now = 1000000000000; // Fixed timestamp

  it("returns true when published and expires_at is null", () => {
    expect(isProductPublic("published", null, now)).toBe(true);
    expect(isProductPublic("published", undefined, now)).toBe(true);
  });

  it("returns true when published and expires_at is in the future", () => {
    const futureDate = new Date(now + 86400000).toISOString();
    expect(isProductPublic("published", futureDate, now)).toBe(true);
  });

  it("returns false when published but expires_at is in the past", () => {
    const pastDate = new Date(now - 86400000).toISOString();
    expect(isProductPublic("published", pastDate, now)).toBe(false);
  });

  it("returns false when status is not published even if expires_at is in future", () => {
    const futureDate = new Date(now + 86400000).toISOString();
    expect(isProductPublic("draft", futureDate, now)).toBe(false);
    expect(isProductPublic("expired", futureDate, now)).toBe(false);
    expect(isProductPublic("unpublished", futureDate, now)).toBe(false);
  });
});
