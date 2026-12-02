/**
 * Tanzanian phone number validation, normalization, and masking utilities.
 * Assumes Tanzanian mobile numbers starting with 6 or 7.
 */
export function normalizeTzPhone(phone: unknown): string | null {
  if (!phone || typeof phone !== "string") return null;
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");

  // Match +255XXXXXXXXX (mobile prefix 6 or 7)
  if (/^\+255[67]\d{8}$/.test(cleaned)) {
    return cleaned;
  }
  // Match 255XXXXXXXXX
  if (/^255[67]\d{8}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  // Match 0XXXXXXXXX (e.g. 0712345678)
  if (/^0[67]\d{8}$/.test(cleaned)) {
    return `+255${cleaned.slice(1)}`;
  }
  // Match 7XXXXXXXXX or 6XXXXXXXXX (without leading 0 or country code)
  if (/^[67]\d{8}$/.test(cleaned)) {
    return `+255${cleaned}`;
  }

  return null;
}

export function validateTzPhone(phone: unknown): boolean {
  return normalizeTzPhone(phone) !== null;
}

export function maskPhone(phone: string): string {
  const normalized = normalizeTzPhone(phone);
  if (!normalized) return "***";
  return `${normalized.slice(0, 4)} ${normalized.slice(4, 7)} *** ${normalized.slice(10)}`;
}
