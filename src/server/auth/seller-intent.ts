import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function logSellerSetupError(error: unknown): void {
  const details =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; message?: unknown })
      : undefined;

  // Keep production diagnostics useful without recording identities, credentials, or tokens.
  console.error("Seller profile setup failed", {
    errorCode: typeof details?.code === "string" ? details.code : "CONFIGURATION_ERROR",
    errorMessage: typeof details?.message === "string" ? details.message : "Unknown error",
    serviceRoleKeyConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
}

export async function ensurePendingSellerProfile(
  userId: string,
  emailConfirmedAt: string | null | undefined
): Promise<void> {
  if (!emailConfirmedAt) throw new Error("Verified email is required for seller enrollment.");

  let supabase: ReturnType<typeof createSupabaseAdminClient>;
  try {
    supabase = createSupabaseAdminClient();
  } catch (error) {
    logSellerSetupError(error);
    throw new Error("Unable to initialize seller profile setup.");
  }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data: profile, error: readError } = await supabase
      .from("seller_profiles")
      .select("status")
      .eq("user_id", userId)
      .maybeSingle();

    if (readError) {
      logSellerSetupError(readError);
      throw new Error("Unable to read seller application status.");
    }

    if (!profile) {
      const { error } = await supabase
        .from("seller_profiles")
        .insert({ user_id: userId, status: "pending" });
      if (error?.code === "23505") continue;
      if (error) {
        logSellerSetupError(error);
        throw new Error("Unable to create seller application.");
      }
      return;
    }

    if (profile.status === "none") {
      const { error } = await supabase
        .from("seller_profiles")
        .update({ status: "pending", status_changed_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("status", "none");
      if (error) {
        logSellerSetupError(error);
        throw new Error("Unable to update seller application.");
      }
    }
    return;
  }

  throw new Error("Unable to create seller application.");
}
