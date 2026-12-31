import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createBotClient } from "./bot.js";
import { ConfigError, loadConfig } from "./config.js";
import { createLogger } from "./logger.js";

const envPath = resolve(import.meta.dirname, "..", ".env");
if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

const logger = createLogger("bot");

async function main(): Promise<void> {
  const config = loadConfig();
  const client = createBotClient(logger);

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    logger.info(`Received ${signal}, shutting down`);
    await client.destroy();
    process.exit(0);
  };
  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));

  await client.login(config.token);
}

try {
  await main();
} catch (error: unknown) {
  if (error instanceof ConfigError) {
    logger.error(error.message);
  } else {
    logger.error("Bot failed to start", error);
  }
  process.exitCode = 1;
}
