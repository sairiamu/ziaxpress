import { z } from "zod";

export const searchParamsSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v ? v : undefined)),
  place: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  min: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const n = parseInt(val, 10);
      return Number.isNaN(n) || n < 0 ? undefined : n;
    }),
  max: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const n = parseInt(val, 10);
      return Number.isNaN(n) || n < 0 ? undefined : n;
    }),
  category: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  brand: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  condition: z.enum(["new", "used"]).optional(),
  instock: z
    .string()
    .optional()
    .transform((val) => (val === "true" || val === "1" ? true : undefined)),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  tab: z.enum(["products", "shops"]).default("products"),
  page: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return 1;
      const n = parseInt(val, 10);
      return Number.isNaN(n) || n < 1 ? 1 : n;
    })
    .default(1),
});

export type SearchParamsState = {
  q?: string;
  place?: string;
  min?: number;
  max?: number;
  category?: string;
  brand?: string;
  condition?: "new" | "used";
  instock?: boolean;
  sort: "newest" | "price_asc" | "price_desc";
  tab: "products" | "shops";
  page: number;
};

export function parseSearchParams(
  raw: URLSearchParams | Record<string, string | string[] | undefined>
): SearchParamsState {
  const obj: Record<string, string | undefined> = {};

  if (raw instanceof URLSearchParams) {
    for (const [key, value] of raw.entries()) {
      if (value) obj[key] = value;
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === "string") {
        obj[key] = value;
      } else if (Array.isArray(value) && value[0]) {
        obj[key] = value[0];
      }
    }
  }

  const parsed = searchParamsSchema.safeParse(obj);
  if (!parsed.success) {
    return {
      sort: "newest",
      tab: "products",
      page: 1,
    };
  }

  const data = parsed.data as SearchParamsState;
  // Handle min > max swap
  if (data.min !== undefined && data.max !== undefined && data.min > data.max) {
    const temp = data.min;
    data.min = data.max;
    data.max = temp;
  }

  return data;
}

export function toSearchString(
  current: SearchParamsState,
  overrides: Partial<SearchParamsState> & { resetPage?: boolean } = {}
): string {
  const merged: SearchParamsState = {
    ...current,
    ...overrides,
  };

  if (overrides.resetPage) {
    merged.page = 1;
  }

  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (merged.place) params.set("place", merged.place);
  if (merged.min !== undefined) params.set("min", String(merged.min));
  if (merged.max !== undefined) params.set("max", String(merged.max));
  if (merged.category) params.set("category", merged.category);
  if (merged.brand) params.set("brand", merged.brand);
  if (merged.condition) params.set("condition", merged.condition);
  if (merged.instock) params.set("instock", "true");
  if (merged.sort && merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.tab && merged.tab !== "products") params.set("tab", merged.tab);
  if (merged.page && merged.page > 1) params.set("page", String(merged.page));

  const str = params.toString();
  return str ? `?${str}` : "";
}
