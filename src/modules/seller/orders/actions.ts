"use server";

import { sellerStore } from "@/dev/fixtures/seller/store";
import { getAuthorizedFixtureSeller } from "@/modules/seller/action-auth";
import { revalidatePath } from "next/cache";

export async function verifyPaymentAction(formData: FormData) {
  const sellerId = await getAuthorizedFixtureSeller();
  const orderId = formData.get("orderId") as string;
  const action = formData.get("action") as "confirm" | "reject";
  const rejectionReason = (formData.get("rejectionReason") as string) || undefined;

  if (!orderId || !action) {
    return { success: false, error: "Order ID and action are required." };
  }

  try {
    sellerStore.verifyPayment(sellerId, orderId, action, rejectionReason);
    revalidatePath("/[locale]/dev/seller/orders", "page");
    revalidatePath("/[locale]/dev/seller/dashboard", "page");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to verify payment.";
    return { success: false, error: msg };
  }
}
