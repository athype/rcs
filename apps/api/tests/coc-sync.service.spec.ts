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
        warLeague: null,
        badgeUrl: null,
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
        warLeague: null,
        badgeUrl: null,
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
      warLeague: "Champion League III",
      badgeUrl: "https://example.com/badge.png",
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
          warLeague: { name: "Champion League III" },
          badge: { medium: "https://example.com/badge.png" },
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
    expect(familyUpdateSpy).toHaveBeenCalledTimes(1);
    expect(syncRunSpy).toHaveBeenCalledTimes(1);
  });
});
