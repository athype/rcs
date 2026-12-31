import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { commands } from "../src/commands/index.js";
import { loadConfig } from "../src/config.js";
import { createLogger } from "../src/logger.js";
import { commandPayloads, registerCommands } from "../src/register.js";

const envPath = resolve(import.meta.dirname, "..", ".env");
if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

const logger = createLogger("commands");

async function main(): Promise<void> {
  if (process.argv.includes("--dry-run")) {
    process.stdout.write(`${JSON.stringify(commandPayloads(commands), null, 2)}\n`);
    return;
  }

  const config = loadConfig();
  const guildId = config.devGuildId;
  const count = await registerCommands({
    token: config.token,
    clientId: config.clientId,
    guildId,
    commands,
  });
  logger.info(
    `Registered ${count} command(s) ${guildId === null ? "globally" : `in guild ${guildId}`}`,
  );
}

try {
  await main();
} catch (error: unknown) {
  logger.error("Failed to register commands", error);
  process.exitCode = 1;
}
