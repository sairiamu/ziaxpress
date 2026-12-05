import "server-only";
import { getLocale } from "next-intl/server";
import { requireFixtureSeller } from "@/lib/auth";
import { requireSeller } from "@/server/auth/guards";

export async function getAuthorizedFixtureSeller(): Promise<string> {
  const requestLocale = await getLocale();
  if (requestLocale !== "sw" && requestLocale !== "en") {
    throw new Error("Unsupported request locale");
  }

  await requireSeller(requestLocale);
  return requireFixtureSeller();
}
