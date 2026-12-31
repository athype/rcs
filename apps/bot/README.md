# @rcs/bot

Discord bot for the RCS community: discord.js 14, TypeScript, ESM.

## Layout

- `src/index.ts` entry point (loads `.env`, logs in, handles shutdown)
- `src/bot.ts` client factory and event wiring
- `src/commands/` one module per slash command, registered in `src/commands/index.ts`
- `src/interaction-handler.ts` command dispatch and error responses
- `src/register.ts` and `scripts/register-commands.ts` slash command registration
- `src/config.ts` environment parsing and validation
- `tests/` unit tests (no Discord connection needed)

## Running locally

1. `cp .env.example .env` and fill in the bot token, application id and dev guild id.
2. `vp install` from the repo root.
3. `vp -C apps/bot run commands:register` to push slash commands. With
   `DISCORD_DEV_GUILD_ID` set the commands are guild-scoped and update instantly;
   without it they are registered globally.
4. `vp -C apps/bot run dev` to run the bot.

Registration payloads can be inspected without a token:

```sh
vpx scripts/register-commands.ts --dry-run
```

## Conventions

- Every slash command implements `BotCommand` from `src/commands/types.ts` and is added to
  the `commands` array in `src/commands/index.ts`.
- Commands never handle their own errors: `handleInteraction` logs and replies with a
  generic ephemeral message.
- Use `createLogger(scope)` instead of `console.log` (lint only allows `console.error`).
- Keep tests free of network calls; mock Discord.js interaction objects like
  `tests/interaction-handler.spec.ts` does.
