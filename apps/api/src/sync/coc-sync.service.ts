import { Inject, Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { Client } from "clashofclans.js";
import { PrismaService } from "../prisma/prisma.service";

export interface CocSyncResult {
  status: "success" | "partial" | "error";
  itemsUpdated: number;
  itemsTotal: number;
  summary: string;
  errors: Array<string>;
}

export interface CocClientLike {
  getClan(tag: string): Promise<{
    memberCount: number;
    level: number;
    description?: string;
    warLeague: { name: string } | null;
    capitalLeague?: { name: string } | null;
    badge: { medium: string };
    warWins?: number;
    warLosses?: number | null;
    warTies?: number | null;
    warWinStreak?: number;
    isWarLogPublic?: boolean;
    warFrequency?: string;
    requiredTownHallLevel?: number | null;
    requiredTrophies?: number;
  }>;
}

function parseKeys(raw: string | undefined): Array<string> {
  if (!raw) {
    return [];
  }
  return raw
    .split(",")
    .map((key) => key.trim())
    .filter((key) => key.length > 0);
}

@Injectable()
export class CocSyncService {
  private readonly logger = new Logger(CocSyncService.name);
  private client: CocClientLike | null = null;

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  isConfigured(): boolean {
    const keys = parseKeys(process.env.COC_API_KEYS);
    const hasEmailLogin = Boolean(process.env.COC_EMAIL && process.env.COC_PASSWORD);
    return keys.length > 0 || hasEmailLogin;
  }

  getAuthMode(): "keys" | "email" | "unconfigured" {
    if (parseKeys(process.env.COC_API_KEYS).length > 0) {
      return "keys";
    }
    if (process.env.COC_EMAIL && process.env.COC_PASSWORD) {
      return "email";
    }
    return "unconfigured";
  }

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledSync(): Promise<void> {
    if (process.env.COC_SYNC_ENABLED === "false" || !this.isConfigured()) {
      return;
    }
    try {
      await this.syncAllClans();
    } catch (error) {
      this.logger.error(
        "Scheduled Clash of Clans sync failed",
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async syncAllClans(injectedClient?: CocClientLike): Promise<CocSyncResult> {
    const startedAt = new Date();
    const errors: Array<string> = [];
    let itemsUpdated = 0;

    let activeClient: CocClientLike;
    try {
      activeClient = injectedClient ?? (await this.getOrCreateClient());
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await this.recordSyncRun("error", "Clash of Clans client initialization failed", message, 0);
      return {
        status: "error",
        itemsUpdated: 0,
        itemsTotal: 0,
        summary: "Clash of Clans client initialization failed",
        errors: [message],
      };
    }

    const [clans, familyClans] = await Promise.all([
      this.prisma.clan.findMany({ select: { id: true, name: true, tag: true } }),
      this.prisma.familyClan.findMany({ select: { id: true, name: true, tag: true } }),
    ]);

    const itemsTotal = clans.length + familyClans.length;

    for (const clan of clans) {
      try {
        const live = await activeClient.getClan(clan.tag);
        const description =
          typeof live.description === "string" && live.description.trim().length > 0
            ? live.description.trim()
            : null;
        await this.prisma.clan.update({
          where: { id: clan.id },
          data: {
            members: live.memberCount,
            clanLevel: live.level,
            description,
            warLeague: live.warLeague?.name ?? null,
            capitalLeague: live.capitalLeague?.name ?? null,
            badgeUrl: live.badge.medium,
            warWins: typeof live.warWins === "number" ? live.warWins : null,
            warLosses: typeof live.warLosses === "number" ? live.warLosses : null,
            warTies: typeof live.warTies === "number" ? live.warTies : null,
            warWinStreak: typeof live.warWinStreak === "number" ? live.warWinStreak : null,
            isWarLogPublic: typeof live.isWarLogPublic === "boolean" ? live.isWarLogPublic : null,
            warFrequency:
              typeof live.warFrequency === "string" && live.warFrequency.length > 0
                ? live.warFrequency
                : null,
            requiredTownHallLevel:
              typeof live.requiredTownHallLevel === "number" ? live.requiredTownHallLevel : null,
            requiredTrophies:
              typeof live.requiredTrophies === "number" ? live.requiredTrophies : null,
            lastCocSyncAt: startedAt,
          },
        });
        itemsUpdated += 1;
      } catch (error) {
        const msg = `${clan.name} (${clan.tag}): ${error instanceof Error ? error.message : String(error)}`;
        errors.push(msg);
        this.logger.warn(`CoC sync failed for ${msg}`);
      }
    }

    for (const family of familyClans) {
      try {
        const live = await activeClient.getClan(family.tag);
        await this.prisma.familyClan.update({
          where: { id: family.id },
          data: {
            members: live.memberCount,
            clanLevel: live.level,
            warLeague: live.warLeague?.name ?? null,
            badgeUrl: live.badge.medium,
            lastCocSyncAt: startedAt,
          },
        });
        itemsUpdated += 1;
      } catch (error) {
        const msg = `${family.name} (${family.tag}): ${error instanceof Error ? error.message : String(error)}`;
        errors.push(msg);
        this.logger.warn(`CoC sync failed for ${msg}`);
      }
    }

    const status: CocSyncResult["status"] =
      errors.length === 0 ? "success" : itemsUpdated > 0 ? "partial" : "error";
    const summary = `Updated ${itemsUpdated}/${itemsTotal} clans via clashofclans.js${
      errors.length > 0 ? ` (${errors.length} errors)` : ""
    }`;

    await this.recordSyncRun(
      status,
      summary,
      errors.length > 0 ? errors.slice(0, 10).join("\n") : null,
      itemsUpdated,
    );

    return {
      status,
      itemsUpdated,
      itemsTotal,
      summary,
      errors,
    };
  }

  private async getOrCreateClient(): Promise<CocClientLike> {
    if (this.client) {
      return this.client;
    }

    const keys = parseKeys(process.env.COC_API_KEYS);
    if (keys.length > 0) {
      const client = new Client({ keys });
      this.client = client;
      return client;
    }

    const email = process.env.COC_EMAIL;
    const password = process.env.COC_PASSWORD;
    if (!email || !password) {
      throw new Error(
        "Clash of Clans API credentials are not configured. Set COC_API_KEYS or COC_EMAIL + COC_PASSWORD.",
      );
    }

    const client = new Client();
    await client.login({
      email,
      password,
      keyName: process.env.COC_KEY_NAME || "RCS Clans API",
    });
    this.client = client;
    return client;
  }

  private async recordSyncRun(
    status: string,
    summary: string,
    error: string | null,
    itemsUpdated: number,
  ): Promise<void> {
    await this.prisma.syncRun.create({
      data: {
        kind: "coc",
        status,
        summary,
        error,
        itemsUpdated,
      },
    });
  }
}
