import type { AuthErrorKey, LoginField, RegistrationField } from "./schemas";

export type AuthActionState = {
  status: "idle" | "error" | "sent";
  message?:
    | "loginInvalid"
    | "registrationUnavailable"
    | "resendUnavailable"
    | "resendSent"
    | "sellerSetupRetryFailed";
  fieldErrors?: Partial<Record<RegistrationField | LoginField | "terms", AuthErrorKey>>;
};

export const initialAuthActionState: AuthActionState = { status: "idle" };
