import { SlashCommandBuilder } from "discord.js";
import type { BotCommand } from "./types.js";

export const ping: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check that the bot is online and responsive"),
  async execute(interaction) {
    const latency = Math.max(0, Math.round(interaction.client.ws.ping));
    await interaction.reply(`Pong! Gateway latency: ${latency}ms`);
  },
};
