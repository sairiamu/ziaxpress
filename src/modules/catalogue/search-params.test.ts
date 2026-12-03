import { describe, it, expect } from "vitest";
import { parseSearchParams, toSearchString } from "./search-params";

describe("Search Params Parsing and Serialization", () => {
  it("parses valid search parameters correctly", () => {
    const raw = new URLSearchParams("q=kitenge&min=1000&max=50000&sort=price_asc&page=2");
    const parsed = parseSearchParams(raw);
    expect(parsed.q).toBe("kitenge");
    expect(parsed.min).toBe(1000);
    expect(parsed.max).toBe(50000);
    expect(parsed.sort).toBe("price_asc");
    expect(parsed.page).toBe(2);
  });

  it("swaps min and max if min > max", () => {
    const raw = new URLSearchParams("min=100000&max=5000");
    const parsed = parseSearchParams(raw);
    expect(parsed.min).toBe(5000);
    expect(parsed.max).toBe(100000);
  });

  it("handles invalid or huge numbers robustly without throwing", () => {
    const raw = new URLSearchParams("min=abc&max=-500&page=invalid");
    const parsed = parseSearchParams(raw);
    expect(parsed.min).toBeUndefined();
    expect(parsed.max).toBeUndefined();
    expect(parsed.page).toBe(1);
  });

  it("serializes search string cleanly omitting defaults", () => {
    const state = {
      q: "tanzanite",
      sort: "newest" as const,
      tab: "products" as const,
      page: 1,
    };
    expect(toSearchString(state)).toBe("?q=tanzanite");
  });
});
