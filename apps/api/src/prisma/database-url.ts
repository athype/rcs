export function buildDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const existing = env.DATABASE_URL?.trim();
  if (existing) {
    return existing;
  }

  const user = env.POSTGRES_USER?.trim() || "rcs";
  const password = env.POSTGRES_PASSWORD ?? "rcs";
  const host = env.POSTGRES_HOST?.trim() || "postgres";
  const port = env.POSTGRES_PORT?.trim() || "5432";
  const db = env.POSTGRES_DB?.trim() || "rcs";

  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(db)}?schema=public`;
}

export function ensureDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const url = buildDatabaseUrl(env);
  env.DATABASE_URL = url;
  return url;
}
