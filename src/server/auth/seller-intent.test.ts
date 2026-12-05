import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createAdminClient: vi.fn(),
  maybeSingle: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: mocks.createAdminClient,
}));

import { ensurePendingSellerProfile } from "./seller-intent";

function configureAdminClient() {
  const updateFilter = vi.fn().mockReturnThis();
  mocks.createAdminClient.mockReturnValue({
    from: vi.fn(() => ({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
      insert: mocks.insert,
      update: vi.fn((values: unknown) => {
        mocks.update(values);
        return { eq: updateFilter };
      }),
    })),
  });
}

describe("verified seller intent provisioning", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureAdminClient();
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.insert.mockResolvedValue({ error: null });
    mocks.update.mockResolvedValue({ error: null });
  });

  it("refuses to create a seller profile before email confirmation", async () => {
    await expect(ensurePendingSellerProfile("user-1", null)).rejects.toThrow(
      "Verified email is required"
    );
    expect(mocks.createAdminClient).not.toHaveBeenCalled();
  });

  it("creates a pending row for a confirmed seller applicant", async () => {
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    const table = mocks.createAdminClient.mock.results[0]?.value.from;
    expect(table).toHaveBeenCalledWith("seller_profiles");
    expect(mocks.insert).toHaveBeenCalledWith({ user_id: "user-1", status: "pending" });
  });

  it("promotes only a none status and leaves existing applications unchanged", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { status: "none" }, error: null });
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({ status: "pending", status_changed_at: expect.any(String) })
    );

    vi.clearAllMocks();
    configureAdminClient();
    mocks.maybeSingle.mockResolvedValue({ data: { status: "approved" }, error: null });
    await ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z");
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("re-reads after a concurrent insert and remains idempotent", async () => {
    mocks.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { status: "pending" }, error: null });
    mocks.insert.mockResolvedValue({ error: { code: "23505" } });

    await expect(
      ensurePendingSellerProfile("user-1", "2026-12-04T00:00:00.000Z")
    ).resolves.toBeUndefined();
    expect(mocks.insert).toHaveBeenCalledOnce();
  });

  it("logs only the database diagnostic and whether the service key is configured", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.maybeSingle.mockResolvedValue({
      data: null,
      error: { code: "42501", message: "permission denied for table seller_profiles" },
    });

    await expect(
      ensurePendingSellerProfile("private-user-id", "2026-12-04T00:00:00.000Z")
    ).rejects.toThrow("Unable to read seller application status.");

    expect(log).toHaveBeenCalledWith("Auth operation failed", {
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
      step: "seller.setup.read_profile",
      errorCode: "42501",
      errorMessage: "permission denied for table seller_profiles",
      serviceRoleKeyConfigured: expect.any(Boolean),
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("private-user-id");
    log.mockRestore();
  });
});
