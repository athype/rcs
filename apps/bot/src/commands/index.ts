import { ping } from "./ping.js";
import type { BotCommand } from "./types.js";

export const commands: ReadonlyArray<BotCommand> = [ping];

export function buildCommandMap(
  list: ReadonlyArray<BotCommand> = commands,
): ReadonlyMap<string, BotCommand> {
  const map = new Map<string, BotCommand>();
  for (const command of list) {
    const { name } = command.data;
    if (map.has(name)) {
      throw new Error(`Duplicate command name: ${name}`);
    }
    map.set(name, command);
  }
  return map;
}
