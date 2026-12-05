"use server";

import { sellerStore, ProductOption, ProductVariant } from "@/dev/fixtures/seller/store";
import { getAuthorizedFixtureSeller } from "@/modules/seller/action-auth";
import { revalidatePath } from "next/cache";
import { ProductStatus } from "@/config/statuses";

export async function publishProductAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.publishProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    revalidatePath("/[locale]/account/store/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to publish product";
    return { success: false, error: msg };
  }
}

export async function unpublishProductAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.unpublishProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    revalidatePath("/[locale]/account/store/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to unpublish product";
    return { success: false, error: msg };
  }
}

export async function renewProductAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const productId = formData.get("productId") as string;
  if (!productId) return { success: false, error: "Product ID required" };

  try {
    sellerStore.renewProduct(sellerId, productId);
    revalidatePath("/[locale]/dev/seller/products", "page");
    revalidatePath("/[locale]/account/store/products", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to renew product";
    return { success: false, error: msg };
  }
}

export async function createProductStub(data: {
  title: string;
  description?: string;
  category?: string;
  brand?: string;
  price?: number;
  quantity?: number;
  imageCount: number;
  isDraft: boolean;
  options?: ProductOption[];
  variants?: ProductVariant[];
}): Promise<{ success: boolean; productId: string }> {
  const sellerId = await getAuthorizedFixtureSeller();
  await new Promise((resolve) => setTimeout(resolve, 300));
  const status: ProductStatus = data.isDraft ? "draft" : "published";

  const newProduct = sellerStore.addProductStub(sellerId, {
    title: data.title,
    description: data.description,
    category: data.category,
    brand: data.brand,
    price: data.price,
    quantity: data.quantity,
    status,
    options: data.options,
    variants: data.variants,
  });

  revalidatePath("/[locale]/account/store/products", "page");
  return {
    success: true,
    productId: newProduct.id,
  };
}

export async function updateProductStubAction(
  productId: string,
  data: {
    title: string;
    description?: string;
    category?: string;
    brand?: string;
    price?: number;
    quantity?: number;
    status?: ProductStatus;
    options?: ProductOption[];
    variants?: ProductVariant[];
  }
): Promise<{ success: boolean }> {
  const sellerId = await getAuthorizedFixtureSeller();
  await new Promise((resolve) => setTimeout(resolve, 300));
  sellerStore.updateProductStub(sellerId, productId, data);
  revalidatePath("/[locale]/account/store/products", "page");
  return { success: true };
}

export async function deleteProductStubAction(productId: string): Promise<{ success: boolean }> {
  const sellerId = await getAuthorizedFixtureSeller();
  await new Promise((resolve) => setTimeout(resolve, 300));
  sellerStore.deleteProductStub(sellerId, productId);
  revalidatePath("/[locale]/account/store/products", "page");
  return { success: true };
}

export async function renewProductStubAction(productId: string): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const sellerId = await getAuthorizedFixtureSeller();
  sellerStore.renewProduct(sellerId, productId);
  revalidatePath("/[locale]/account/store/products", "page");
  return { success: true };
}

export async function adjustStockAction(data: {
  productId: string;
  quantity: number;
  mode: "add" | "remove" | "set";
  reason: string;
  variantId?: string;
}): Promise<{ success: boolean; error?: string }> {
  const sellerId = await getAuthorizedFixtureSeller();
  try {
    sellerStore.adjustStock(
      sellerId,
      data.productId,
      data.quantity,
      data.mode,
      data.reason,
      sellerId,
      "manual",
      data.variantId
    );
    revalidatePath("/[locale]/account/store/products", "page");
    revalidatePath("/[locale]/dev/seller/products", "page");
    revalidatePath("/[locale]/account/store/dashboard", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to adjust stock";
    return { success: false, error: msg };
  }
}

export async function markStockAlertReadAction(
  alertId: string | "all"
): Promise<{ success: boolean }> {
  const sellerId = await getAuthorizedFixtureSeller();
  sellerStore.markStockAlertRead(sellerId, alertId);
  revalidatePath("/[locale]/account/store", "layout");
  revalidatePath("/[locale]/dev/seller", "layout");
  return { success: true };
}
