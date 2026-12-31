import type { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

/**
 * Contract for every slash command in the bot.
 *
 * Add a module under `src/commands/`, implement this interface, and register it
 * in `src/commands/index.ts`.
 */
export interface BotCommand {
  readonly data: SlashCommandBuilder;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}
