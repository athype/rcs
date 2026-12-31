<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs from `vite-plus/test`, for example `import { describe, expect, it } from 'vite-plus/test'`, not from `vitest`. A single `vite-plus` install provides them.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

# RCS Clans Project Guidelines

## Monorepo Structure

- `apps/api` — NestJS backend (Node.js / Coolify deployment) serving `/api/*`, provider-agnostic OAuth (`OAuthProvider` + `OAuthProviderRegistry`), HMAC-signed cookie sessions, and Discord server role-based admin access.
- `apps/bot` — discord.js 14 Discord bot (ESM TypeScript, Node 22+). Slash commands live in `apps/bot/src/commands/` and implement `BotCommand`; dispatch and error replies live in `interaction-handler.ts`; command registration is `vp -C apps/bot run commands:register` (dry-run payloads with `vpx apps/bot/scripts/register-commands.ts --dry-run`). Env vars are validated in `apps/bot/src/config.ts` (`DISCORD_BOT_TOKEN`, `DISCORD_BOT_CLIENT_ID`, optional `DISCORD_DEV_GUILD_ID` and `DISCORD_RCS_GUILD_ID`). Use `createLogger(scope)` instead of `console.log` (lint only allows `console.error`).
- `apps/web` — Vue 3, Vue Router, Pinia frontend for the public site (Home, Clan Directory, Wiki) and moderator Admin.
- `apps/web/DESIGN.md` — Source of truth for visual direction, color tokens, typography, layout, components, motion, and accessibility.
- `packages/utils` — Shared TypeScript utility library built with `vp pack`.

## Design System (`apps/web/DESIGN.md`)

- **Dark-only v1**: `<html lang="en" class="dark">` and `color-scheme: dark`. Do not add a light theme until specified.
- **Semantic tokens only in `.vue` files**: All colors, shadows, and overlays must reference CSS custom properties defined in `apps/web/src/assets/tokens.css` (built on `@radix-ui/colors` `red-dark`, `red-dark-alpha`, `green-dark`, `amber-dark`). Never hardcode raw hex or `rgba(...)` values in Vue components.
- **Contrast**: Primary buttons use `var(--text-on-brand)` (`#120b0b`) on `var(--brand)` (`--red-9`), never white text (fails WCAG AA for normal text). Body copy uses `--red-12`, links and secondary labels use `--red-11`.
- **Status indicators**: Always pair an icon with uppercase mono text on `--surface-2` with `--border-subtle` (never solid green/amber fills). Use `StatusPill.vue`.
- **Typography**: Loaded locally via Fontsource variable packages — Sora (`--font-display`), Inter (`--font-sans`), JetBrains Mono (`--font-mono`). No text below `12px`. Prose lines cap at `68ch`.
- **Brand naming**: Wordmark is `RCS CLANS`. Never use bare `RCS` alone in titles or metadata; use `RCS Clans` or `Reddit Clan System`.

## Code & Accessibility Conventions

- **Linting**: Root `vite.config.ts` enables `@cloudflare/oxlint-config/vite-plus` with `typeCheck: true`, `"no-console": ["error", { allow: ["error"] }]`, and `"vite-plus/prefer-vite-plus-imports": "error"`. Do not leave `console.log` calls in source code.
- **Navigation**: `SiteHeader.vue` uses a single `NAV_ITEMS` source of truth for desktop hero nav, sticky desktop nav, and mobile drawer. Decorative duplicate labels (e.g., hover text stack) must have `aria-hidden="true"`.
- **Accessibility**: Maintain `44px` minimum tap targets on mobile, visible `:focus-visible` `2px` `--focus-ring` outlines, skip links, focus trapping/restoration on dialogs/drawers (`Esc` closes and returns focus), focus move to main heading on client route changes, and `prefers-reduced-motion: reduce` support.
- **Layout**: Never use `100vw` on page-level headers or overlays (use `width: 100%` or `inset: 0`). Anchor targets inherit `scroll-margin-top: 88px`.

- **Database, Docker & Sync**: Full-stack deployment lives in root `docker-compose.yml` (`postgres`, `api`, `web`) with `apps/api/Dockerfile`, `apps/web/Dockerfile`, `apps/web/nginx.conf.template` (proxies `/api/` to `API_UPSTREAM`), and root `.env.example`. `apps/api` uses Prisma 6 (`apps/api/prisma/schema.prisma`) with `pnpm -C apps/api run prisma:generate`, `prisma:push`, and `prisma:seed` (seeds all 52 verified clans, 24 family clans, and 3 wiki pages). Live clan stats refresh via `clashofclans.js` + `@nestjs/schedule` (`CocSyncService`), and Reddit wiki markdown generation/push lives in `RedditWikiSyncService`. Note that duplicate clan tags exist in the live Reddit data (`#2YCLYPPL8`), so `tag` is indexed rather than `@unique` (`slug` is `@unique`).
- **Authentication & Authorization**: `apps/api` exposes provider-agnostic `/api/auth/*` endpoints (`providers`, `:provider/login`, `:provider/callback`, `me`, `logout`). Discord OAuth (`identify guilds.members.read`) is the v1 provider and grants `"admin"` when a user holds any role ID in `DISCORD_ADMIN_ROLE_IDS` within `DISCORD_RCS_GUILD_ID`. Add new providers by implementing `OAuthProvider` and registering them in `apps/api/src/auth/auth.module.ts`. Use explicit `@Inject(...)` on NestJS constructor parameters so Vitest runs cleanly without decorator metadata.
- **Validation**: Run `vp run ready` from the repo root to execute `vp check` (format, lint, type-check), `vp run -r test`, and `vp run -r build`.
