import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve("src");
const EXCLUDES = [
  path.normalize("src/config/brand.ts"),
  path.normalize("src/lib/money.ts"),
  path.normalize("src/config/currency.ts"),
];

function getAllFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getAllFiles(filePath, fileList);
    } else {
      const ext = path.extname(filePath);
      if ([".ts", ".tsx", ".css"].includes(ext)) {
        fileList.push(path.normalize(filePath));
      }
    }
  }
  return fileList;
}

const allFiles = getAllFiles(SRC_DIR).filter(
  (file) =>
    !EXCLUDES.some((ex) => file.endsWith(ex) || file === ex) &&
    !file.includes(".test.") &&
    !file.includes(path.normalize("src/styles/"))
);

let hasError = false;

// Regex patterns
const hexColorRegex = /#[0-9a-fA-F]{3,8}\b/;
const colorFuncRegex = /\b(rgb|rgba|hsl|hsla|oklch)\s*\(/i;
const defaultPaletteColorRegex = /\b(bg|text|border|ring|divide|outline)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black)-[0-9a-z]+/i;
const exactBlackUtilityRegex = /\b(bg|text|border|ring|divide|outline)-black\b/i;
const moneyLiteralRegex = /(TZS|TSh)\s*\d+/i;
const forbiddenRoundedRegex = /\brounded-(2xl|3xl)\b/;
const screenHeightRegex = /\b(min-h-screen|h-screen)\b/;
const largeTextRegex = /\btext-(3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/;

for (const filePath of allFiles) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const prevLine = index > 0 ? lines[index - 1] : "";
    if (
      line.includes("token-check-ignore") ||
      prevLine.includes("token-check-ignore") ||
      line.includes("i18n-ignore") ||
      prevLine.includes("i18n-ignore")
    ) {
      return; // allowed via escape comment
    }

    let violation = null;
    const arbitraryMatch = line.match(
      /(bg|text|border|fill|stroke|w|h|min-w|min-h|max-w|max-h|p|m|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr)-\[([^\]]+)\]/i
    );

    const arbitraryRoundedMatch = line.match(/\brounded-\[([^\]]+)\]/);

    if (hexColorRegex.test(line)) {
      violation = "Hex color literal detected";
    } else if (colorFuncRegex.test(line)) {
      violation = "CSS color function (rgb/hsl/oklch) detected";
    } else if (
      moneyLiteralRegex.test(line) &&
      !filePath.includes("money") &&
      !filePath.includes("currency")
    ) {
      violation = "Hardcoded money literal (TZS/TSh followed by digit) detected outside money utilities";
    } else if (forbiddenRoundedRegex.test(line)) {
      violation = "Forbidden large border radius class (rounded-2xl / rounded-3xl) detected";
    } else if (arbitraryRoundedMatch) {
      const val = arbitraryRoundedMatch[1];
      const num = parseInt(val, 10);
      if (!isNaN(num) && num > 10) {
        violation = "Arbitrary border-radius > 10px detected";
      }
    } else if (screenHeightRegex.test(line) && (filePath.includes("shell") || filePath.includes("layout"))) {
      violation = "Forbidden min-h-screen or h-screen in app shell / layout";
    } else if (largeTextRegex.test(line) && (filePath.includes("shell") || filePath.includes("dashboard"))) {
      violation = "Forbidden text-3xl+ text size in app shell / dashboard";
    } else if (arbitraryMatch) {
      const val = arbitraryMatch[2];
      if (!val.includes("var(--") && !val.includes("env(")) {
        violation = "Tailwind arbitrary hardcoded color/size value detected";
      }
    } else if (defaultPaletteColorRegex.test(line) || exactBlackUtilityRegex.test(line)) {
      violation = "Default Tailwind palette color or black utility detected";
    }

    if (violation) {
      console.error(
        `❌ Token check failed in ${filePath}:${lineNum} - ${violation}:\n    ${line.trim()}`
      );
      hasError = true;
    }
  });
}

if (hasError) {
  console.error(
    "\nToken check failed. Use design tokens from src/styles/tokens.css instead of hardcoded values, format money via formatTzs, or add `// token-check-ignore: <reason>` if justified."
  );
  process.exit(1);
} else {
  console.log("✅ Token check passed successfully.");
  process.exit(0);
}
