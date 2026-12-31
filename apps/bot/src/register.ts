import { REST, Routes } from "discord.js";
import type { RESTPostAPIChatInputApplicationCommandsJSONBody } from "discord.js";
import type { BotCommand } from "./commands/types.js";

export function commandPayloads(
  commands: ReadonlyArray<BotCommand>,
): Array<RESTPostAPIChatInputApplicationCommandsJSONBody> {
  return commands.map((command) => command.data.toJSON());
}

export function commandsRoute(clientId: string, guildId: string | null): `/${string}` {
  return guildId === null
    ? Routes.applicationCommands(clientId)
    : Routes.applicationGuildCommands(clientId, guildId);
}

export interface RegisterCommandsOptions {
  token: string;
  clientId: string;
  guildId?: string | null;
  commands: ReadonlyArray<BotCommand>;
}

export async function registerCommands(options: RegisterCommandsOptions): Promise<number> {
  const body = commandPayloads(options.commands);
  const rest = new REST({ version: "10" }).setToken(options.token);
  await rest.put(commandsRoute(options.clientId, options.guildId ?? null), { body });
  return body.length;
}
