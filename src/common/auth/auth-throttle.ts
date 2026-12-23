/**
 * Stricter limit for sign-up, login, and other credential endpoints.
 * Read on each request so a test can tighten it without rebuilding the app.
 */
export const AUTH_THROTTLE = {
  default: {
    limit: () => Number(process.env.AUTH_THROTTLE_LIMIT) || 10,
    ttl: 60000,
  },
};
