import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve("src");
const EXCLUDES = [
  path.normalize("src/styles/tokens.css"),
  path.normalize("src/config/brand.ts"),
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
  (file) => !EXCLUDES.some((ex) => file.endsWith(ex) || file === ex)
);

let hasError = false;

// Regex patterns
const hexColorRegex = /#[0-9a-fA-F]{3,8}\b/;
const colorFuncRegex = /\b(rgb|rgba|hsl|hsla|oklch)\s*\(/i;
const arbitraryColorSizeRegex = /(bg|text|border|fill|stroke|w|h|min-w|min-h|max-w|max-h|p|m|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr)-\[[^\]]+\]/i;

for (const filePath of allFiles) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    if (line.includes("token-check-ignore")) {
      return; // allowed via escape comment
    }

    let violation = null;
    if (hexColorRegex.test(line)) {
      violation = "Hex color literal detected";
    } else if (colorFuncRegex.test(line)) {
      violation = "CSS color function (rgb/hsl/oklch) detected";
    } else if (arbitraryColorSizeRegex.test(line)) {
      violation = "Tailwind arbitrary color/size value detected";
    }

    if (violation) {
      console.error(`❌ Token check failed in ${filePath}:${lineNum} - ${violation}:\n    ${line.trim()}`);
      hasError = true;
    }
  });
}

if (hasError) {
  console.error("\nToken check failed. Use design tokens from src/styles/tokens.css instead of hardcoded values, or add `// token-check-ignore: <reason>` if justified.");
  process.exit(1);
} else {
  console.log("✅ Token check passed successfully.");
  process.exit(0);
}
