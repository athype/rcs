import { describe, expect, it } from "vite-plus/test";
import { ConfigError, loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  it("throws when required variables are missing", () => {
    expect(() => loadConfig({})).toThrowError(ConfigError);
    expect(() => loadConfig({})).toThrowError(/DISCORD_BOT_TOKEN, DISCORD_BOT_CLIENT_ID/);
  });

  it("trims required values and leaves optional ids null", () => {
    const config = loadConfig({
      DISCORD_BOT_TOKEN: " token ",
      DISCORD_BOT_CLIENT_ID: "123456789012345678",
    });
    expect(config).toEqual({
      token: "token",
      clientId: "123456789012345678",
      rcsGuildId: null,
      devGuildId: null,
    });
  });

  it("accepts optional guild ids", () => {
    const config = loadConfig({
      DISCORD_BOT_TOKEN: "token",
      DISCORD_BOT_CLIENT_ID: "123456789012345678",
      DISCORD_RCS_GUILD_ID: "123456789012345679",
      DISCORD_DEV_GUILD_ID: "123456789012345680",
    });
    expect(config.rcsGuildId).toBe("123456789012345679");
    expect(config.devGuildId).toBe("123456789012345680");
  });

  it("rejects non-snowflake ids", () => {
    expect(() =>
      loadConfig({ DISCORD_BOT_TOKEN: "token", DISCORD_BOT_CLIENT_ID: "abc" }),
    ).toThrowError(/DISCORD_BOT_CLIENT_ID/);
    expect(() =>
      loadConfig({
        DISCORD_BOT_TOKEN: "token",
        DISCORD_BOT_CLIENT_ID: "123456789012345678",
        DISCORD_DEV_GUILD_ID: "not-a-snowflake",
      }),
    ).toThrowError(/DISCORD_DEV_GUILD_ID/);
  });
});
