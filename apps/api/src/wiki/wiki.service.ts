import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { WikiPage, WikiRevision } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

export interface WikiPageDto {
  id: string;
  slug: string;
  redditSlug: string;
  title: string;
  eyebrow: string;
  markdown: string;
  revisedBy: string;
  lastRevisedAt: string;
  pendingSync: boolean;
  lastSyncedAt: string | null;
  lastSyncRevision: string | null;
  updatedAt: string;
}

export interface UpdateWikiPageInput {
  title?: string;
  eyebrow?: string;
  markdown?: string;
}

export interface WikiRevisionSummaryDto {
  id: string;
  title: string;
  eyebrow: string;
  revisedBy: string;
  lastRevisedAt: string;
  createdAt: string;
}

export interface WikiRevisionDto extends WikiRevisionSummaryDto {
  markdown: string;
}

type WikiRevisionSummaryRow = Pick<
  WikiRevision,
  "id" | "title" | "eyebrow" | "revisedBy" | "lastRevisedAt" | "createdAt"
>;

function toWikiPageDto(page: WikiPage): WikiPageDto {
  return {
    id: page.id,
    slug: page.slug,
    redditSlug: page.redditSlug,
    title: page.title,
    eyebrow: page.eyebrow,
    markdown: page.markdown,
    revisedBy: page.revisedBy,
    lastRevisedAt: page.lastRevisedAt.toISOString(),
    pendingSync: page.pendingSync,
    lastSyncedAt: page.lastSyncedAt ? page.lastSyncedAt.toISOString() : null,
    lastSyncRevision: page.lastSyncRevision,
    updatedAt: page.updatedAt.toISOString(),
  };
}

function toWikiRevisionSummaryDto(revision: WikiRevisionSummaryRow): WikiRevisionSummaryDto {
  return {
    id: revision.id,
    title: revision.title,
    eyebrow: revision.eyebrow,
    revisedBy: revision.revisedBy,
    lastRevisedAt: revision.lastRevisedAt.toISOString(),
    createdAt: revision.createdAt.toISOString(),
  };
}

function toWikiRevisionDto(revision: WikiRevision): WikiRevisionDto {
  return {
    ...toWikiRevisionSummaryDto(revision),
    markdown: revision.markdown,
  };
}

export function parseUpdateWikiPageBody(body: unknown): UpdateWikiPageInput {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Request body must be a JSON object.");
  }
  const patch: UpdateWikiPageInput = {};

  for (const [key, value] of Object.entries(body)) {
    if (key === "title" && value !== undefined) {
      if (typeof value !== "string" || value.trim().length === 0) {
        throw new BadRequestException("Wiki title cannot be empty.");
      }
      patch.title = value.trim();
    } else if (key === "eyebrow" && value !== undefined) {
      if (typeof value !== "string") {
        throw new BadRequestException("Wiki eyebrow must be a string.");
      }
      patch.eyebrow = value.trim();
    } else if (key === "markdown" && value !== undefined) {
      if (typeof value !== "string") {
        throw new BadRequestException("Wiki markdown must be a string.");
      }
      patch.markdown = value;
    }
  }

  return patch;
}

@Injectable()
export class WikiService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listPages() {
    const pages = await this.prisma.wikiPage.findMany({
      orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    });
    return { pages: pages.map(toWikiPageDto) };
  }

  async getPage(slug: string): Promise<WikiPageDto> {
    const page = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!page) {
      throw new NotFoundException(`Wiki page not found: ${slug}`);
    }
    return toWikiPageDto(page);
  }

  async updatePage(
    slug: string,
    input: UpdateWikiPageInput,
    revisedBy: string,
  ): Promise<WikiPageDto> {
    const existing = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!existing) {
      throw new NotFoundException(`Wiki page not found: ${slug}`);
    }

    const now = new Date();
    const nextTitle = input.title ?? existing.title;
    const nextEyebrow = input.eyebrow ?? existing.eyebrow;
    const nextMarkdown = input.markdown ?? existing.markdown;
    const existingRevision = await this.prisma.wikiRevision.findFirst({
      where: { wikiPageId: existing.id },
    });

    // Snapshot the pre-edit state the first time a page gets revision history.
    if (!existingRevision) {
      await this.prisma.wikiRevision.create({
        data: {
          wikiPageId: existing.id,
          title: existing.title,
          eyebrow: existing.eyebrow,
          markdown: existing.markdown,
          revisedBy: existing.revisedBy,
          lastRevisedAt: existing.lastRevisedAt,
        },
      });
    }

    const updated = await this.prisma.wikiPage.update({
      where: { slug },
      data: {
        title: nextTitle,
        eyebrow: nextEyebrow,
        markdown: nextMarkdown,
        revisedBy,
        lastRevisedAt: now,
        pendingSync: true,
        revisions: {
          create: {
            title: nextTitle,
            eyebrow: nextEyebrow,
            markdown: nextMarkdown,
            revisedBy,
            lastRevisedAt: now,
          },
        },
      },
    });
    return toWikiPageDto(updated);
  }

  async listRevisions(slug: string): Promise<{ revisions: Array<WikiRevisionSummaryDto> }> {
    const page = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!page) {
      throw new NotFoundException(`Wiki page not found: ${slug}`);
    }
    const revisions = await this.prisma.wikiRevision.findMany({
      where: { wikiPageId: page.id },
      orderBy: [{ lastRevisedAt: "desc" }, { createdAt: "desc" }],
    });
    return { revisions: revisions.map(toWikiRevisionSummaryDto) };
  }

  async getRevision(slug: string, revisionId: string): Promise<WikiRevisionDto> {
    const revision = await this.prisma.wikiRevision.findFirst({
      where: { id: revisionId, wikiPage: { slug } },
    });
    if (!revision) {
      throw new NotFoundException(`Wiki revision not found: ${revisionId}`);
    }
    return toWikiRevisionDto(revision);
  }

  async restoreRevision(slug: string, revisionId: string, revisedBy: string): Promise<WikiPageDto> {
    const existing = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!existing) {
      throw new NotFoundException(`Wiki page not found: ${slug}`);
    }
    const revision = await this.prisma.wikiRevision.findFirst({
      where: { id: revisionId, wikiPageId: existing.id },
    });
    if (!revision) {
      throw new NotFoundException(`Wiki revision not found: ${revisionId}`);
    }

    const now = new Date();
    const updated = await this.prisma.wikiPage.update({
      where: { slug },
      data: {
        title: revision.title,
        eyebrow: revision.eyebrow,
        markdown: revision.markdown,
        revisedBy,
        lastRevisedAt: now,
        pendingSync: true,
        revisions: {
          create: {
            title: revision.title,
            eyebrow: revision.eyebrow,
            markdown: revision.markdown,
            revisedBy,
            lastRevisedAt: now,
          },
        },
      },
    });
    return toWikiPageDto(updated);
  }
}
