import type { Clan, FamilyClan } from "@prisma/client";
import { describe, expect, it } from "vite-plus/test";
import {
  generateDirectoryTablesMarkdown,
  generateOfficialWikiMarkdown,
} from "../src/sync/reddit-wiki-sync.service";

describe("reddit-wiki-sync markdown generator", () => {
  it("generates canonical Reddit wiki markdown tables for verified and family clans", () => {
    const now = new Date("2026-12-30T00:00:00.000Z");
    const clans: Array<Clan> = [
      {
        id: "c1",
        slug: "reddit-zen",
        name: "Reddit Zen",
        tag: "#22J8ULLL",
        category: "COMPETITIVE_WAR",
        leader: "Knight",
        members: 45,
        clanLevel: 25,
        description: null,
        warLeague: "Champion League III",
        capitalLeague: null,
        badgeUrl: null,
        warWins: null,
        warLosses: null,
        warTies: null,
        warWinStreak: null,
        isWarLogPublic: null,
        warFrequency: null,
        requiredTownHallLevel: null,
        requiredTrophies: null,
        status: "open",
        hasFamily: true,
        notes: "Max TH16s only | Apply on Discord",
        socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/ClanZen" }],
        sortOrder: 0,
        lastCocSyncAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ];
    const familyClans: Array<FamilyClan> = [
      {
        id: "f1",
        slug: "zen-dynasty",
        homeClanId: "c1",
        homeClanName: "Reddit Zen",
        name: "Zen Dynasty",
        tag: "#2QLL9LOJO",
        members: 39,
        clanLevel: 20,
        warLeague: null,
        badgeUrl: null,
        contact: "Knight",
        discordUrl: null,
        notes: "Progressing TH16s",
        sortOrder: 0,
        lastCocSyncAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const tables = generateDirectoryTablesMarkdown(clans, familyClans);
    expect(tables).toContain("### Competitive War Clans");
    expect(tables).toContain(
      "[#22J8ULLL](https://link.clashofclans.com/en?action=OpenClanProfile&tag=22J8ULLL)",
    );
    expect(tables).toContain(String.raw`Max TH16s only \| Apply on Discord`);
    expect(tables).toContain("[Yes](#official-family-clans)");
    expect(tables).toContain("### Official Family Clans");
    expect(tables).toContain("Zen Dynasty");

    const combined = generateOfficialWikiMarkdown(
      clans,
      familyClans,
      "## Rules\n\n<!-- RCS_CLAN_TABLES -->\n\n## End",
    );
    expect(combined).toContain("## Rules");
    expect(combined).toContain("### Competitive War Clans");
    expect(combined).toContain("## End");
    expect(combined).not.toContain("<!-- RCS_CLAN_TABLES -->");
  });
});
