import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createAdminClient: vi.fn(),
  upsert: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: mocks.createAdminClient,
}));

import { ensurePendingSellerProfile } from "./seller-intent";

function configureAdminClient() {
  mocks.eq.mockReturnThis();
  mocks.createAdminClient.mockReturnValue({
    from: vi.fn(() => ({
      upsert: mocks.upsert,
      update: vi.fn((values: unknown) => {
        mocks.update(values);
        return { eq: mocks.eq };
      }),
    })),
  });
}

describe("verified seller intent provisioning", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureAdminClient();
    mocks.upsert.mockResolvedValue({ error: null });
    mocks.eq.mockResolvedValue({ error: null });
  });

  it("refuses to create a seller profile before email confirmation", async () => {
    await expect(ensurePendingSellerProfile("user-1", null)).rejects.toThrow(
      "Verified email is required"
    );
    expect(mocks.createAdminClient).not.toHaveBeenCalled();
  });

  it("upserts a pending row for a confirmed seller applicant", async () => {
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    expect(mocks.createAdminClient.mock.results[0]?.value.from).toHaveBeenCalledWith(
      "seller_profiles"
    );
    expect(mocks.upsert).toHaveBeenCalledWith(
      { user_id: "user-1", status: "pending" },
      { onConflict: "user_id", ignoreDuplicates: true }
    );
  });

  it("is idempotent and never downgrades approved or suspended profiles", async () => {
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    expect(mocks.upsert).toHaveBeenCalledTimes(2);
    expect(mocks.update).toHaveBeenCalledTimes(2);
    expect(mocks.eq).toHaveBeenNthCalledWith(2, "status", "none");
  });

  it("logs the real database error with a matching reference and throws a generic error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const dbError = { code: "42501", message: "permission denied for table seller_profiles" };
    mocks.upsert.mockResolvedValue({ error: dbError });

    let caught: unknown;
    try {
      await ensurePendingSellerProfile("private-user-id", "2026-12-04T00:00:00.000Z");
    } catch (error) {
      caught = error;
    }

    expect(caught).toMatchObject({
      message: "We could not finish seller setup. Please try again.",
    });
    expect(log).toHaveBeenCalledOnce();
    const logged = log.mock.calls[0]?.[1] as Record<string, unknown>;
    expect(logged).toMatchObject({
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
      step: "seller.setup.upsert_profile",
      errorCode: "42501",
      errorMessage: dbError.message,
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("private-user-id");
    log.mockRestore();
  });
});
