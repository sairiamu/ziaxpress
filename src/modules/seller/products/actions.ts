"use server";

import { sellerStore, getCurrentSeller } from "@/dev/fixtures/seller/store";
import { revalidatePath } from "next/cache";

export async function publishProductAction(formData: FormData) {
  const sellerId = getCurrentSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.publishProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to publish product";
    return { success: false, error: msg };
  }
}

export async function unpublishProductAction(formData: FormData) {
  const sellerId = getCurrentSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.unpublishProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to unpublish product";
    return { success: false, error: msg };
  }
}

export async function renewProductAction(formData: FormData) {
  const sellerId = getCurrentSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.renewProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to renew product";
    return { success: false, error: msg };
  }
}
