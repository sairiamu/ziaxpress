import { describe, it, expect } from "vitest";
import {
  resolveVariant,
  priceRange,
  isSoldOut,
  maxQuantity,
  isOptionValueAvailable,
} from "./variants";

describe("Variant Resolution and Pricing Logic", () => {
  const sampleVariants = [
    { id: "v1", optionValueIds: { size: "s1", color: "c1" }, priceTzs: 10000, stock: 5 },
    { id: "v2", optionValueIds: { size: "s2", color: "c1" }, priceTzs: 12000, stock: 0 },
    { id: "v3", optionValueIds: { size: "s1", color: "c2" }, priceTzs: 11000, stock: 2 },
  ];

  it("resolves exact variant matching selected option values", () => {
    const v = resolveVariant(sampleVariants, { size: "s2", color: "c1" });
    expect(v?.id).toBe("v2");
  });

  it("calculates correct price range", () => {
    const range = priceRange(sampleVariants);
    expect(range).toEqual({ min: 10000, max: 12000 });
  });

  it("determines if product/variants are sold out", () => {
    expect(isSoldOut(sampleVariants)).toBe(false);
    expect(isSoldOut([{ id: "v", optionValueIds: {}, priceTzs: 5000, stock: 0 }])).toBe(true);
  });

  it("computes max quantity clamped by stock", () => {
    expect(maxQuantity(3)).toBe(3);
    expect(maxQuantity(15)).toBe(10);
  });

  it("checks option value availability based on stock", () => {
    // size s2 with color c1 has stock 0
    expect(isOptionValueAvailable(sampleVariants, "size", "s2", { color: "c1" })).toBe(false);
    // size s1 with color c1 has stock 5
    expect(isOptionValueAvailable(sampleVariants, "size", "s1", { color: "c1" })).toBe(true);
  });
});
