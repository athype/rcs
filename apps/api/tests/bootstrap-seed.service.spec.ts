import type { WikiPage } from "@prisma/client";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { BootstrapSeedService } from "../src/prisma/bootstrap-seed.service";
import { PrismaService } from "../src/prisma/prisma.service";
import { SEED_CLANS, SEED_FAMILY_CLANS, SEED_WIKI_PAGES } from "../src/prisma/seed-data";

function buildWikiRecord(
  page: (typeof SEED_WIKI_PAGES)[number],
  overrides: Partial<WikiPage> = {},
): WikiPage {
  return {
    id: `wiki-${page.slug}`,
    slug: page.slug,
    redditSlug: page.redditSlug,
    title: page.title,
    eyebrow: page.eyebrow,
    markdown: page.markdown,
    revisedBy: page.revisedBy,
    lastRevisedAt: new Date(page.lastRevisedAt),
    pendingSync: false,
    lastSyncedAt: null,
    lastSyncRevision: null,
    sortOrder: 0,
    updatedAt: new Date("2026-12-30T12:00:00.000Z"),
    ...overrides,
  };
}

describe("BootstrapSeedService", () => {
  const originalAutoSeed = process.env.PRISMA_AUTO_SEED;

  afterEach(() => {
    if (originalAutoSeed === undefined) {
      delete process.env.PRISMA_AUTO_SEED;
    } else {
      process.env.PRISMA_AUTO_SEED = originalAutoSeed;
    }
    vi.restoreAllMocks();
  });

  it("does nothing on bootstrap when PRISMA_AUTO_SEED is not true", async () => {
    delete process.env.PRISMA_AUTO_SEED;
    const prisma = new PrismaService();
    const lockSpy = vi.spyOn(prisma, "$executeRaw").mockResolvedValue(1);
    const service = new BootstrapSeedService(prisma);

    await service.onApplicationBootstrap();

    expect(lockSpy).not.toHaveBeenCalled();
  });

  it("seeds all clans, family clans, and wiki pages when tables are empty", async () => {
    process.env.PRISMA_AUTO_SEED = "true";
    const now = new Date("2026-12-30T12:00:00.000Z");
    const prisma = new PrismaService();
    const lockSpy = vi.spyOn(prisma, "$executeRaw").mockResolvedValue(1);
    vi.spyOn(prisma.clan, "count").mockResolvedValue(0);
    vi.spyOn(prisma.familyClan, "count").mockResolvedValue(0);
    vi.spyOn(prisma.wikiPage, "count").mockResolvedValue(0);

    const clanCreateSpy = vi.spyOn(prisma.clan, "create").mockResolvedValue({
      id: "clan-1",
      slug: "reddit-argon",
      name: "Reddit Argon",
      tag: "#2CVLP0P0",
      category: "COMPETITIVE_WAR",
      leader: "Lavi",
      members: 44,
      clanLevel: null,
      description: null,
      warLeague: null,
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
      status: "contact",
      hasFamily: false,
      notes: "",
      socials: [],
      sortOrder: 0,
      lastCocSyncAt: null,
      createdAt: now,
      updatedAt: now,
    });

    const familyCreateSpy = vi.spyOn(prisma.familyClan, "create").mockResolvedValue({
      id: "family-1",
      slug: "senators-clan",
      homeClanId: "clan-1",
      homeClanName: "Centuriates",
      name: "Senators Clan",
      tag: "#RRJ0JUC",
      members: 45,
      clanLevel: null,
      warLeague: null,
      badgeUrl: null,
      contact: "Mr. Mac",
      discordUrl: null,
      notes: "",
      sortOrder: 0,
      lastCocSyncAt: null,
      createdAt: now,
      updatedAt: now,
    });

    const wikiCreateSpy = vi.spyOn(prisma.wikiPage, "create").mockResolvedValue({
      id: "wiki-1",
      slug: "rules",
      redditSlug: "official_reddit_clan_system",
      title: "Official Clan System & Rules",
      eyebrow: "r/RedditClanSystem Wiki",
      markdown: "",
      revisedBy: "clashingdofd",
      lastRevisedAt: now,
      pendingSync: false,
      lastSyncedAt: null,
      lastSyncRevision: null,
      sortOrder: 0,
      updatedAt: now,
    });

    const service = new BootstrapSeedService(prisma);
    await service.onApplicationBootstrap();

    expect(lockSpy).toHaveBeenCalledTimes(2);
    expect(clanCreateSpy).toHaveBeenCalledTimes(SEED_CLANS.length);
    expect(familyCreateSpy).toHaveBeenCalledTimes(SEED_FAMILY_CLANS.length);
    expect(wikiCreateSpy).toHaveBeenCalledTimes(SEED_WIKI_PAGES.length);
  });

  it("skips seeding when data is already present and only backfills missing Discord links", async () => {
    const prisma = new PrismaService();
    const lockSpy = vi.spyOn(prisma, "$executeRaw").mockResolvedValue(1);
    vi.spyOn(prisma.clan, "count").mockResolvedValue(52);
    vi.spyOn(prisma.wikiPage, "count").mockResolvedValue(3);
    vi.spyOn(prisma.clan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.familyClan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.wikiPage, "findMany").mockResolvedValue(
      SEED_WIKI_PAGES.map((page, index) => buildWikiRecord(page, { sortOrder: index })),
    );
    const clanCreateSpy = vi.spyOn(prisma.clan, "create");
    const familyCreateSpy = vi.spyOn(prisma.familyClan, "create");
    const wikiCreateSpy = vi.spyOn(prisma.wikiPage, "create");
    const wikiUpdateSpy = vi.spyOn(prisma.wikiPage, "update");

    const service = new BootstrapSeedService(prisma);
    const result = await service.seedIfEmpty();

    expect(result).toEqual({
      clansSeeded: 0,
      familyClansSeeded: 0,
      wikiPagesSeeded: 0,
      wikiPagesUpdated: 0,
      linksBackfilled: 0,
    });
    expect(lockSpy).toHaveBeenCalledTimes(2);
    expect(clanCreateSpy).not.toHaveBeenCalled();
    expect(familyCreateSpy).not.toHaveBeenCalled();
    expect(wikiCreateSpy).not.toHaveBeenCalled();
    expect(wikiUpdateSpy).not.toHaveBeenCalled();
  });

  it("upgrades untouched seeded wiki pages to the latest seed content", async () => {
    const prisma = new PrismaService();
    vi.spyOn(prisma, "$executeRaw").mockResolvedValue(1);
    vi.spyOn(prisma.clan, "count").mockResolvedValue(52);
    vi.spyOn(prisma.clan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.familyClan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.wikiPage, "count").mockResolvedValue(1);
    const seedPage = SEED_WIKI_PAGES[0]!;
    const stalePage = buildWikiRecord(seedPage, {
      title: "Old title",
      markdown: "old seeded markdown",
    });
    vi.spyOn(prisma.wikiPage, "findMany").mockResolvedValue([stalePage]);
    const updateSpy = vi
      .spyOn(prisma.wikiPage, "update")
      .mockResolvedValue(buildWikiRecord(seedPage));

    const service = new BootstrapSeedService(prisma);
    const result = await service.seedIfEmpty();

    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: stalePage.id },
      data: {
        title: seedPage.title,
        eyebrow: seedPage.eyebrow,
        markdown: seedPage.markdown,
      },
    });
    expect(result.wikiPagesUpdated).toBe(1);
    expect(result.wikiPagesSeeded).toBe(0);
  });

  it("preserves admin-edited or synced wiki pages during seed upgrade", async () => {
    const prisma = new PrismaService();
    vi.spyOn(prisma, "$executeRaw").mockResolvedValue(1);
    vi.spyOn(prisma.clan, "count").mockResolvedValue(52);
    vi.spyOn(prisma.clan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.familyClan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.wikiPage, "count").mockResolvedValue(2);
    const firstSeed = SEED_WIKI_PAGES[0]!;
    const secondSeed = SEED_WIKI_PAGES[1]!;
    vi.spyOn(prisma.wikiPage, "findMany").mockResolvedValue([
      buildWikiRecord(firstSeed, {
        markdown: "edited in admin",
        pendingSync: true,
        revisedBy: "moderator",
        lastRevisedAt: new Date("2026-12-30T10:00:00.000Z"),
      }),
      buildWikiRecord(secondSeed, {
        markdown: "synced page",
        lastSyncedAt: new Date("2026-12-30T11:00:00.000Z"),
      }),
    ]);
    const updateSpy = vi.spyOn(prisma.wikiPage, "update");

    const service = new BootstrapSeedService(prisma);
    const result = await service.seedIfEmpty();

    expect(updateSpy).not.toHaveBeenCalled();
    expect(result.wikiPagesUpdated).toBe(0);
  });
});
