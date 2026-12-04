import fs from "node:fs";
import path from "node:path";

const routesToCheck = [
  "src/app/[locale]/account/store/dashboard/page.tsx",
  "src/app/[locale]/account/store/products/page.tsx",
  "src/app/[locale]/account/store/products/new/page.tsx",
  "src/app/[locale]/account/store/products/[id]/renew/page.tsx",
  "src/app/[locale]/account/store/orders/page.tsx",
  "src/app/[locale]/account/store/shipping/page.tsx",
  "src/app/[locale]/account/store/payments/page.tsx",
  "src/app/[locale]/account/store/settings/page.tsx",
];

let hasError = false;

for (const relPath of routesToCheck) {
  const absPath = path.resolve(relPath);
  if (!fs.existsSync(absPath)) {
    console.error(`❌ Route page file missing: ${relPath}`);
    hasError = true;
  }
}

function checkAppDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      checkAppDir(filePath);
    } else if (filePath.endsWith(".tsx") || filePath.endsWith(".ts")) {
      const content = fs.readFileSync(filePath, "utf8");
      if (
        content.includes("export const dynamic") ||
        content.includes("export const fetchCache") ||
        content.includes("export const revalidate")
      ) {
        console.error(
          `❌ Incompatible route export found in ${filePath}. export const dynamic/fetchCache/revalidate is not allowed with cacheComponents.`
        );
        hasError = true;
      }
    }
  }
}

checkAppDir(path.resolve("src/app"));

if (hasError) {
  console.error("\nRoute check failed: missing required files or forbidden route exports found.");
  process.exit(1);
} else {
  console.log("✅ Route check passed successfully.");
  process.exit(0);
}
