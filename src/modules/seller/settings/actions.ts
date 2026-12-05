"use server";

import { revalidatePath } from "next/cache";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { getAuthorizedFixtureSeller } from "@/modules/seller/action-auth";
import { normalizeTzPhone } from "@/lib/phone";

export async function updateStoreProfileSettingsAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const storeName = formData.get("storeName")?.toString() || "";
  const description = formData.get("description")?.toString() || "";

  if (storeName.length < 2 || storeName.length > 60) {
    throw new Error("Store name must be between 2 and 60 characters");
  }
  if (description.length > 160) {
    throw new Error("Description must be at most 160 characters");
  }

  const current = sellerStore.getSettings(sellerId);
  sellerStore.saveSettings(sellerId, {
    ...current,
    storeName,
    description,
  });

  revalidatePath("/account/store/settings");
  return { success: true };
}

export async function updateContactSettingsAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const callPhoneRaw = formData.get("callPhone")?.toString() || "";
  const whatsappPhoneRaw = formData.get("whatsappPhone")?.toString() || "";

  const callPhone = callPhoneRaw ? normalizeTzPhone(callPhoneRaw) || "" : "";
  const whatsappPhone = whatsappPhoneRaw ? normalizeTzPhone(whatsappPhoneRaw) || "" : "";

  const current = sellerStore.getSettings(sellerId);
  sellerStore.saveSettings(sellerId, {
    ...current,
    callPhone,
    whatsappPhone,
  });

  revalidatePath("/account/store/settings");
  return { success: true };
}

export async function updatePreferencesSettingsAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const language = formData.get("language")?.toString() || "en";
  const theme = formData.get("theme")?.toString() || "system";

  const current = sellerStore.getSettings(sellerId);
  sellerStore.saveSettings(sellerId, {
    ...current,
    language,
    theme,
  });

  revalidatePath("/account/store/settings");
  return { success: true };
}
