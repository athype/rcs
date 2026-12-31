export class ConfigError extends Error {
  override name = "ConfigError";
}

export interface BotConfig {
  readonly token: string;
  readonly clientId: string;
  readonly rcsGuildId: string | null;
  readonly devGuildId: string | null;
}

type EnvSource = Record<string, string | undefined>;

const SNOWFLAKE_PATTERN = /^\d{17,20}$/;

function optional(source: EnvSource, name: string): string | null {
  const value = source[name]?.trim();
  return value ? value : null;
}

function snowflake<T extends string | null>(name: string, value: T): T {
  if (value !== null && !SNOWFLAKE_PATTERN.test(value)) {
    throw new ConfigError(`${name} must be a Discord snowflake (17-20 digits), got "${value}"`);
  }
  return value;
}

export function loadConfig(source: EnvSource = process.env): BotConfig {
  const token = source["DISCORD_BOT_TOKEN"]?.trim() ?? "";
  const clientId = source["DISCORD_BOT_CLIENT_ID"]?.trim() ?? "";
  const missing = [
    token ? null : "DISCORD_BOT_TOKEN",
    clientId ? null : "DISCORD_BOT_CLIENT_ID",
  ].filter((name): name is string => name !== null);
  if (missing.length > 0) {
    throw new ConfigError(`Missing required environment variable(s): ${missing.join(", ")}`);
  }

  return {
    token,
    clientId: snowflake("DISCORD_BOT_CLIENT_ID", clientId),
    rcsGuildId: snowflake("DISCORD_RCS_GUILD_ID", optional(source, "DISCORD_RCS_GUILD_ID")),
    devGuildId: snowflake("DISCORD_DEV_GUILD_ID", optional(source, "DISCORD_DEV_GUILD_ID")),
  };
}
