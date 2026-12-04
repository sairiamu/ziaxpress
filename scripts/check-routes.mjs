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

if (hasError) {
  console.error("\nRoute check failed: some required seller route page files are missing.");
  process.exit(1);
} else {
  console.log("✅ Route check passed successfully.");
  process.exit(0);
}
