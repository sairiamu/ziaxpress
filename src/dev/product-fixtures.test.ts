import { describe, it, expect } from "vitest";
import { lookupProductFixture } from "./product-fixture-lookup";
import { whatsappUrl, telUrl, smsUrl } from "@/lib/contact";

describe("Product Fixtures and Utilities", () => {
  it("returns product vm for valid active slug", () => {
    const product = lookupProductFixture("kitenge-fabric");
    expect(product).not.toBeNull();
    expect(product?.title).toContain("Kitenge");
  });

  it("returns null for expired product (D-045)", () => {
    const product = lookupProductFixture("palm-hamper");
    expect(product).toBeNull();
  });

  it("returns null for non-existent slug", () => {
    const product = lookupProductFixture("non-existent-product");
    expect(product).toBeNull();
  });

  it("generates correct WhatsApp contact URL with prefilled message", () => {
    const product = lookupProductFixture("kitenge-fabric");
    const phone = product?.store.callPhone || "";
    const url = whatsappUrl(
      phone,
      `Hello, I am interested in ${product?.title}: https://ziaxpress.com/p/${product?.slug}`
    );
    expect(url).toContain("https://wa.me/255712345678");
    expect(url).toContain("Kitenge");
  });

  it("generates correct tel and sms contact URLs", () => {
    const product = lookupProductFixture("kitenge-fabric");
    const phone = product?.store.callPhone || "";
    expect(telUrl(phone)).toBe("tel:+255712345678");
    expect(smsUrl(phone, "Inquiry")).toContain("sms:+255712345678");
  });
});
