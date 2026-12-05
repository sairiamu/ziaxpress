import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialAuthActionState } from "@/modules/auth/action-state";

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  resend: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  redirect: vi.fn(),
  getCurrentUser: vi.fn(),
  ensurePendingSellerProfile: vi.fn(),
  hasRecoverySession: vi.fn(),
  clearRecoverySession: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env/server", () => ({
  serverEnv: { NEXT_PUBLIC_APP_URL: "https://ziaxpress.test" },
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: {
      signUp: mocks.signUp,
      signInWithPassword: mocks.signInWithPassword,
      resend: mocks.resend,
      resetPasswordForEmail: mocks.resetPasswordForEmail,
      updateUser: mocks.updateUser,
      signOut: mocks.signOut,
    },
  })),
}));
vi.mock("@/i18n/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/server/auth/guards", () => ({ getCurrentUser: mocks.getCurrentUser }));
vi.mock("@/server/auth/seller-intent", () => ({
  ensurePendingSellerProfile: mocks.ensurePendingSellerProfile,
}));
vi.mock("@/server/auth/recovery-session", () => ({
  hasRecoverySession: mocks.hasRecoverySession,
  clearRecoverySession: mocks.clearRecoverySession,
}));

import {
  changePasswordAction,
  loginAction,
  logoutAction,
  registerAction,
  requestPasswordResetAction,
  retrySellerSetupAction,
  resendConfirmationAction,
  resetPasswordAction,
} from "./actions";

function registrationForm(intent: "customer" | "seller" = "customer") {
  const formData = new FormData();
  formData.set("fullName", " Amina Mwinyi ");
  formData.set("email", " AMINA@example.com ");
  formData.set("password", "password without composition rules");
  formData.set("locale", "en");
  formData.set("intent", intent);
  formData.set("terms", "accepted");
  return formData;
}

describe("auth server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signUp.mockResolvedValue({ error: null });
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: { id: "user-1", email_confirmed_at: "2026-12-04T00:00:00.000Z" } },
      error: null,
    });
    mocks.resend.mockResolvedValue({ error: null });
    mocks.resetPasswordForEmail.mockResolvedValue({ error: null });
    mocks.updateUser.mockResolvedValue({ error: null });
    mocks.signOut.mockResolvedValue({ error: null });
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.hasRecoverySession.mockResolvedValue(false);
    mocks.ensurePendingSellerProfile.mockResolvedValue(undefined);
    mocks.redirect.mockImplementation((destination: { href: string; locale: string }) => {
      throw new Error(`REDIRECT:${destination.locale}:${destination.href}`);
    });
  });

  it("sends seller intent only in the confirmation URL, never in user metadata", async () => {
    await expect(
      registerAction(initialAuthActionState, registrationForm("seller"))
    ).rejects.toThrow("REDIRECT:en:/verify-email?");

    const signUpArgs = mocks.signUp.mock.calls[0]?.[0];
    expect(signUpArgs.options.data).toEqual({ full_name: "Amina Mwinyi" });
    expect(signUpArgs.options.data).not.toHaveProperty("intent");
    const callbackUrl = new URL(signUpArgs.options.emailRedirectTo);
    expect(callbackUrl.pathname).toBe("/en/auth/confirm");
    expect(callbackUrl.searchParams.get("next")).toBe("/account/store/dashboard");
    expect(callbackUrl.searchParams.get("intent")).toBe("seller");
    expect(callbackUrl.search).toContain("?");
  });

  it("retries seller setup through the same verified-user provisioning function", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      id: "user-1",
      email_confirmed_at: "2026-12-04T00:00:00.000Z",
    });
    const formData = new FormData();
    formData.set("locale", "sw");

    await expect(retrySellerSetupAction(initialAuthActionState, formData)).rejects.toThrow(
      "REDIRECT:sw:/account/store"
    );
    expect(mocks.ensurePendingSellerProfile).toHaveBeenCalledWith(
      "user-1",
      "2026-12-04T00:00:00.000Z"
    );
  });

  it("does not retry seller setup for an unverified user or expose raw errors", async () => {
    const formData = new FormData();
    formData.set("locale", "en");
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1", email_confirmed_at: null });
    await expect(retrySellerSetupAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "error",
      message: "sellerSetupRetryFailed",
    });
    expect(mocks.ensurePendingSellerProfile).not.toHaveBeenCalled();

    mocks.getCurrentUser.mockResolvedValue({
      id: "user-1",
      email_confirmed_at: "2026-12-04T00:00:00.000Z",
    });
    mocks.ensurePendingSellerProfile.mockRejectedValue(new Error("private database diagnostic"));
    await expect(retrySellerSetupAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "error",
      message: "sellerSetupRetryFailed",
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
    });
  });

  it("gives existing sign-up addresses the same inbox outcome", async () => {
    mocks.signUp.mockResolvedValue({ error: { code: "user_already_exists" } });

    await expect(registerAction(initialAuthActionState, registrationForm())).rejects.toThrow(
      "REDIRECT:en:/verify-email?"
    );
    expect(mocks.signUp.mock.calls[0]?.[0].options.data).toEqual({ full_name: "Amina Mwinyi" });
  });

  it("uses the same generic login error for invalid credentials", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { code: "invalid_credentials" },
    });
    const formData = new FormData();
    formData.set("email", "amina@example.com");
    formData.set("password", "incorrect");
    formData.set("locale", "sw");

    await expect(loginAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "error",
      message: "loginInvalid",
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
    });
  });

  it("neutralizes a tampered login redirect and routes unverified credentials to email verification", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { code: "email_not_confirmed" },
    });
    const formData = new FormData();
    formData.set("email", "amina@example.com");
    formData.set("password", "password");
    formData.set("locale", "sw");
    formData.set("next", "//evil.com");

    await expect(loginAction(initialAuthActionState, formData)).rejects.toThrow(
      "REDIRECT:sw:/verify-email?"
    );
    const destination = mocks.redirect.mock.calls[0]?.[0] as { href: string };
    const params = new URLSearchParams(destination.href.split("?")[1]);
    expect(params.get("next")).toBe("/account");
  });

  it("resends signup verification without disclosing address state", async () => {
    const formData = new FormData();
    formData.set("email", "amina@example.com");
    formData.set("locale", "sw");
    formData.set("intent", "customer");
    formData.set("next", "/account");

    await expect(resendConfirmationAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "sent",
      message: "resendSent",
    });
    expect(mocks.resend).toHaveBeenCalledWith(
      expect.objectContaining({ type: "signup", email: "amina@example.com" })
    );
  });

  it("signs out only the current session and returns to the chosen locale home", async () => {
    const formData = new FormData();
    formData.set("locale", "en");

    await expect(logoutAction(formData)).rejects.toThrow("REDIRECT:en:/");
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("uses one response for both accepted and rejected reset-email requests", async () => {
    const formData = new FormData();
    formData.set("email", "amina@example.com");
    formData.set("locale", "sw");

    const accepted = await requestPasswordResetAction(initialAuthActionState, formData);
    mocks.resetPasswordForEmail.mockResolvedValueOnce({ error: new Error("address unknown") });
    const rejected = await requestPasswordResetAction(initialAuthActionState, formData);

    expect(accepted).toEqual({ status: "sent", message: "forgotPasswordSent" });
    expect(rejected).toMatchObject({
      status: "sent",
      message: "forgotPasswordSent",
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
    });
    const redirectTo = mocks.resetPasswordForEmail.mock.calls[0]?.[1].redirectTo as string;
    const callbackUrl = new URL(redirectTo);
    expect(callbackUrl.pathname).toBe("/sw/auth/confirm");
    expect(callbackUrl.searchParams.get("type")).toBeNull();
    expect(callbackUrl.searchParams.get("next")).toBe("/reset-password");
    expect(callbackUrl.searchParams.get("intent")).toBe("customer");
  });

  it("updates the password only after a verified recovery session", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1", email: "amina@example.com" });
    mocks.hasRecoverySession.mockResolvedValue(true);
    const formData = new FormData();
    formData.set("password", "new secure password");
    formData.set("confirmPassword", "new secure password");
    formData.set("locale", "en");

    await expect(resetPasswordAction(initialAuthActionState, formData)).rejects.toThrow(
      "REDIRECT:en:/account"
    );
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: "new secure password" });
    expect(mocks.clearRecoverySession).toHaveBeenCalledOnce();
  });

  it("does not update a password without a valid recovery session", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1", email: "amina@example.com" });
    const formData = new FormData();
    formData.set("password", "new secure password");
    formData.set("confirmPassword", "new secure password");
    formData.set("locale", "en");

    await expect(resetPasswordAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "error",
      message: "passwordResetInvalid",
    });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("does not change a password when current-password reauthentication fails", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1", email: "amina@example.com" });
    mocks.signInWithPassword.mockResolvedValue({ error: new Error("invalid credentials") });
    const formData = new FormData();
    formData.set("currentPassword", "wrong current password");
    formData.set("password", "new secure password");

    await expect(changePasswordAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "error",
      message: "passwordChangeFailed",
      errorId: expect.stringMatching(/^[a-f\d]{8}$/),
    });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("rechecks the current password before changing it", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1", email: "amina@example.com" });
    const formData = new FormData();
    formData.set("currentPassword", "correct current password");
    formData.set("password", "new secure password");

    await expect(changePasswordAction(initialAuthActionState, formData)).resolves.toEqual({
      status: "sent",
      message: "passwordChanged",
    });
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: "amina@example.com",
      password: "correct current password",
    });
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: "new secure password" });
  });
});
