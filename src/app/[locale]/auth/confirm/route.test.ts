import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verifyOtp: vi.fn(),
  getUser: vi.fn(),
  redirect: vi.fn(),
  ensurePendingSellerProfile: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { verifyOtp: mocks.verifyOtp, getUser: mocks.getUser },
  })),
}));
vi.mock("@/server/auth/seller-intent", () => ({
  ensurePendingSellerProfile: mocks.ensurePendingSellerProfile,
}));
vi.mock("@/i18n/navigation", () => ({ redirect: mocks.redirect }));

import { GET } from "./route";

function request(query: string) {
  return new Request(`https://ziaxpress.test/en/auth/confirm?${query}`);
}

describe("email confirmation route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifyOtp.mockResolvedValue({ error: null });
    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: "user-1",
          email: "amina@example.com",
          email_confirmed_at: "2026-12-04T00:00:00.000Z",
        },
      },
      error: null,
    });
    mocks.ensurePendingSellerProfile.mockResolvedValue(undefined);
    mocks.redirect.mockImplementation((destination: { href: string; locale: string }) => {
      throw new Error(`REDIRECT:${destination.locale}:${destination.href}`);
    });
  });

  it("confirms a seller, verifies the user on the server, and provisions pending status", async () => {
    const routeContext = { params: Promise.resolve({ locale: "en" }) };
    await expect(
      GET(
        request("token_hash=hash-1&type=email&intent=seller&next=%2Faccount%2Fstore%2Fdashboard"),
        routeContext
      )
    ).rejects.toThrow("REDIRECT:en:/account/store/dashboard");

    expect(mocks.verifyOtp).toHaveBeenCalledWith({ token_hash: "hash-1", type: "email" });
    expect(mocks.getUser).toHaveBeenCalledOnce();
    expect(mocks.ensurePendingSellerProfile).toHaveBeenCalledWith(
      "user-1",
      "2026-12-04T00:00:00.000Z"
    );
  });

  it("does not provision a seller profile for customer registrations", async () => {
    const routeContext = { params: Promise.resolve({ locale: "sw" }) };
    await expect(
      GET(request("token_hash=hash-1&type=signup&next=%2Faccount"), routeContext)
    ).rejects.toThrow("REDIRECT:sw:/account");

    expect(mocks.ensurePendingSellerProfile).not.toHaveBeenCalled();
  });

  it("rejects invalid confirmation types and protects the redirect destination", async () => {
    const routeContext = { params: Promise.resolve({ locale: "en" }) };
    await expect(
      GET(request("token_hash=hash-1&type=recovery&next=%2F%2Fevil.test"), routeContext)
    ).rejects.toThrow("REDIRECT:en:/verify-email?");

    expect(mocks.verifyOtp).not.toHaveBeenCalled();
    const destination = mocks.redirect.mock.calls[0]?.[0] as { href: string };
    expect(new URL(destination.href, "https://ziaxpress.test").searchParams.get("next")).toBe(
      "/account"
    );
  });

  it("sends invalid or expired token hashes back to the verification screen", async () => {
    mocks.verifyOtp.mockResolvedValue({ error: new Error("invalid token") });
    const routeContext = { params: Promise.resolve({ locale: "sw" }) };

    await expect(
      GET(
        request("token_hash=expired&type=email&intent=seller&next=%2Faccount%2Fstore"),
        routeContext
      )
    ).rejects.toThrow("REDIRECT:sw:/verify-email?");
    expect(mocks.ensurePendingSellerProfile).not.toHaveBeenCalled();
  });
});
