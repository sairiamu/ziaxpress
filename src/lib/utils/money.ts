/**
 * Money utilities for integer TZS (Tanzanian Shillings).
 * Strict adherence to integer values (no floats).
 */
export function formatTzs(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new Error("Money must be an integer TZS amount");
  }
  return `${amount.toLocaleString("en-US")} TZS`;
}

export function parseTzs(input: string): number {
  const cleaned = input.replace(/[^0-9-]/g, "");
  const parsed = parseInt(cleaned, 10);
  if (isNaN(parsed)) {
    throw new Error("Invalid TZS amount");
  }
  return parsed;
}
