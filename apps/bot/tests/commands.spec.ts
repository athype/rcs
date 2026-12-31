import { SlashCommandBuilder } from "discord.js";
import { describe, expect, it } from "vite-plus/test";
import { buildCommandMap, commands } from "../src/commands/index.js";
import type { BotCommand } from "../src/commands/types.js";

const NAME_PATTERN = /^[a-z0-9_-]{1,32}$/;

function duplicateCommand(): BotCommand {
  return {
    data: new SlashCommandBuilder().setName("dup").setDescription("Duplicate"),
    execute: async () => {},
  };
}

describe("commands registry", () => {
  it("exposes slash commands with valid names and descriptions", () => {
    expect(commands.length).toBeGreaterThan(0);
    for (const command of commands) {
      expect(command.data.name).toMatch(NAME_PATTERN);
      expect(command.data.description.length).toBeGreaterThan(0);
      expect(command.data.description.length).toBeLessThanOrEqual(100);
    }
  });

  it("contains the ping command", () => {
    expect(commands.map((command) => command.data.name)).toContain("ping");
  });

  it("builds a map keyed by command name", () => {
    const map = buildCommandMap();
    expect(map.get("ping")).toBe(commands.find((command) => command.data.name === "ping"));
  });

  it("throws on duplicate command names", () => {
    expect(() => buildCommandMap([duplicateCommand(), duplicateCommand()])).toThrowError(
      /Duplicate command name: dup/,
    );
  });
});
