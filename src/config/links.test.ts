import { describe, it, expect } from "vitest";
import { routes } from "./routes";
import { sellerNavItems } from "./seller-nav";

describe("Link and Route Href Integrity (Fix 6)", () => {
  it("generates valid hrefs without undefined, null, or [object", () => {
    const testIds = ["prod-1", "prod-35", "ORD-901"];
    const allHrefs: string[] = [
      routes.home(),
      routes.product("test-slug"),
      routes.store("test-store"),
      routes.category("test-cat"),
      routes.collection("test-col"),
      routes.about(),
      routes.help(),
      routes.terms(),
      routes.privacy(),
      routes.cart(),
      routes.login(),
      routes.register(),
      routes.registerSeller(),
      routes.search("query"),
      routes.seller.dashboard(),
      routes.seller.products(),
      routes.seller.productsNew(),
      routes.seller.orders(),
      routes.seller.shipping(),
      routes.seller.payments(),
      routes.seller.settings(),
    ];

    sellerNavItems.forEach((item) => {
      allHrefs.push(item.href);
    });

    testIds.forEach((id) => {
      allHrefs.push(`${routes.seller.products()}/${id}/renew`);
      allHrefs.push(`${routes.seller.products()}/${id}/edit`);
    });

    allHrefs.forEach((href) => {
      expect(href).not.toContain("undefined");
      expect(href).not.toContain("null");
      expect(href).not.toContain("[object");
    });
  });
});
