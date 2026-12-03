import { describe, it, expect } from "vitest";
import { whatsappUrl, telUrl, smsUrl } from "./contact";

describe("Contact Utility Functions", () => {
  it("generates correct WhatsApp URL with encoding for spaces, &, and Swahili text", () => {
    const url = whatsappUrl("0712345678", "Habari, nimevutiwa na Kitenge & Bei?");
    expect(url).toBe(
      "https://wa.me/255712345678?text=Habari%2C%20nimevutiwa%20na%20Kitenge%20%26%20Bei%3F"
    );
  });

  it("generates correct tel URL for valid E.164 phone", () => {
    const url = telUrl("+255712345678");
    expect(url).toBe("tel:+255712345678");
  });

  it("generates correct SMS URL with body encoding", () => {
    const url = smsUrl("712345678", "Hello order inquiry");
    expect(url).toBe("sms:+255712345678?body=Hello%20order%20inquiry");
  });

  it("rejects non-E.164 or invalid phone input returning null", () => {
    expect(whatsappUrl("12345", "test")).toBeNull();
    expect(telUrl("abc")).toBeNull();
    expect(smsUrl("", "test")).toBeNull();
  });
});
