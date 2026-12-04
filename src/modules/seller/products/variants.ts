export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  label: string;
  combination: Record<string, string>;
  price?: number;
  quantity: number;
  enabled: boolean;
};

export function generateCombinations(options: ProductOption[]): ProductVariant[] {
  const validOptions = options.filter((o) => o.name.trim() && o.values.length > 0);
  if (validOptions.length === 0) return [];

  for (const opt of validOptions) {
    if (opt.values.length > 10) {
      throw new Error("Maximum 10 values allowed per option.");
    }
  }

  const helper = (
    index: number,
    current: Record<string, string>
  ): Array<Record<string, string>> => {
    if (index === validOptions.length) {
      return [current];
    }
    const opt = validOptions[index]!;
    const results: Array<Record<string, string>> = [];
    for (const val of opt.values) {
      results.push(...helper(index + 1, { ...current, [opt.name]: val }));
    }
    return results;
  };

  const combinations = helper(0, {});
  if (combinations.length > 30) {
    throw new Error("Maximum 30 variant combinations allowed.");
  }

  return combinations.map((combo, idx) => {
    const label = Object.values(combo).join(" / ");
    return {
      id: `var-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
      label,
      combination: combo,
      quantity: 10,
      enabled: true,
    };
  });
}

export function mergeVariants(
  existing: ProductVariant[],
  generated: ProductVariant[]
): ProductVariant[] {
  const existingMap = new Map<string, ProductVariant>();
  for (const v of existing) {
    const key = JSON.stringify(v.combination);
    existingMap.set(key, v);
  }

  return generated.map((gen) => {
    const key = JSON.stringify(gen.combination);
    const found = existingMap.get(key);
    if (found) {
      return {
        ...gen,
        id: found.id,
        quantity: found.quantity,
        price: found.price,
        enabled: found.enabled,
      };
    }
    return gen;
  });
}

export function calculateVariantTotals(variants: ProductVariant[]): {
  totalStock: number;
  enabledCount: number;
} {
  const enabled = variants.filter((v) => v.enabled);
  const totalStock = enabled.reduce((sum, v) => sum + v.quantity, 0);
  return {
    totalStock,
    enabledCount: enabled.length,
  };
}
