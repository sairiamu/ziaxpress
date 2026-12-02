import { describe, it, expect } from "vitest";
import { normalizeTzPhone, validateTzPhone } from "./phone";

describe("Phone Utilities", () => {
  it("normalizes Tanzanian phone numbers correctly", () => {
    expect(normalizeTzPhone("0712345678")).toBe("+255712345678");
    expect(normalizeTzPhone("255712345678")).toBe("+255712345678");
    expect(normalizeTzPhone("+255712345678")).toBe("+255712345678");
    expect(normalizeTzPhone("0655123456")).toBe("+255655123456");
  });

  it("returns null for invalid phone numbers", () => {
    expect(normalizeTzPhone("12345")).toBeNull();
    expect(normalizeTzPhone("0812345678")).toBeNull(); // invalid mobile prefix
    expect(normalizeTzPhone("+254712345678")).toBeNull(); // Kenya country code
  });

  it("validates phone numbers correctly", () => {
    expect(validateTzPhone("0712345678")).toBe(true);
    expect(validateTzPhone("invalid")).toBe(false);
  });
});
