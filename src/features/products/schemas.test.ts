import { describe, it, expect } from "vitest";
import { productPublishSchema, productDraftSchema } from "./schemas";
import { parseTzs, formatTzs } from "@/lib/money";

describe("Product Schemas and Money Helpers", () => {
  it("validates valid product publish data", () => {
    const validData = {
      title: "Handmade Kitenge Dress",
      description: "Beautiful authentic Kitenge cotton dress, size M.",
      category: "textiles",
      brand: "Mama Aisha",
      price: "45,000",
      quantity: "10",
    };
    const result = productPublishSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("rejects invalid price and short title in publish schema", () => {
    const invalidData = {
      title: "Hi",
      description: "Too short desc",
      category: "textiles",
      price: "-500",
      quantity: "1.5",
    };
    const result = productPublishSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("allows draft with only title", () => {
    const draftData = {
      title: "Draft Product",
    };
    const result = productDraftSchema.safeParse(draftData);
    expect(result.success).toBe(true);
  });

  it("parses and formats TZS amounts correctly", () => {
    expect(parseTzs("TSh 12,500")).toBe(12500);
    expect(parseTzs("12500")).toBe(12500);
    expect(formatTzs(12500)).toBe("TSh 12,500");
  });
});
