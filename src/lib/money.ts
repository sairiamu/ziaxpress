import { CURRENCY } from "@/config/currency";

export function formatTzs(amount: number): string {
  if (!Number.isInteger(amount) || !Number.isSafeInteger(amount)) {
    throw new Error("Money must be a safe integer TZS amount");
  }
  return `${CURRENCY.prefix} ${amount.toLocaleString("en-US")}`;
}

export function parseTzs(input: string): number {
  if (typeof input !== "string") {
    throw new Error("Invalid TZS input type");
  }
  const cleaned = input.replace(/[^0-9-]/g, "");
  if (cleaned === "" || cleaned === "-") {
    throw new Error("Invalid TZS amount");
  }
  const parsed = parseInt(cleaned, 10);
  if (isNaN(parsed) || !Number.isSafeInteger(parsed)) {
    throw new Error("Invalid TZS amount");
  }
  return parsed;
}

export function addTzs(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new Error("Money operands must be integers");
  }
  const result = a + b;
  if (!Number.isSafeInteger(result)) {
    throw new Error("Integer overflow in addTzs");
  }
  return result;
}

export function multiplyTzs(amount: number, multiplier: number): number {
  if (!Number.isInteger(amount) || !Number.isInteger(multiplier)) {
    throw new Error("Money operands must be integers");
  }
  const result = amount * multiplier;
  if (!Number.isSafeInteger(result)) {
    throw new Error("Integer overflow in multiplyTzs");
  }
  return result;
}
