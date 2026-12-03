import { normalizeTzPhone } from "./phone";

export function whatsappUrl(phone: string, message: string): string | null {
  const e164 = normalizeTzPhone(phone);
  if (!e164) return null;
  const digits = e164.replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function telUrl(phone: string): string | null {
  const e164 = normalizeTzPhone(phone);
  if (!e164) return null;
  return `tel:${e164}`;
}

export function smsUrl(phone: string, body: string): string | null {
  const e164 = normalizeTzPhone(phone);
  if (!e164) return null;
  const encoded = encodeURIComponent(body);
  return `sms:${e164}?body=${encoded}`;
}
