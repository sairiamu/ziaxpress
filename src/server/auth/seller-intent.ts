import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AuthDiagnosticError, logAuthFailure } from "@/server/auth/diagnostics";

function sellerSetupFailure(step: string, error: unknown, message: string): never {
  const diagnostic = logAuthFailure(`seller.setup.${step}`, error, {
    serviceRoleKeyConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
  throw new AuthDiagnosticError(message, diagnostic.errorId);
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
    sellerSetupFailure("admin_client", error, "Unable to initialize seller profile setup.");
  }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data: profile, error: readError } = await supabase
      .from("seller_profiles")
      .select("status")
      .eq("user_id", userId)
      .maybeSingle();

    if (readError) {
      sellerSetupFailure("read_profile", readError, "Unable to read seller application status.");
    }

    if (!profile) {
      const { error } = await supabase
        .from("seller_profiles")
        .insert({ user_id: userId, status: "pending" });
      if (error?.code === "23505") continue;
      if (error) {
        sellerSetupFailure("insert_profile", error, "Unable to create seller application.");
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
        sellerSetupFailure("update_profile", error, "Unable to update seller application.");
      }
    }
    return;
  }

  sellerSetupFailure(
    "concurrent_insert",
    {
      code: "SELLER_PROFILE_CONFLICT",
      message: "Could not resolve concurrent seller profile creation.",
    },
    "Unable to create seller application."
  );
}
