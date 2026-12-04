import { describe, it, expect } from "vitest";
import { queryFixtureProducts, getFixtureSuggestions } from "./fixture-query";
import { parseSearchParams, toSearchString } from "@/modules/catalogue/search-params";

describe("Fixture Query and URL round-trip", () => {
  it("excludes expired listings (D-045)", () => {
    // p12 in fixtures is marked isExpired: true
    const result = queryFixtureProducts({
      sort: "newest",
      tab: "products",
      page: 1,
    });
    const foundExpired = result.products.some((p) => p.slug === "palm-hamper");
    expect(foundExpired).toBe(false);
  });

  it("filters products by category and brand", () => {
    const result = queryFixtureProducts({
      category: "textiles",
      brand: "Mama Aisha",
      sort: "newest",
      tab: "products",
      page: 1,
    });
    expect(result.products.length).toBeGreaterThan(0);
    expect(result.products[0]?.title).toContain("Kitenge");
  });

  it("sorts products by price ascending", () => {
    const result = queryFixtureProducts({
      sort: "price_asc",
      tab: "products",
      page: 1,
    });
    const prices = result.products.map((p) => p.price);
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]! >= prices[i - 1]!).toBe(true);
    }
  });

  it("round-trips filter state to URL search string", () => {
    const state = {
      q: "coffee",
      place: "Moshi",
      min: 10000,
      max: 50000,
      category: "food",
      brand: "Kibo",
      sort: "price_desc" as const,
      tab: "products" as const,
      page: 1,
    };
    const searchStr = toSearchString(state);
    const parsed = parseSearchParams(new URLSearchParams(searchStr));
    expect(parsed.q).toBe("coffee");
    expect(parsed.place).toBe("Moshi");
    expect(parsed.min).toBe(10000);
    expect(parsed.max).toBe(50000);
    expect(parsed.category).toBe("food");
    expect(parsed.brand).toBe("Kibo");
    expect(parsed.sort).toBe("price_desc");
  });

  it("returns typeahead suggestions grouped into shops and products", () => {
    const suggestions = getFixtureSuggestions("ruaha");
    expect(suggestions.shops.length).toBeGreaterThan(0);
    expect(suggestions.products.length).toBeGreaterThan(0);
    // D-045: expired items should not be suggested
    const hasExpired = suggestions.products.some((p: any) => p.isExpired);
    expect(hasExpired).toBe(false);
  });
});
