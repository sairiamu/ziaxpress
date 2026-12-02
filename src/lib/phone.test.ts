import { describe, it, expect } from "vitest";
import { normalizeTzPhone, validateTzPhone, maskPhone } from "./phone";

describe("Phone Utilities", () => {
  it("normalizes various valid TZ mobile formats to +255XXXXXXXXX", () => {
    const validInputs = [
      "0712345678",
      "712345678",
      "255712345678",
      "+255712345678",
      "+255 712 345 678",
      "0712-345-678",
    ];
    for (const input of validInputs) {
      expect(normalizeTzPhone(input)).toBe("+255712345678");
    }
  });

  it("rejects invalid phone numbers, landlines, non-digits, and empty/null values", () => {
    const invalidInputs = [
      "12345",
      "071234567890123",
      "abcdefghij",
      "0222112233", // Landline prefix 022
      "0800112233", // Toll-free prefix 0800
      "0512345678", // Invalid prefix 05
      "",
      null,
      undefined,
      1234567890,
    ];
    for (const input of invalidInputs) {
      expect(normalizeTzPhone(input)).toBeNull();
      expect(validateTzPhone(input)).toBe(false);
    }
  });

  it("masks phone numbers correctly", () => {
    expect(maskPhone("0712345678")).toBe("+255 712 *** 678");
    expect(maskPhone("invalid")).toBe("***");
  });
});
