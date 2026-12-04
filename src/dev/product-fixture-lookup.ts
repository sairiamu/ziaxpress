import { PRODUCT_FIXTURES } from "./product-fixtures";
import { ProductPageVM } from "@/modules/catalogue/view-models";

export function lookupProductFixture(slug: string): ProductPageVM | null {
  const product = PRODUCT_FIXTURES[slug];
  if (!product) return null;
  // D-045: Expired listings must never be shown publicly
  if (product.isExpired) {
    return null;
  }
  return product;
}
