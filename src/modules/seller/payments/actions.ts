"use server";

import { revalidatePath } from "next/cache";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { getAuthorizedFixtureSeller } from "@/modules/seller/action-auth";
import { normalizeTzPhone } from "@/lib/phone";

export async function savePaymentInstructionsAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const network = formData.get("network")?.toString() || "M-Pesa";
  const phoneRaw = formData.get("phone")?.toString() || "";
  const accountName = formData.get("accountName")?.toString() || "";

  const bankName = formData.get("bankName")?.toString() || "";
  const accountNumber = formData.get("accountNumber")?.toString() || "";
  const bankAccountName = formData.get("bankAccountName")?.toString() || "";

  const normalizedPhone = phoneRaw ? normalizeTzPhone(phoneRaw) : "";

  const mobileMoney = normalizedPhone
    ? [{ id: `mm-${Date.now()}`, network, phone: normalizedPhone, accountName }]
    : [];

  const bankTransfer =
    bankName && accountNumber
      ? [{ id: `bank-${Date.now()}`, bankName, accountNumber, accountName: bankAccountName }]
      : [];

  sellerStore.savePaymentInstructions(sellerId, { mobileMoney, bankTransfer });
  revalidatePath("/account/store/payments");
  return { success: true };
}
