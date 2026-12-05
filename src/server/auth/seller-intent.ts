import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AuthDiagnosticError, logAuthFailure } from "@/server/auth/diagnostics";

function sellerSetupFailure(step: string, error: unknown): never {
  const diagnostic = logAuthFailure(`seller.setup.${step}`, error);
  const message = "We could not finish seller setup. Please try again.";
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
    sellerSetupFailure("admin_client", error);
  }
  const { error: upsertError } = await supabase
    .from("seller_profiles")
    .upsert(
      { user_id: userId, status: "pending" },
      { onConflict: "user_id", ignoreDuplicates: true }
    );
  if (upsertError) sellerSetupFailure("upsert_profile", upsertError);

  // A legacy `none` row can be promoted, while approved, rejected, or suspended
  // rows remain untouched. The status predicate also protects concurrent changes.
  const { error: promoteError } = await supabase
    .from("seller_profiles")
    .update({ status: "pending", status_changed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("status", "none");
  if (promoteError) sellerSetupFailure("promote_none_profile", promoteError);
}
