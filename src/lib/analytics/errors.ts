/** The sign-up and login errors we tell apart; anything else is "other". */
export const AUTH_ERRORS = [
  "invalid_credentials",
  "user_already_exists",
  "email_not_confirmed",
  "weak_password",
  "email_address_invalid",
  "email_address_not_authorized",
  "over_email_send_rate_limit",
  "over_request_rate_limit",
  "other",
] as const;
export type AuthError = (typeof AUTH_ERRORS)[number];
