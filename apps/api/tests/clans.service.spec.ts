import { BadRequestException } from "@nestjs/common";
import { describe, expect, it, vi } from "vite-plus/test";
import { ClansService } from "../src/clans/clans.service";
import {
  normalizeClanTag,
  parseCreateClanBody,
  parseUpdateClanBody,
} from "../src/clans/clans.types";
import { PrismaService } from "../src/prisma/prisma.service";

describe("clans.types helpers", () => {
  it("normalizes clan tags to uppercase with leading #", () => {
    expect(normalizeClanTag(" 2cvlp0p0 ")).toBe("#2CVLP0P0");
    expect(normalizeClanTag("##abc123")).toBe("#ABC123");
    expect(() => normalizeClanTag("!")).toThrow(BadRequestException);
  });

  it("parses valid create and update clan bodies", () => {
    const created = parseCreateClanBody({
      name: "Reddit Argon",
      tag: "2cvlp0p0",
      category: "Competitive War",
      leader: "Lavi",
      members: 44,
      status: "contact",
      hasFamily: false,
      notes: "MLCW",
      socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/redditargon" }],
    });
    expect(created.tag).toBe("#2CVLP0P0");
    expect(created.category).toBe("COMPETITIVE_WAR");

    const updated = parseUpdateClanBody({ status: "open", members: 48 });
    expect(updated).toEqual({ status: "open", members: 48 });
    expect(() => parseUpdateClanBody({ members: 99 })).toThrow(BadRequestException);
  });
});

describe("ClansService", () => {
  it("creates a clan and marks rules wiki page pending sync", async () => {
    const now = new Date("2026-12-30T12:00:00.000Z");
    const prisma = new PrismaService();
    vi.spyOn(prisma.clan, "findUnique").mockResolvedValue(null);
    vi.spyOn(prisma.clan, "create").mockResolvedValue({
      id: "c1",
      slug: "reddit-test",
      name: "Reddit Test",
      tag: "#ABC123",
      category: "SOCIAL",
      leader: "Tester",
      members: 40,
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
      status: "open",
      hasFamily: false,
      notes: "",
      socials: [],
      sortOrder: 0,
      lastCocSyncAt: null,
      createdAt: now,
      updatedAt: now,
    });
    const markSpy = vi.spyOn(prisma.wikiPage, "updateMany").mockResolvedValue({ count: 1 });

    const service = new ClansService(prisma);
    const created = await service.createClan({
      name: "Reddit Test",
      tag: "#ABC123",
      category: "SOCIAL",
      leader: "Tester",
      members: 40,
      status: "open",
      hasFamily: false,
      notes: "",
      socials: [],
    });

    expect(created.slug).toBe("reddit-test");
    expect(created.category).toBe("Social");
    expect(markSpy).toHaveBeenCalledWith({
      where: { slug: "rules" },
      data: { pendingSync: true },
    });
  });
});
