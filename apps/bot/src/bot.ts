import { Client, Events, GatewayIntentBits } from "discord.js";
import { buildCommandMap } from "./commands/index.js";
import { handleInteraction } from "./interaction-handler.js";
import { createLogger } from "./logger.js";
import type { Logger } from "./logger.js";

export function createBotClient(logger: Logger = createLogger("bot")): Client {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  const commandMap = buildCommandMap();

  client.once(Events.ClientReady, (readyClient) => {
    logger.info(
      `Logged in as ${readyClient.user.tag} (${readyClient.user.id}), serving ${readyClient.guilds.cache.size} guild(s)`,
    );
  });

  client.on(Events.InteractionCreate, (interaction) => {
    void handleInteraction(interaction, commandMap, logger);
  });

  client.on(Events.Error, (error) => {
    logger.error("Discord client error", error);
  });

  return client;
}
