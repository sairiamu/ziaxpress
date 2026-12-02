/* eslint-disable no-console */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

function parseCssVariables(cssContent: string): Record<string, string> {
  const vars: Record<string, string> = {};
  const regex = /--([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = regex.exec(cssContent)) !== null) {
    if (match[1] && match[2]) {
      vars[match[1].trim()] = match[2].trim();
    }
  }
  return vars;
}

function resolveColor(colorValue: string, vars: Record<string, string>): string {
  let current = colorValue;
  while (current.startsWith("var(--")) {
    const varName = current.slice(6, -1).trim();
    current = vars[varName] || current;
  }
  return current;
}

function hexToRgb(hex: string): [number, number, number] {
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(cleanHex, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map((v) => {
    const val = v / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return a[0]! * 0.2126 + a[1]! * 0.7152 + a[2]! * 0.0722;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const lum1 = getLuminance(rgb1[0], rgb1[1], rgb1[2]);
  const lum2 = getLuminance(rgb2[0], rgb2[1], rgb2[2]);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

describe("WCAG Contrast Ratio Enforcement", () => {
  const realCssPath = path.resolve("src/styles/tokens.css");
  const cssContent = fs.readFileSync(realCssPath, "utf8");
  const vars = parseCssVariables(cssContent);

  const bgPage = resolveColor(vars["color-bg-page"] || "", vars);
  const bgSurface = resolveColor(vars["color-bg-surface"] || "", vars);
  const textPrimary = resolveColor(vars["color-text-primary"] || "", vars);
  const textMuted = resolveColor(vars["color-text-muted"] || "", vars);
  const actionPrimary = resolveColor(vars["color-action-primary"] || "", vars);
  const onActionPrimary = resolveColor(vars["color-on-action-primary"] || "", vars);
  const link = resolveColor(vars["color-link"] || "", vars);

  const successFg = resolveColor(vars["color-status-success-fg"] || "", vars);
  const successBg = resolveColor(vars["color-status-success-bg"] || "", vars);
  const warningFg = resolveColor(vars["color-status-warning-fg"] || "", vars);
  const warningBg = resolveColor(vars["color-status-warning-bg"] || "", vars);
  const dangerFg = resolveColor(vars["color-status-danger-fg"] || "", vars);
  const dangerBg = resolveColor(vars["color-status-danger-bg"] || "", vars);
  const infoFg = resolveColor(vars["color-status-info-fg"] || "", vars);
  const infoBg = resolveColor(vars["color-status-info-bg"] || "", vars);

  const pairs = [
    { name: "text-primary on bg-page", fg: textPrimary, bg: bgPage },
    { name: "text-primary on bg-surface", fg: textPrimary, bg: bgSurface },
    { name: "text-muted on bg-page", fg: textMuted, bg: bgPage },
    { name: "text-muted on bg-surface", fg: textMuted, bg: bgSurface },
    { name: "on-action-primary on action-primary", fg: onActionPrimary, bg: actionPrimary },
    { name: "link on bg-surface", fg: link, bg: bgSurface },
    { name: "link on bg-page", fg: link, bg: bgPage },
    { name: "success fg on bg", fg: successFg, bg: successBg },
    { name: "warning fg on bg", fg: warningFg, bg: warningBg },
    { name: "danger fg on bg", fg: dangerFg, bg: dangerBg },
    { name: "info fg on bg", fg: infoFg, bg: infoBg },
  ];

  it("meets WCAG AA contrast ratio of >= 4.5:1 for all required token pairs", () => {
    const results: string[] = [];
    for (const pair of pairs) {
      const ratio = getContrastRatio(pair.fg, pair.bg);
      results.push(`${pair.name}: ${ratio.toFixed(2)}:1`);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
    console.log("Measured Contrast Ratios:\n" + results.join("\n"));
  });
});
