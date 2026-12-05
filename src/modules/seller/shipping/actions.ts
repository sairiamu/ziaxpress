"use server";

import { sellerStore } from "@/dev/fixtures/seller/store";
import { getAuthorizedFixtureSeller } from "@/modules/seller/action-auth";
import { normalizeTzPhone } from "@/lib/phone";
import { revalidatePath } from "next/cache";

const MAX_DELIVERY_PRICE = 500000; // 500k TZS sane max

export async function toggleDeliveryAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const optionId = formData.get("optionId") as string;
  if (!optionId) return { success: false, error: "Option ID required" };

  try {
    sellerStore.toggleDeliveryOption(sellerId, optionId);
    revalidatePath("/[locale]/dev/seller/shipping", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to toggle option";
    return { success: false, error: msg };
  }
}

export async function deleteDeliveryAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const optionId = formData.get("optionId") as string;
  if (!optionId) return { success: false, error: "Option ID required" };

  try {
    sellerStore.deleteDeliveryOption(sellerId, optionId);
    revalidatePath("/[locale]/dev/seller/shipping", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete option";
    return { success: false, error: msg };
  }
}

export async function addDeliveryOptionAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const name = ((formData.get("name") as string) || "").trim();
  const rawPhone = formData.get("contactPhone") as string;
  const placesJson = formData.get("places") as string;
  const rawPrice = formData.get("price") as string;
  const active = formData.get("active") === "true";

  // Server validation
  if (!name || name.length > 60) {
    return {
      success: false,
      error: "Delivery option name is required and must be <= 60 characters.",
    };
  }

  let places: string[] = [];
  try {
    places = JSON.parse(placesJson || "[]");
  } catch {
    places = [];
  }

  if (!Array.isArray(places) || places.length === 0) {
    return { success: false, error: "At least one place must be selected." };
  }

  const price = parseInt(rawPrice, 10);
  if (isNaN(price) || price < 0 || price > MAX_DELIVERY_PRICE || !Number.isInteger(price)) {
    return { success: false, error: "Price must be a valid integer TZS amount >= 0." };
  }

  let contactPhone: string | undefined = undefined;
  if (rawPhone && rawPhone.trim() !== "") {
    const normalized = normalizeTzPhone(rawPhone);
    if (!normalized) {
      return { success: false, error: "Invalid Tanzanian phone number format." };
    }
    contactPhone = normalized;
  }

  try {
    sellerStore.addDeliveryOption(sellerId, {
      name,
      contactPhone,
      places,
      price,
      active,
    });
    revalidatePath("/[locale]/dev/seller/shipping", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to add delivery option.";
    return { success: false, error: msg };
  }
}
