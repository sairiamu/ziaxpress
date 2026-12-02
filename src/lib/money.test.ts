import { describe, it, expect } from "vitest";
import { formatTzs, parseTzs, addTzs, multiplyTzs } from "./money";

describe("Money Utilities", () => {
  it("formats integer TZS correctly with TSh prefix", () => {
    expect(formatTzs(25000)).toBe("TSh 25,000");
    expect(formatTzs(1500500)).toBe("TSh 1,500,500");
    expect(formatTzs(0)).toBe("TSh 0");
  });

  it("rejects non-integers, decimals, and unsafe numbers in formatTzs", () => {
    expect(() => formatTzs(100.5)).toThrow();
    expect(() => formatTzs(NaN)).toThrow();
    expect(() => formatTzs(Infinity)).toThrow();
  });

  it("parses TZS strings correctly", () => {
    expect(parseTzs("TSh 25,000")).toBe(25000);
    expect(parseTzs("25000 TZS")).toBe(25000);
    expect(parseTzs("5000")).toBe(5000);
  });

  it("rejects invalid parse inputs", () => {
    expect(() => parseTzs("abc")).toThrow();
    expect(() => parseTzs("")).toThrow();
  });

  it("performs safe integer arithmetic (add and multiply)", () => {
    expect(addTzs(1000, 2000)).toBe(3000);
    expect(multiplyTzs(1500, 3)).toBe(4500);
  });
});
