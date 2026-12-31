import { MessageFlags } from "discord.js";
import type { Interaction, InteractionReplyOptions } from "discord.js";
import type { BotCommand } from "./commands/types.js";
import type { Logger } from "./logger.js";

export const GENERIC_ERROR_MESSAGE =
  "Something went wrong while running that command. Please try again later.";

export async function handleInteraction(
  interaction: Interaction,
  commands: ReadonlyMap<string, BotCommand>,
  logger: Logger,
): Promise<void> {
  if (!interaction.isChatInputCommand()) {
    return;
  }

  const command = commands.get(interaction.commandName);
  if (!command) {
    logger.warn(`Received interaction for unknown command "/${interaction.commandName}"`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    logger.error(`Command "/${interaction.commandName}" failed`, error);
    const payload: InteractionReplyOptions = {
      content: GENERIC_ERROR_MESSAGE,
      flags: MessageFlags.Ephemeral,
    };
    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload);
      } else {
        await interaction.reply(payload);
      }
    } catch (replyError) {
      logger.error("Failed to send command error response", replyError);
    }
  }
}
