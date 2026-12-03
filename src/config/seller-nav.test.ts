import { describe, it, expect } from "vitest";
import { sellerNavItems } from "./seller-nav";
import fs from "node:fs";
import path from "node:path";

describe("Seller Navigation Configuration", () => {
  const enPath = path.resolve("src/messages/en.json");
  const swPath = path.resolve("src/messages/sw.json");
  const enJson = JSON.parse(fs.readFileSync(enPath, "utf8"));
  const swJson = JSON.parse(fs.readFileSync(swPath, "utf8"));

  it("has unique keys for all items", () => {
    const keys = sellerNavItems.map((item) => item.key);
    const uniqueKeys = new Set(keys);
    expect(uniqueKeys.size).toBe(keys.length);
  });

  it("has labelKeys that exist in both en.json and sw.json", () => {
    for (const item of sellerNavItems) {
      const parts = item.labelKey.split(".");
      let enVal: unknown = enJson;
      let swVal: unknown = swJson;

      for (const p of parts) {
        enVal = (enVal as Record<string, unknown>)?.[p];
        swVal = (swVal as Record<string, unknown>)?.[p];
      }

      expect(enVal).toBeTypeOf("string");
      expect(swVal).toBeTypeOf("string");
    }
  });
});
