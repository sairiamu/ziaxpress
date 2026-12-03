export type VariantVM = {
  id: string;
  optionValueIds: Record<string, string>;
  priceTzs: number;
  stock: number;
};

export function resolveVariant(
  variants: VariantVM[],
  selectedOptionValues: Record<string, string>
): VariantVM | undefined {
  return variants.find((v) => {
    return Object.entries(selectedOptionValues).every(
      ([groupId, valueId]) => v.optionValueIds[groupId] === valueId
    );
  });
}

export function priceRange(variants: VariantVM[]): { min: number; max: number } {
  if (!variants.length) return { min: 0, max: 0 };
  let min = variants[0]!.priceTzs;
  let max = variants[0]!.priceTzs;
  for (const v of variants) {
    if (v.priceTzs < min) min = v.priceTzs;
    if (v.priceTzs > max) max = v.priceTzs;
  }
  return { min, max };
}

export function isSoldOut(variants: VariantVM[]): boolean {
  if (!variants.length) return true;
  return variants.every((v) => v.stock <= 0);
}

export function maxQuantity(stock: number): number {
  return Math.max(1, Math.min(stock, 10));
}

export function isOptionValueAvailable(
  variants: VariantVM[],
  groupId: string,
  valueId: string,
  currentSelection: Record<string, string>
): boolean {
  const testSelection = { ...currentSelection, [groupId]: valueId };
  const matchingVariants = variants.filter((v) => {
    return Object.entries(testSelection).every(
      ([gId, vId]) => !vId || v.optionValueIds[gId] === vId
    );
  });
  return matchingVariants.some((v) => v.stock > 0);
}
