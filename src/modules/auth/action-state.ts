import type {
  AuthErrorKey,
  ChangePasswordField,
  ForgotPasswordField,
  LoginField,
  RegistrationField,
  ResetPasswordField,
} from "./schemas";

export type AuthActionState = {
  status: "idle" | "error" | "sent";
  errorId?: string;
  message?:
    | "loginInvalid"
    | "registrationUnavailable"
    | "resendUnavailable"
    | "resendSent"
    | "sellerSetupRetryFailed"
    | "forgotPasswordSent"
    | "passwordResetInvalid"
    | "passwordResetFailed"
    | "passwordChangeFailed"
    | "passwordChanged";
  fieldErrors?: Partial<
    Record<
      | RegistrationField
      | LoginField
      | ForgotPasswordField
      | ResetPasswordField
      | ChangePasswordField
      | "terms",
      AuthErrorKey
    >
  >;
};

export const initialAuthActionState: AuthActionState = { status: "idle" };
