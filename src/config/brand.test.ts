import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BRAND_COLORS } from "./brand";

describe("Brand Colors", () => {
  it("matches tokens.css primitive brand variables", () => {
    const cssPath = path.resolve("src/styles/tokens.css");
    const cssContent = fs.readFileSync(cssPath, "utf8");

    for (const [key, value] of Object.entries(BRAND_COLORS)) {
      const regex = new RegExp(`--color-${key}\\s*:\\s*(${value})`, "i");
      expect(cssContent).toMatch(regex);
    }
  });
});
