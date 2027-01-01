import { describe, expect, it } from "vite-plus/test";
import type { ClanSummary } from "@/stores/clans";
import { clansToCsv, clansToMarkdown, findDiscordLink } from "../clanExport";

const SAMPLE_CLANS: Array<ClanSummary> = [
  {
    id: "c1",
    slug: "reddit-zen",
    name: "Reddit Zen",
    tag: "#22J8ULLL",
    category: "Competitive War",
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
    notes: 'TH16+ "competitive" | Apply on Discord',
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/ClanZen" },
      { label: "Discord", href: "https://discord.gg/mQ3u9cps3G" },
    ],
    lastCocSyncAt: null,
  },
];

describe("clanExport", () => {
  it("finds Discord links from socials", () => {
    expect(findDiscordLink(SAMPLE_CLANS[0]!.socials)).toEqual({
      label: "Discord",
      href: "https://discord.gg/mQ3u9cps3G",
    });
    expect(findDiscordLink([{ label: "Subreddit", href: "https://reddit.com" }])).toBeNull();
  });

  it("exports valid RFC 4180 CSV", () => {
    const csv = clansToCsv(SAMPLE_CLANS);
    expect(csv).toContain(
      "Name,Tag,Category,Leader,Members,Level,War League,Status,Has Family,Discord,Notes",
    );
    expect(csv).toContain(
      "Reddit Zen,#22J8ULLL,Competitive War,Knight,45/50,25,Champion League III,open,Yes,https://discord.gg/mQ3u9cps3G",
    );
    expect(csv).toContain('"TH16+ ""competitive"" | Apply on Discord"');
  });

  it("exports escaped Markdown table", () => {
    const md = clansToMarkdown(SAMPLE_CLANS);
    expect(md).toContain("Clan | Tag | Category | Leader | Members | Status | Discord | Notes");
    expect(md).toContain("[Discord](https://discord.gg/mQ3u9cps3G)");
    expect(md).toContain(String.raw`TH16+ "competitive" \| Apply on Discord`);
  });
});
