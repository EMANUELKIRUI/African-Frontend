const requiredVariables = [
  "DATABASE_URL",
  "REDIS_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET"
];

const weakSecretPlaceholders = [
  "replace-with-a-long-random-access-secret",
  "replace-with-a-long-random-refresh-secret"
];

export function validateEnv(config: Record<string, unknown>) {
  const normalized: Record<string, unknown> = {
    ...config,
    NODE_ENV: config.NODE_ENV || "development",
    PORT: Number(config.PORT || 4000),
    API_PREFIX: config.API_PREFIX || "api/v1",
    DEFAULT_TENANT_SLUG: config.DEFAULT_TENANT_SLUG || "kenya",
    SWAGGER_ENABLED: config.SWAGGER_ENABLED || "true"
  };

  const missing = requiredVariables.filter((key) => !normalized[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  if (
    normalized.NODE_ENV === "production" &&
    weakSecretPlaceholders.some(
      (placeholder) =>
        normalized.JWT_ACCESS_SECRET === placeholder ||
        normalized.JWT_REFRESH_SECRET === placeholder
    )
  ) {
    throw new Error("Production JWT secrets must be replaced with strong random values.");
  }

  return normalized;
}
