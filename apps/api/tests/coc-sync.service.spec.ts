import { describe, expect, it, vi } from "vite-plus/test";
import { PrismaService } from "../src/prisma/prisma.service";
import { CocSyncService } from "../src/sync/coc-sync.service";
import type { CocClientLike } from "../src/sync/coc-sync.service";

describe("CocSyncService", () => {
  it("updates clans and family clans from clashofclans.js and handles per-clan errors", async () => {
    const now = new Date("2026-12-30T12:00:00.000Z");
    const prisma = new PrismaService();
    vi.spyOn(prisma.clan, "findMany").mockResolvedValue([
      {
        id: "c1",
        slug: "reddit-zen",
        name: "Reddit Zen",
        tag: "#22J8ULLL",
        category: "COMPETITIVE_WAR",
        leader: "Knight",
        members: 45,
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
        hasFamily: true,
        notes: "",
        socials: [],
        sortOrder: 0,
        lastCocSyncAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "c2",
        slug: "bad-clan",
        name: "Bad Clan",
        tag: "#INVALID",
        category: "SOCIAL",
        leader: "Nobody",
        members: 10,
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
        status: "closed",
        hasFamily: false,
        notes: "",
        socials: [],
        sortOrder: 1,
        lastCocSyncAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    const clanUpdateSpy = vi.spyOn(prisma.clan, "update").mockResolvedValue({
      id: "c1",
      slug: "reddit-zen",
      name: "Reddit Zen",
      tag: "#22J8ULLL",
      category: "COMPETITIVE_WAR",
      leader: "Knight",
      members: 46,
      clanLevel: 25,
      description: "Competitive RCS war clan.",
      warLeague: "Champion League III",
      capitalLeague: "Titan League I",
      badgeUrl: "https://example.com/badge.png",
      warWins: 512,
      warLosses: 140,
      warTies: 12,
      warWinStreak: 7,
      isWarLogPublic: true,
      warFrequency: "always",
      requiredTownHallLevel: 16,
      requiredTrophies: 3200,
      status: "contact",
      hasFamily: true,
      notes: "",
      socials: [],
      sortOrder: 0,
      lastCocSyncAt: now,
      createdAt: now,
      updatedAt: now,
    });
    vi.spyOn(prisma.familyClan, "findMany").mockResolvedValue([
      {
        id: "f1",
        slug: "zen-dynasty",
        homeClanId: "c1",
        homeClanName: "Reddit Zen",
        name: "Zen Dynasty",
        tag: "#2QLL9LOJO",
        members: 39,
        clanLevel: null,
        warLeague: null,
        badgeUrl: null,
        contact: "Knight",
        discordUrl: null,
        notes: "",
        sortOrder: 0,
        lastCocSyncAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    const familyUpdateSpy = vi.spyOn(prisma.familyClan, "update").mockResolvedValue({
      id: "f1",
      slug: "zen-dynasty",
      homeClanId: "c1",
      homeClanName: "Reddit Zen",
      name: "Zen Dynasty",
      tag: "#2QLL9LOJO",
      members: 46,
      clanLevel: 25,
      warLeague: "Champion League III",
      badgeUrl: "https://example.com/badge.png",
      contact: "Knight",
      discordUrl: null,
      notes: "",
      sortOrder: 0,
      lastCocSyncAt: now,
      createdAt: now,
      updatedAt: now,
    });
    const syncRunSpy = vi.spyOn(prisma.syncRun, "create").mockResolvedValue({
      id: "r1",
      kind: "coc",
      status: "partial",
      summary: "Updated 2/3",
      error: null,
      itemsUpdated: 2,
      revision: null,
      createdAt: now,
    });

    const clientMock: CocClientLike = {
      getClan: vi.fn(async (tag: string) => {
        if (tag === "#INVALID") {
          throw new Error("notFound");
        }
        return {
          memberCount: 46,
          level: 25,
          description: "  Competitive RCS war clan.  ",
          warLeague: { name: "Champion League III" },
          capitalLeague: { name: "Titan League I" },
          badge: { medium: "https://example.com/badge.png" },
          warWins: 512,
          warLosses: 140,
          warTies: 12,
          warWinStreak: 7,
          isWarLogPublic: true,
          warFrequency: "always",
          requiredTownHallLevel: 16,
          requiredTrophies: 3200,
        };
      }),
    };

    const service = new CocSyncService(prisma);
    const result = await service.syncAllClans(clientMock);

    expect(result.status).toBe("partial");
    expect(result.itemsUpdated).toBe(2);
    expect(result.itemsTotal).toBe(3);
    expect(result.errors.length).toBe(1);
    expect(clanUpdateSpy).toHaveBeenCalledTimes(1);
    expect(clanUpdateSpy).toHaveBeenCalledWith({
      where: { id: "c1" },
      data: expect.objectContaining({
        members: 46,
        clanLevel: 25,
        description: "Competitive RCS war clan.",
        warLeague: "Champion League III",
        capitalLeague: "Titan League I",
        badgeUrl: "https://example.com/badge.png",
        warWins: 512,
        warLosses: 140,
        warTies: 12,
        warWinStreak: 7,
        isWarLogPublic: true,
        warFrequency: "always",
        requiredTownHallLevel: 16,
        requiredTrophies: 3200,
      }),
    });
    expect(familyUpdateSpy).toHaveBeenCalledTimes(1);
    expect(familyUpdateSpy).toHaveBeenCalledWith({
      where: { id: "f1" },
      data: expect.objectContaining({
        members: 46,
        clanLevel: 25,
        warLeague: "Champion League III",
        badgeUrl: "https://example.com/badge.png",
      }),
    });
    expect(syncRunSpy).toHaveBeenCalledTimes(1);
  });
});
