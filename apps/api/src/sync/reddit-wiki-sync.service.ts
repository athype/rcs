import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from "@nestjs/common";
import type { Clan, ClanCategory, FamilyClan } from "@prisma/client";
import { parseSocialLinks } from "../clans/clans.types";
import { PrismaService } from "../prisma/prisma.service";
import { CocSyncService } from "./coc-sync.service";

const STATUS_ICON_URL = {
  open: "//b.thumbs.redditmedia.com/5NtNe0o2tC8EeFVUUvYH5QV8g37Iz9Do-JnEoaH5doE.png",
  contact: "//b.thumbs.redditmedia.com/No9eWM2yXr-_xB_7WzHMdUyt7tojJMTVWcWuV701JMY.png",
  closed: "//a.thumbs.redditmedia.com/MSKPYDbrkXUPv1mC2dqvHIYpWfyrtmBuUDAoGcRTXs8.png",
} as const;

const DIRECTORY_CATEGORIES: Array<{
  category: ClanCategory;
  heading: string;
  description: string;
}> = [
  {
    category: "COMPETITIVE_WAR",
    heading: "### Competitive War Clans",
    description:
      "Clans that take wars seriously, and require members to war with strategy and three-star intention. Will often push into higher leagues for CWL. RCS event participation rate is frequent, clan games are completed every month, and clan capitals are well developed. Typically will carry only higher town hall levels in wars.",
  },
  {
    category: "SOCIAL",
    heading: "### Social Clans",
    description:
      "Clans that may take war seriously or expect 100% participation from members and tend to participate heavily in RCS events or events with other clans. These clans complete clan games every season and participate in Supercell Clan War Leagues but may not be pushing for higher leagues. Social Clans have a wider variety of town halls in their clan and wars.",
  },
  {
    category: "CLAN_FOCUSED",
    heading: "### Clan Focused Clans",
    description:
      "Clans that focus on their own cultures and experience. War frequency may vary from clan to clan. Clan games are completed every season. Members of these clans may socialize with the rest of the RCS community, but event participation (and advertising of these events) may be limited. These clans may be for a variety of town hall levels.",
  },
  {
    category: "WAR_FARM",
    heading: "### War Farm Clans",
    description:
      "Clans that war for loot in coordinated syncs within closed alliances. Every war spin is 50v50. Inquire with each specific clan about opening up roster spots, participation in Clan War Leagues, clan games, and Clan Capital.",
  },
];

function escapeCell(value: string): string {
  return value
    .replaceAll("|", String.raw`\|`)
    .replaceAll(/\r?\n/g, " ")
    .trim();
}

function buildTagLink(tag: string): string {
  const bare = tag.replace(/^#+/, "");
  return `[#${bare}](https://link.clashofclans.com/en?action=OpenClanProfile&tag=${bare})`;
}

export function generateDirectoryTablesMarkdown(
  clans: Array<Clan>,
  familyClans: Array<FamilyClan>,
): string {
  const parts: Array<string> = [
    `- [](${STATUS_ICON_URL.open}) - Currently accepting new member applications`,
    `- [](${STATUS_ICON_URL.contact}) - Contact the clan with inquiries regarding new member applications`,
    `- [](${STATUS_ICON_URL.closed}) - Not actively accepting new member applications, contact directly with inquiries`,
  ];

  for (const section of DIRECTORY_CATEGORIES) {
    const group = clans.filter((clan) => clan.category === section.category);
    if (group.length === 0) {
      continue;
    }

    parts.push(
      "",
      section.heading,
      "",
      section.description,
      "",
      "Clan Name | Clan Tag | Leader | Members | Social Media | Notes | Family Clan",
      ":--- | :--- | :--- | :---: | :--- | :--- | :---:",
    );

    for (const clan of group) {
      const socials = parseSocialLinks(clan.socials)
        .map((item) => `[${escapeCell(item.label)}](${item.href})`)
        .join(", ");
      const familyCell = clan.hasFamily ? "[Yes](#official-family-clans)" : "";
      parts.push(
        [
          `[](${STATUS_ICON_URL[clan.status]}) ${escapeCell(clan.name)}`,
          buildTagLink(clan.tag),
          escapeCell(clan.leader),
          `${clan.members}/50`,
          socials,
          escapeCell(clan.notes),
          familyCell,
        ].join(" | "),
      );
    }
  }

  parts.push(
    "",
    "### Official Family Clans",
    "",
    "Official family clans are recognized by the RCS as connected to a verified clan, but are not verified themselves. They are run by a subset of the verified clan's leadership, may operate closely with the verified clan, and are generally a sister or feeder to the verified clan.",
    "",
    "Home Clan | Clan Name | Clan Tag | Members | Contact | Notes",
    ":--- | :--- | :--- | :---: | :--- | :---",
  );

  for (const family of familyClans) {
    parts.push(
      [
        escapeCell(family.homeClanName),
        escapeCell(family.name),
        buildTagLink(family.tag),
        `${family.members}/50`,
        escapeCell(family.contact),
        escapeCell(family.notes),
      ].join(" | "),
    );
  }

  return parts.join("\n");
}

export function generateOfficialWikiMarkdown(
  clans: Array<Clan>,
  familyClans: Array<FamilyClan>,
  baseMarkdown: string,
): string {
  const tables = generateDirectoryTablesMarkdown(clans, familyClans);
  if (baseMarkdown.includes("<!-- RCS_CLAN_TABLES -->")) {
    return baseMarkdown.replace("<!-- RCS_CLAN_TABLES -->", tables);
  }
  return `${baseMarkdown}\n\n${tables}`;
}

@Injectable()
export class RedditWikiSyncService {
  private readonly logger = new Logger(RedditWikiSyncService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CocSyncService) private readonly cocSync: CocSyncService,
  ) {}

  isConfigured(): boolean {
    return Boolean(
      process.env.REDDIT_CLIENT_ID &&
      process.env.REDDIT_CLIENT_SECRET &&
      process.env.REDDIT_USERNAME &&
      process.env.REDDIT_PASSWORD,
    );
  }

  async getStatus() {
    const [clans, familyClans, pages, recentRuns] = await Promise.all([
      this.prisma.clan.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] }),
      this.prisma.familyClan.findMany({ orderBy: [{ sortOrder: "asc" }] }),
      this.prisma.wikiPage.findMany({ orderBy: [{ sortOrder: "asc" }] }),
      this.prisma.syncRun.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
    ]);

    const rulesPage = pages.find((page) => page.slug === "rules");
    const pendingPages = pages.filter((page) => page.pendingSync);
    const previewMarkdown = generateOfficialWikiMarkdown(
      clans,
      familyClans,
      rulesPage?.markdown ?? "<!-- RCS_CLAN_TABLES -->",
    );

    const lastCocRun = recentRuns.find((run) => run.kind === "coc") ?? null;
    const lastRedditRun = recentRuns.find((run) => run.kind === "reddit") ?? null;

    return {
      coc: {
        configured: this.cocSync.isConfigured(),
        authMode: this.cocSync.getAuthMode(),
        cronEnabled: process.env.COC_SYNC_ENABLED !== "false",
        lastRun: lastCocRun
          ? {
              status: lastCocRun.status,
              summary: lastCocRun.summary,
              error: lastCocRun.error,
              itemsUpdated: lastCocRun.itemsUpdated,
              createdAt: lastCocRun.createdAt.toISOString(),
            }
          : null,
      },
      reddit: {
        configured: this.isConfigured(),
        subreddit: process.env.REDDIT_SUBREDDIT || "RedditClanSystem",
        pendingCount: pendingPages.length,
        pendingPages: pendingPages.map((page) => ({
          slug: page.slug,
          redditSlug: page.redditSlug,
          title: page.title,
        })),
        lastRun: lastRedditRun
          ? {
              status: lastRedditRun.status,
              summary: lastRedditRun.summary,
              error: lastRedditRun.error,
              revision: lastRedditRun.revision,
              createdAt: lastRedditRun.createdAt.toISOString(),
            }
          : null,
        previewMarkdown,
      },
      recentRuns: recentRuns.map((run) => ({
        id: run.id,
        kind: run.kind,
        status: run.status,
        summary: run.summary,
        error: run.error,
        itemsUpdated: run.itemsUpdated,
        revision: run.revision,
        createdAt: run.createdAt.toISOString(),
      })),
    };
  }

  async pushToReddit(reason: string) {
    if (!this.isConfigured()) {
      const error =
        "Reddit wiki sync credentials are not configured. Set REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USERNAME, and REDDIT_PASSWORD.";
      await this.prisma.syncRun.create({
        data: {
          kind: "reddit",
          status: "error",
          summary: "Reddit wiki push skipped — missing credentials",
          error,
          itemsUpdated: 0,
        },
      });
      throw new BadRequestException(error);
    }

    const subreddit = process.env.REDDIT_SUBREDDIT || "RedditClanSystem";
    const userAgent = process.env.REDDIT_USER_AGENT || "rcs-clans-app/1.0 (by /r/RedditClanSystem)";

    const [clans, familyClans, pages] = await Promise.all([
      this.prisma.clan.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] }),
      this.prisma.familyClan.findMany({ orderBy: [{ sortOrder: "asc" }] }),
      this.prisma.wikiPage.findMany({ orderBy: [{ sortOrder: "asc" }] }),
    ]);

    const targets = pages.filter((page) => page.pendingSync);
    if (targets.length === 0) {
      const rulesPage = pages.find((page) => page.slug === "rules");
      if (rulesPage) {
        targets.push(rulesPage);
      }
    }

    try {
      const token = await this.fetchRedditToken(userAgent);
      const revision = `sync-${Date.now()}`;
      const pushedAt = new Date();

      for (const page of targets) {
        const content =
          page.slug === "rules"
            ? generateOfficialWikiMarkdown(clans, familyClans, page.markdown)
            : page.markdown;

        const body = new URLSearchParams({
          page: page.redditSlug,
          content,
          reason: reason.trim() || "Updated via RCS Clans Admin",
        });

        const response = await fetch(`https://oauth.reddit.com/r/${subreddit}/api/wiki/edit`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "User-Agent": userAgent,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body,
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(
            `Reddit API rejected edit for "${page.redditSlug}" (HTTP ${response.status}): ${text}`,
          );
        }

        await this.prisma.wikiPage.update({
          where: { id: page.id },
          data: {
            pendingSync: false,
            lastSyncedAt: pushedAt,
            lastSyncRevision: revision,
          },
        });
      }

      const summary = `Pushed ${targets.length} page${targets.length === 1 ? "" : "s"} to r/${subreddit} wiki`;
      await this.prisma.syncRun.create({
        data: {
          kind: "reddit",
          status: "success",
          summary,
          itemsUpdated: targets.length,
          revision,
        },
      });

      return { ok: true as const, summary, revision, pagesPushed: targets.length };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error("Reddit wiki sync failed", error instanceof Error ? error.stack : message);
      await this.prisma.syncRun.create({
        data: {
          kind: "reddit",
          status: "error",
          summary: `Reddit wiki push to r/${subreddit} failed`,
          error: message,
          itemsUpdated: 0,
        },
      });
      throw new BadGatewayException(message);
    }
  }

  private async fetchRedditToken(userAgent: string): Promise<string> {
    const clientId = process.env.REDDIT_CLIENT_ID ?? "";
    const clientSecret = process.env.REDDIT_CLIENT_SECRET ?? "";
    const username = process.env.REDDIT_USERNAME ?? "";
    const password = process.env.REDDIT_PASSWORD ?? "";

    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const body = new URLSearchParams({
      grant_type: "password",
      username,
      password,
    });

    const response = await fetch("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "User-Agent": userAgent,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    if (!response.ok) {
      throw new Error(`Reddit OAuth token request failed (HTTP ${response.status})`);
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("access_token" in payload) ||
      typeof payload.access_token !== "string" ||
      payload.access_token.length === 0
    ) {
      throw new Error("Reddit OAuth response missing access_token");
    }

    return payload.access_token;
  }
}
