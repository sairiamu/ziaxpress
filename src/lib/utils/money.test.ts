import { describe, it, expect } from "vitest";
import { formatTzs, parseTzs } from "./money";

describe("Money Utilities", () => {
  it("formats integer TZS correctly", () => {
    expect(formatTzs(10000)).toBe("10,000 TZS");
    expect(formatTzs(1500500)).toBe("1,500,500 TZS");
    expect(formatTzs(0)).toBe("0 TZS");
  });

  it("throws on non-integer TZS", () => {
    expect(() => formatTzs(100.5)).toThrow();
  });

  it("parses TZS strings correctly", () => {
    expect(parseTzs("10,000 TZS")).toBe(10000);
    expect(parseTzs("TZS 1,500,500")).toBe(1500500);
    expect(parseTzs("5000")).toBe(5000);
  });
});
