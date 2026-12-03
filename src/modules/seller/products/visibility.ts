/**
 * Visibility rule (D-045): public = published AND (expires_at null OR in future).
 * Derive it in ONE pure function with unit tests; do not store it.
 */
export function isProductPublic(
  status: string,
  expiresAt: string | null | undefined,
  now: number = Date.now()
): boolean {
  if (status !== "published") return false;
  if (!expiresAt) return true;
  const expiryTime = new Date(expiresAt).getTime();
  return !isNaN(expiryTime) && expiryTime > now;
}
