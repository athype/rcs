import type { WikiPage, WikiRevision } from "@prisma/client";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { PrismaService } from "../src/prisma/prisma.service";
import { WikiService } from "../src/wiki/wiki.service";

const now = new Date("2026-12-31T12:00:00.000Z");

function buildPage(overrides: Partial<WikiPage> = {}): WikiPage {
  return {
    id: "wiki-1",
    slug: "rules",
    redditSlug: "official_reddit_clan_system",
    title: "Official Clan System & Rules",
    eyebrow: "r/RedditClanSystem Wiki",
    markdown: "## Old heading\n\nOld content",
    revisedBy: "clashingdofd",
    lastRevisedAt: new Date("2026-11-08T22:13:40.000Z"),
    pendingSync: false,
    lastSyncedAt: null,
    lastSyncRevision: null,
    sortOrder: 0,
    updatedAt: now,
    ...overrides,
  };
}

function buildRevision(overrides: Partial<WikiRevision> = {}): WikiRevision {
  return {
    id: "rev-1",
    wikiPageId: "wiki-1",
    title: "Official Clan System & Rules",
    eyebrow: "r/RedditClanSystem Wiki",
    markdown: "## Old heading\n\nOld content",
    revisedBy: "clashingdofd",
    lastRevisedAt: new Date("2026-11-08T22:13:40.000Z"),
    createdAt: now,
    ...overrides,
  };
}

describe("WikiService revisions", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("captures a baseline snapshot and the new version on first edit", async () => {
    const prisma = new PrismaService();
    const existing = buildPage();
    const updated = buildPage({
      markdown: "## New heading\n\nNew content",
      revisedBy: "moderator",
      lastRevisedAt: new Date("2026-12-31T13:00:00.000Z"),
      pendingSync: true,
    });
    vi.spyOn(prisma.wikiPage, "findUnique").mockResolvedValue(existing);
    vi.spyOn(prisma.wikiRevision, "findFirst").mockResolvedValue(null);
    const revisionCreate = vi
      .spyOn(prisma.wikiRevision, "create")
      .mockResolvedValue(buildRevision());
    const pageUpdate = vi.spyOn(prisma.wikiPage, "update").mockResolvedValue(updated);

    const service = new WikiService(prisma);
    const result = await service.updatePage("rules", { markdown: updated.markdown }, "moderator");

    expect(revisionCreate).toHaveBeenCalledWith({
      data: {
        wikiPageId: existing.id,
        title: existing.title,
        eyebrow: existing.eyebrow,
        markdown: existing.markdown,
        revisedBy: existing.revisedBy,
        lastRevisedAt: existing.lastRevisedAt,
      },
    });
    expect(pageUpdate).toHaveBeenCalledWith({
      where: { slug: "rules" },
      data: expect.objectContaining({
        markdown: updated.markdown,
        revisedBy: "moderator",
        pendingSync: true,
        revisions: {
          create: expect.objectContaining({
            title: updated.title,
            eyebrow: updated.eyebrow,
            markdown: updated.markdown,
            revisedBy: "moderator",
          }),
        },
      }),
    });
    expect(result.markdown).toBe(updated.markdown);
    expect(result.pendingSync).toBe(true);
  });

  it("does not create a duplicate baseline when revisions already exist", async () => {
    const prisma = new PrismaService();
    const existing = buildPage();
    const updated = buildPage({ markdown: "Updated", revisedBy: "moderator", pendingSync: true });
    vi.spyOn(prisma.wikiPage, "findUnique").mockResolvedValue(existing);
    vi.spyOn(prisma.wikiRevision, "findFirst").mockResolvedValue(
      buildRevision({ id: "rev-existing" }),
    );
    const revisionCreate = vi.spyOn(prisma.wikiRevision, "create");
    vi.spyOn(prisma.wikiPage, "update").mockResolvedValue(updated);

    const service = new WikiService(prisma);
    await service.updatePage("rules", { markdown: "Updated" }, "moderator");

    expect(revisionCreate).not.toHaveBeenCalled();
  });

  it("lists revision summaries for a wiki page", async () => {
    const prisma = new PrismaService();
    const newest = buildRevision({
      id: "rev-2",
      markdown: "unused",
      revisedBy: "moderator",
      lastRevisedAt: new Date("2026-12-31T13:00:00.000Z"),
    });
    const oldest = buildRevision();
    vi.spyOn(prisma.wikiPage, "findUnique").mockResolvedValue(buildPage());
    vi.spyOn(prisma.wikiRevision, "findMany").mockResolvedValue([newest, oldest]);

    const service = new WikiService(prisma);
    const result = await service.listRevisions("rules");

    expect(result.revisions).toHaveLength(2);
    expect(result.revisions[0]?.id).toBe("rev-2");
    expect(result.revisions[0]?.revisedBy).toBe("moderator");
    expect(result.revisions[0]?.lastRevisedAt).toBe("2026-12-31T13:00:00.000Z");
    expect(result.revisions[1]?.id).toBe("rev-1");
  });

  it("returns a full revision snapshot", async () => {
    const prisma = new PrismaService();
    const revision = buildRevision({ id: "rev-2", markdown: "## Snapshot" });
    vi.spyOn(prisma.wikiRevision, "findFirst").mockResolvedValue(revision);

    const service = new WikiService(prisma);
    const result = await service.getRevision("rules", "rev-2");

    expect(result.id).toBe("rev-2");
    expect(result.markdown).toBe("## Snapshot");
  });

  it("restores a revision and records a new revision entry", async () => {
    const prisma = new PrismaService();
    const existing = buildPage();
    const revision = buildRevision({
      id: "rev-old",
      title: "Old title",
      eyebrow: "Old eyebrow",
      markdown: "Old body",
    });
    const restored = buildPage({
      title: revision.title,
      eyebrow: revision.eyebrow,
      markdown: revision.markdown,
      revisedBy: "moderator",
      pendingSync: true,
    });
    vi.spyOn(prisma.wikiPage, "findUnique").mockResolvedValue(existing);
    vi.spyOn(prisma.wikiRevision, "findFirst").mockResolvedValue(revision);
    const pageUpdate = vi.spyOn(prisma.wikiPage, "update").mockResolvedValue(restored);

    const service = new WikiService(prisma);
    const result = await service.restoreRevision("rules", "rev-old", "moderator");

    expect(pageUpdate).toHaveBeenCalledWith({
      where: { slug: "rules" },
      data: expect.objectContaining({
        title: "Old title",
        eyebrow: "Old eyebrow",
        markdown: "Old body",
        revisedBy: "moderator",
        pendingSync: true,
        revisions: {
          create: expect.objectContaining({
            title: "Old title",
            eyebrow: "Old eyebrow",
            markdown: "Old body",
            revisedBy: "moderator",
          }),
        },
      }),
    });
    expect(result.markdown).toBe("Old body");
    expect(result.pendingSync).toBe(true);
  });

  it("rejects restoring a revision that does not belong to the page", async () => {
    const prisma = new PrismaService();
    vi.spyOn(prisma.wikiPage, "findUnique").mockResolvedValue(buildPage());
    vi.spyOn(prisma.wikiRevision, "findFirst").mockResolvedValue(null);

    const service = new WikiService(prisma);

    await expect(service.restoreRevision("rules", "missing", "moderator")).rejects.toThrow(
      "Wiki revision not found: missing",
    );
  });
});
