import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function ensurePendingSellerProfile(
  userId: string,
  emailConfirmedAt: string | null | undefined
): Promise<void> {
  if (!emailConfirmedAt) throw new Error("Verified email is required for seller enrollment.");

  const supabase = createSupabaseAdminClient();
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data: profile, error: readError } = await supabase
      .from("seller_profiles")
      .select("status")
      .eq("user_id", userId)
      .maybeSingle();

    if (readError) throw new Error("Unable to read seller application status.");

    if (!profile) {
      const { error } = await supabase
        .from("seller_profiles")
        .insert({ user_id: userId, status: "pending" });
      if (error?.code === "23505") continue;
      if (error) throw new Error("Unable to create seller application.");
      return;
    }

    if (profile.status === "none") {
      const { error } = await supabase
        .from("seller_profiles")
        .update({ status: "pending", status_changed_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("status", "none");
      if (error) throw new Error("Unable to update seller application.");
    }
    return;
  }

  throw new Error("Unable to create seller application.");
}
