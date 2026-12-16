const REQUIRED_FOR_EMAIL = {
  PUBLIC_BASE_URL: 'verification emails are refused',
  PASSWORD_RESET_URL: 'password reset emails are not sent',
};

/**
 * Emails fail one request at a time while these are unset, so report them once
 * at startup
 */
export function missingEmailSettings(
  env: Record<string, string | undefined>,
): string[] {
  return Object.entries(REQUIRED_FOR_EMAIL)
    .filter(([name]) => !env[name])
    .map(([name, effect]) => `${name} is not set; ${effect}`);
}
