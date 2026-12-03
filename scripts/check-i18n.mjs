import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve("src");

function getAllFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getAllFiles(filePath, fileList);
    } else {
      const ext = path.extname(filePath);
      if ([".tsx", ".ts"].includes(ext)) {
        fileList.push(path.normalize(filePath));
      }
    }
  }
  return fileList;
}

const targetDirs = [path.resolve("src/components"), path.resolve("src/modules")];
const allFiles = targetDirs.flatMap((d) => getAllFiles(d)).filter(
  (file) =>
    !file.includes(".test.") &&
    !file.includes(path.normalize("src/dev/")) &&
    !file.includes(path.normalize("dev/"))
);

let hasError = false;

const attrRegex = /\b(aria-label|placeholder|title|alt)\s*=\s*(["'])(.*?)\2/gi;
const letterRegex = /[a-zA-Z]/;

for (const filePath of allFiles) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    if (line.includes("i18n-ignore")) {
      return;
    }

    // Check attribute strings for hardcoded text containing letters
    let match;
    while ((match = attrRegex.exec(line)) !== null) {
      const attrName = match[1];
      const strVal = match[3];
      if (letterRegex.test(strVal)) {
        // Allow dynamic expressions or translation function calls if embedded, but if pure literal string with letters:
        console.error(`❌ i18n check failed in ${filePath}:${lineNum} - Hardcoded attribute '${attrName}' value "${strVal}" contains letters:\n    ${line.trim()}`);
        hasError = true;
      }
    }
  });
}

if (hasError) {
  console.error("\ni18n check failed. Use next-intl translation hooks (useTranslations / getTranslations) for user-facing attributes and strings, or add `// i18n-ignore: <reason>` if justified.");
  process.exit(1);
} else {
  console.log("✅ i18n check passed successfully.");
  process.exit(0);
}
