import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verifyOtp: vi.fn(),
  getUser: vi.fn(),
  redirect: vi.fn(),
  ensurePendingSellerProfile: vi.fn(),
  grantRecoverySession: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { verifyOtp: mocks.verifyOtp, getUser: mocks.getUser },
  })),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/env/server", () => ({
  serverEnv: { NEXT_PUBLIC_APP_URL: "https://ziaxpress.test" },
}));
vi.mock("@/server/auth/seller-intent", () => ({
  ensurePendingSellerProfile: mocks.ensurePendingSellerProfile,
}));
vi.mock("@/server/auth/recovery-session", () => ({
  grantRecoverySession: mocks.grantRecoverySession,
}));
vi.mock("@/i18n/navigation", () => ({ redirect: mocks.redirect }));

import { GET } from "./route";
import { AuthDiagnosticError } from "@/server/auth/diagnostics";

function request(query: string, locale: "sw" | "en" = "en") {
  return new Request(`https://ziaxpress.test/${locale}/auth/confirm?${query}`);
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
    mocks.grantRecoverySession.mockResolvedValue(undefined);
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
      GET(request("token_hash=hash-1&type=email&next=%2Faccount", "sw"), routeContext)
    ).rejects.toThrow("REDIRECT:sw:/account");

    expect(mocks.ensurePendingSellerProfile).not.toHaveBeenCalled();
  });

  it("passes the seller setup diagnostic reference to the localized verification page", async () => {
    mocks.ensurePendingSellerProfile.mockRejectedValue(
      new AuthDiagnosticError("Unable to create seller application.", "a1b2c3d4")
    );
    const routeContext = { params: Promise.resolve({ locale: "sw" }) };

    await expect(
      GET(
        request("token_hash=hash-1&type=email&intent=seller&next=%2Faccount%2Fstore", "sw"),
        routeContext
      )
    ).rejects.toThrow("REDIRECT:sw:/verify-email?");

    const href = mocks.redirect.mock.calls[0]?.[0].href;
    const query = new URLSearchParams(href?.split("?")[1]);
    expect(query.get("error")).toBe("seller_setup_failed");
    expect(query.get("errorId")).toBe("a1b2c3d4");
  });

  it("rejects invalid confirmation types and protects the redirect destination", async () => {
    const routeContext = { params: Promise.resolve({ locale: "en" }) };
    await expect(
      GET(request("token_hash=hash-1&type=recovery&next=%2F%2Fevil.test"), routeContext)
    ).rejects.toThrow("REDIRECT:en:/reset-password?error=invalid_or_expired");

    expect(mocks.verifyOtp).not.toHaveBeenCalled();
    expect(mocks.grantRecoverySession).not.toHaveBeenCalled();
  });

  it("verifies recovery OTPs, grants a short recovery session, and routes to reset password", async () => {
    const routeContext = { params: Promise.resolve({ locale: "en" }) };
    await expect(
      GET(
        request("token_hash=recovery-hash&type=recovery&intent=customer&next=%2Freset-password"),
        routeContext
      )
    ).rejects.toThrow("REDIRECT:en:/reset-password");

    expect(mocks.verifyOtp).toHaveBeenCalledWith({ token_hash: "recovery-hash", type: "recovery" });
    expect(mocks.getUser).toHaveBeenCalledOnce();
    expect(mocks.grantRecoverySession).toHaveBeenCalledWith("user-1", "en");
  });

  it("sends invalid or expired token hashes back to the verification screen", async () => {
    mocks.verifyOtp.mockResolvedValue({ error: new Error("invalid token") });
    const routeContext = { params: Promise.resolve({ locale: "sw" }) };

    await expect(
      GET(
        request("token_hash=expired&type=email&intent=seller&next=%2Faccount%2Fstore", "sw"),
        routeContext
      )
    ).rejects.toThrow("REDIRECT:sw:/verify-email?");
    expect(mocks.ensurePendingSellerProfile).not.toHaveBeenCalled();
  });
});
