/**
 * Tanzanian phone number validation and normalization utilities.
 */
export function normalizeTzPhone(phone: string): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");

  // Match +255XXXXXXXXX (Vodacom 74, 75, 76; Tigo 71, 65, 67; Airtel 78, 68, 69; Halotel 62; Zantel 77, etc. - general mobile prefix 6 or 7)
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

  return null;
}

export function validateTzPhone(phone: string): boolean {
  return normalizeTzPhone(phone) !== null;
}
