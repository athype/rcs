import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma, WikiPage } from "@prisma/client";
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
    const data: Prisma.WikiPageUpdateInput = {
      revisedBy,
      lastRevisedAt: new Date(),
      pendingSync: true,
    };
    if (input.title !== undefined) {
      data.title = input.title;
    }
    if (input.eyebrow !== undefined) {
      data.eyebrow = input.eyebrow;
    }
    if (input.markdown !== undefined) {
      data.markdown = input.markdown;
    }
    const updated = await this.prisma.wikiPage.update({
      where: { slug },
      data,
    });
    return toWikiPageDto(updated);
  }
}
