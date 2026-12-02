/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

function getAllKeys(obj: any, prefix = ""): string[] {
  return Object.keys(obj).reduce((res: string[], key) => {
    const val = obj[key];
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      res.push(...getAllKeys(val, fullKey));
    } else {
      res.push(fullKey);
      expect(typeof val).toBe("string");
      expect((val as string).trim().length).toBeGreaterThan(0);
    }
    return res;
  }, []);
}

describe("i18n Message Catalogues Key Parity", () => {
  const swPath = path.resolve("src/messages/sw.json");
  const enPath = path.resolve("src/messages/en.json");

  const swJson = JSON.parse(fs.readFileSync(swPath, "utf8"));
  const enJson = JSON.parse(fs.readFileSync(enPath, "utf8"));

  const swKeys = getAllKeys(swJson).sort();
  const enKeys = getAllKeys(enJson).sort();

  it("has identical key sets between sw.json and en.json", () => {
    expect(swKeys).toEqual(enKeys);
  });

  it("has no empty string values", () => {
    expect(swKeys.length).toBeGreaterThan(0);
  });
});
