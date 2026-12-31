import { MessageFlags, SlashCommandBuilder } from "discord.js";
import type { ChatInputCommandInteraction, Interaction } from "discord.js";
import { describe, expect, it } from "vite-plus/test";
import type { BotCommand } from "../src/commands/types.js";
import { GENERIC_ERROR_MESSAGE, handleInteraction } from "../src/interaction-handler.js";
import type { Logger } from "../src/logger.js";

interface FakeInteractionOptions {
  commandName?: string;
  replied?: boolean;
  deferred?: boolean;
}

function fakeCommandInteraction(options: FakeInteractionOptions = {}) {
  const calls: Array<{ method: string; payload: unknown }> = [];
  const interaction = {
    isChatInputCommand: () => true,
    commandName: options.commandName ?? "ping",
    replied: options.replied ?? false,
    deferred: options.deferred ?? false,
    reply: async (payload: unknown) => {
      calls.push({ method: "reply", payload });
    },
    followUp: async (payload: unknown) => {
      calls.push({ method: "followUp", payload });
    },
  };
  // oxlint-disable-next-line quality/no-chained-type-assertions, typescript/no-unsafe-type-assertion -- discord.js interaction classes require a Client; tests only exercise the handler surface
  return { interaction: interaction as unknown as ChatInputCommandInteraction, calls };
}

function fakeLogger() {
  const entries: Array<string> = [];
  const logger: Logger = {
    info: (message) => entries.push(`info: ${message}`),
    warn: (message) => entries.push(`warn: ${message}`),
    error: (message) => entries.push(`error: ${message}`),
  };
  return { logger, entries };
}

function commandNamed(name: string, execute: BotCommand["execute"]): BotCommand {
  return {
    data: new SlashCommandBuilder().setName(name).setDescription("Test command"),
    execute,
  };
}

describe("handleInteraction", () => {
  it("dispatches chat input commands to the matching handler", async () => {
    const { interaction, calls } = fakeCommandInteraction({ commandName: "ping" });
    const { logger, entries } = fakeLogger();
    const commands = new Map([
      [
        "ping",
        commandNamed("ping", async (i) => {
          await i.reply("handled");
        }),
      ],
    ]);

    await handleInteraction(interaction, commands, logger);

    expect(calls).toEqual([{ method: "reply", payload: "handled" }]);
    expect(entries).toEqual([]);
  });

  it("ignores interactions that are not chat input commands", async () => {
    // oxlint-disable-next-line quality/no-chained-type-assertions, typescript/no-unsafe-type-assertion -- minimal fake for the non-command branch
    const interaction = { isChatInputCommand: () => false } as unknown as Interaction;
    const { logger, entries } = fakeLogger();

    await handleInteraction(interaction, new Map(), logger);

    expect(entries).toEqual([]);
  });

  it("warns about unknown commands without replying", async () => {
    const { interaction, calls } = fakeCommandInteraction({ commandName: "missing" });
    const { logger, entries } = fakeLogger();

    await handleInteraction(interaction, new Map(), logger);

    expect(calls).toEqual([]);
    expect(entries).toEqual(['warn: Received interaction for unknown command "/missing"']);
  });

  it("replies with an ephemeral error when a command throws", async () => {
    const { interaction, calls } = fakeCommandInteraction({ commandName: "boom" });
    const { logger, entries } = fakeLogger();
    const commands = new Map([
      [
        "boom",
        commandNamed("boom", async () => {
          throw new Error("exploded");
        }),
      ],
    ]);

    await handleInteraction(interaction, commands, logger);

    expect(entries).toEqual(['error: Command "/boom" failed']);
    expect(calls).toEqual([
      {
        method: "reply",
        payload: { content: GENERIC_ERROR_MESSAGE, flags: MessageFlags.Ephemeral },
      },
    ]);
  });

  it("follows up when the interaction was already acknowledged", async () => {
    const { interaction, calls } = fakeCommandInteraction({ commandName: "boom", replied: true });
    const { logger } = fakeLogger();
    const commands = new Map([
      [
        "boom",
        commandNamed("boom", async () => {
          throw new Error("exploded");
        }),
      ],
    ]);

    await handleInteraction(interaction, commands, logger);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.method).toBe("followUp");
  });
});
