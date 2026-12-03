/* eslint-disable no-console */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BADGE_VARIANT_TOKENS } from "@/components/ui/badge";

function parseCssVariables(cssContent: string): {
  root: Record<string, string>;
  dark: Record<string, string>;
} {
  const rootVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};

  const lines = cssContent.split(/\r?\n/);
  let currentScope: "none" | "root" | "dark" = "none";

  for (const line of lines) {
    if (line.includes(":root")) {
      currentScope = "root";
      continue;
    }
    if (line.includes('[data-theme="dark"]')) {
      currentScope = "dark";
      continue;
    }
    if (line.trim() === "}") {
      currentScope = "none";
      continue;
    }

    const match = line.match(/--([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/);
    if (match && match[1] && match[2]) {
      const name = match[1].trim();
      const val = match[2].trim();
      if (currentScope === "root") {
        rootVars[name] = val;
      } else if (currentScope === "dark") {
        darkVars[name] = val;
      }
    }
  }

  return { root: rootVars, dark: { ...rootVars, ...darkVars } };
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
  let cleanHex = hex.replace("#", "").trim();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(cleanHex, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function linearize(v: number): number {
  const val = v / 255;
  return val <= 0.04045 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
}

function getLuminance(r: number, g: number, b: number): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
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

describe("WCAG Contrast Ratio Enforcement & Border Token Checks (Light & Dark Themes)", () => {
  const realCssPath = path.resolve("src/styles/tokens.css");
  const cssContent = fs.readFileSync(realCssPath, "utf8");
  const { root: lightVars, dark: darkVars } = parseCssVariables(cssContent);

  it("reproduces known contrast values within 0.02", () => {
    const checks = [
      { hex1: "#242424", hex2: "#E6E6E6", expected: 12.44 },
      { hex1: "#242424", hex2: "#FFFFFF", expected: 15.52 },
      { hex1: "#333333", hex2: "#E6E6E6", expected: 10.12 },
      { hex1: "#333333", hex2: "#FFFFFF", expected: 12.63 },
      { hex1: "#F2F5F7", hex2: "#333333", expected: 11.54 },
      { hex1: "#F2F5F7", hex2: "#4D4D4D", expected: 7.72 },
      { hex1: "#A3A3A3", hex2: "#4D4D4D", expected: 3.35 },
      { hex1: "#767676", hex2: "#FFFFFF", expected: 4.54 },
      { hex1: "#666666", hex2: "#E6E6E6", expected: 4.6 },
      { hex1: "#666666", hex2: "#FFFFFF", expected: 5.74 },
      { hex1: "#CCCCCC", hex2: "#4D4D4D", expected: 5.26 },
      { hex1: "#CCCCCC", hex2: "#333333", expected: 7.87 },
      { hex1: "#CCCCCC", hex2: "#666666", expected: 3.58 },
      { hex1: "#FFFFFF", hex2: "#A32116", expected: 7.54 },
      { hex1: "#FFFFFF", hex2: "#242424", expected: 15.52 },
    ];

    for (const c of checks) {
      const ratio = getContrastRatio(c.hex1, c.hex2);
      expect(Math.abs(ratio - c.expected)).toBeLessThanOrEqual(0.02);
    }
  });

  function testTheme(themeName: string, vars: Record<string, string>) {
    const bgPage = resolveColor(vars["color-bg-page"] || "", vars);
    const bgPanel = resolveColor(vars["color-bg-panel"] || "", vars);
    const bgRaised = resolveColor(vars["color-bg-raised"] || "", vars);
    const bgSteel = resolveColor(vars["color-bg-steel"] || "", vars);
    const bgSteelSoft = resolveColor(vars["color-bg-steel-soft"] || "", vars);
    const bgInput = resolveColor(vars["color-bg-input"] || "", vars);

    const textPrimary = resolveColor(vars["color-text-primary"] || "", vars);
    const textMuted = resolveColor(vars["color-text-muted"] || "", vars);
    const textOnSteel = resolveColor(vars["color-text-on-steel"] || "", vars);
    const actionPrimary = resolveColor(vars["color-action-primary"] || "", vars);
    const actionPrimaryHover = resolveColor(vars["color-action-primary-hover"] || "", vars);
    const actionPrimaryPressed = resolveColor(vars["color-action-primary-pressed"] || "", vars);
    const onActionPrimary = resolveColor(vars["color-on-action-primary"] || "", vars);
    const link = resolveColor(vars["color-link"] || "", vars);
    const borderStrong = resolveColor(vars["color-border-strong"] || "", vars);
    const focusRing = resolveColor(vars["color-focus-ring"] || "", vars);

    const successFg = resolveColor(vars["color-status-success-fg"] || "", vars);
    const successBg = resolveColor(vars["color-status-success-bg"] || "", vars);
    const warningFg = resolveColor(vars["color-status-warning-fg"] || "", vars);
    const warningBg = resolveColor(vars["color-status-warning-bg"] || "", vars);
    const dangerFg = resolveColor(vars["color-status-danger-fg"] || "", vars);
    const dangerBg = resolveColor(vars["color-status-danger-bg"] || "", vars);
    const infoFg = resolveColor(vars["color-status-info-fg"] || "", vars);
    const infoBg = resolveColor(vars["color-status-info-bg"] || "", vars);

    const pairs = [
      { name: "text-primary on bg-page", fg: textPrimary, bg: bgPage, min: 4.5 },
      { name: "text-primary on bg-panel", fg: textPrimary, bg: bgPanel, min: 4.5 },
      { name: "text-primary on bg-raised", fg: textPrimary, bg: bgRaised, min: 4.5 },
      // D-055: text-muted only on bg-page and bg-panel
      { name: "text-muted on bg-page", fg: textMuted, bg: bgPage, min: 4.5 },
      { name: "text-muted on bg-panel", fg: textMuted, bg: bgPanel, min: 4.5 },
      { name: "text-on-steel on bg-steel", fg: textOnSteel, bg: bgSteel, min: 4.5 },
      { name: "text-on-steel on bg-steel-soft", fg: textOnSteel, bg: bgSteelSoft, min: 4.5 },
      {
        name: "on-action-primary on action-primary",
        fg: onActionPrimary,
        bg: actionPrimary,
        min: 4.5,
      },
      {
        name: "on-action-primary on action-primary-hover",
        fg: onActionPrimary,
        bg: actionPrimaryHover,
        min: 4.5,
      },
      {
        name: "on-action-primary on action-primary-pressed",
        fg: onActionPrimary,
        bg: actionPrimaryPressed,
        min: 4.5,
      },
      { name: "link on bg-page", fg: link, bg: bgPage, min: 4.5 },
      { name: "link on bg-panel", fg: link, bg: bgPanel, min: 4.5 },
      { name: "success fg on bg", fg: successFg, bg: successBg, min: 4.5 },
      { name: "warning fg on bg", fg: warningFg, bg: warningBg, min: 4.5 },
      { name: "danger fg on bg", fg: dangerFg, bg: dangerBg, min: 4.5 },
      { name: "info fg on bg", fg: infoFg, bg: infoBg, min: 4.5 },
      { name: "border-strong on bg-page", fg: borderStrong, bg: bgPage, min: 3.0 },
      { name: "border-strong on bg-panel", fg: borderStrong, bg: bgPanel, min: 3.0 },
      { name: "border-strong on bg-input", fg: borderStrong, bg: bgInput, min: 3.0 },
      { name: "focus-ring on bg-page", fg: focusRing, bg: bgPage, min: 3.0 },
      { name: "focus-ring on bg-panel", fg: focusRing, bg: bgPanel, min: 3.0 },
    ];

    console.log(`\n=== Contrast Pairs for ${themeName} Theme ===`);
    for (const pair of pairs) {
      const ratio = getContrastRatio(pair.fg, pair.bg);
      console.log(`[${themeName}] ${pair.name}: ${ratio.toFixed(2)}:1 (min ${pair.min})`);
      expect(ratio).toBeGreaterThanOrEqual(pair.min);
    }
  }

  it("meets WCAG contrast requirements in Light theme", () => {
    testTheme("Light", lightVars);
  });

  it("meets WCAG contrast requirements in Dark theme", () => {
    testTheme("Dark", darkVars);
  });

  it("tests badge variant token pairs for WCAG contrast >= 4.5", () => {
    for (const [variantName, pair] of Object.entries(BADGE_VARIANT_TOKENS)) {
      const fgResolved = resolveColor(pair.fg, lightVars);
      const bgResolved = resolveColor(pair.bg, lightVars);
      const ratio = getContrastRatio(fgResolved, bgResolved);
      console.log(`Badge variant '${variantName}': ${ratio.toFixed(2)}:1`);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("ensures all border tokens are non-black and have adequate luminance", () => {
    for (const vars of [lightVars, darkVars]) {
      const borderKeys = Object.keys(vars).filter((k) => k.startsWith("color-border-"));
      for (const key of borderKeys) {
        const raw = vars[key]!;
        if (raw.startsWith("rgba(") || raw.includes("rgba")) {
          continue;
        }
        const resolved = resolveColor(raw, vars);
        expect(resolved).not.toBe("#000000");
        expect(resolved).not.toBe("#242424");
        expect(resolved).not.toBe("#333333");
        const rgb = hexToRgb(resolved);
        const lum = getLuminance(rgb[0], rgb[1], rgb[2]);
        expect(lum).toBeGreaterThanOrEqual(0.05);
      }
    }
  });
});
