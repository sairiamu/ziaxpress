import { describe, it, expect } from "vitest";
import {
  generateCombinations,
  mergeVariants,
  calculateVariantTotals,
  ProductOption,
  ProductVariant,
} from "./variants";

describe("Product Variants Business Logic", () => {
  it("generates correct combinations for Size and Colour", () => {
    const options: ProductOption[] = [
      { name: "Size", values: ["S", "M", "L"] },
      { name: "Colour", values: ["Red", "Blue"] },
    ];
    const variants = generateCombinations(options);
    expect(variants.length).toBe(6);
    expect(variants[0]?.label).toBe("S / Red");
    expect(variants[5]?.label).toBe("L / Blue");
  });

  it("throws error if combinations exceed 30", () => {
    const options: ProductOption[] = [
      { name: "Opt1", values: ["1", "2", "3", "4", "5", "6"] },
      { name: "Opt2", values: ["1", "2", "3", "4", "5", "6"] },
    ];
    expect(() => generateCombinations(options)).toThrowError(/Maximum 30 variant combinations/i);
  });

  it("merges variants correctly preserving existing quantities and status", () => {
    const existing: ProductVariant[] = [
      {
        id: "v1",
        label: "S / Red",
        combination: { Size: "S", Colour: "Red" },
        quantity: 15,
        enabled: true,
      },
    ];

    const generated: ProductVariant[] = [
      {
        id: "new-1",
        label: "S / Red",
        combination: { Size: "S", Colour: "Red" },
        quantity: 10,
        enabled: true,
      },
      {
        id: "new-2",
        label: "M / Red",
        combination: { Size: "M", Colour: "Red" },
        quantity: 10,
        enabled: true,
      },
    ];

    const merged = mergeVariants(existing, generated);
    expect(merged.length).toBe(2);
    expect(merged[0]?.id).toBe("v1");
    expect(merged[0]?.quantity).toBe(15);
    expect(merged[1]?.id).toBe("new-2");
  });

  it("calculates totals correctly considering enabled status", () => {
    const variants: ProductVariant[] = [
      { id: "1", label: "A", combination: {}, quantity: 10, enabled: true },
      { id: "2", label: "B", combination: {}, quantity: 5, enabled: false },
      { id: "3", label: "C", combination: {}, quantity: 7, enabled: true },
    ];
    const totals = calculateVariantTotals(variants);
    expect(totals.totalStock).toBe(17);
    expect(totals.enabledCount).toBe(2);
  });
});
