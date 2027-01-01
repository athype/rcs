import { Inject, Injectable, Logger } from "@nestjs/common";
import type { OnApplicationBootstrap } from "@nestjs/common";
import { normalizeClanTag, parseSocialLinks, slugifyName } from "../clans/clans.types";
import { PrismaService } from "./prisma.service";
import { SEED_CLANS, SEED_FAMILY_CLANS, SEED_WIKI_PAGES } from "./seed-data";

const SEED_ADVISORY_LOCK_ID = 84_729_104;

export interface BootstrapSeedResult {
  clansSeeded: number;
  familyClansSeeded: number;
  wikiPagesSeeded: number;
  linksBackfilled: number;
  wikiPagesUpdated: number;
}

function isDiscordHref(href: string): boolean {
  return /discord(app)?\.(gg|com|me)/i.test(href);
}

@Injectable()
export class BootstrapSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BootstrapSeedService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.PRISMA_AUTO_SEED !== "true") {
      return;
    }
    await this.seedIfEmpty();
  }

  async seedIfEmpty(): Promise<BootstrapSeedResult> {
    await this.prisma.$executeRaw`SELECT pg_advisory_lock(${SEED_ADVISORY_LOCK_ID})`;
    try {
      let clansSeeded = 0;
      let familyClansSeeded = 0;
      let wikiPagesSeeded = 0;
      let linksBackfilled = 0;
      let wikiPagesUpdated = 0;

      const clanCount = await this.prisma.clan.count();
      if (clanCount === 0) {
        const clanIdByName = new Map<string, string>();
        for (const [index, clan] of SEED_CLANS.entries()) {
          const baseSlug = slugifyName(clan.name);
          const slug = baseSlug.length > 0 ? baseSlug : `clan-${index + 1}`;
          const record = await this.prisma.clan.create({
            data: {
              slug,
              name: clan.name,
              tag: normalizeClanTag(clan.tag),
              category: clan.category,
              leader: clan.leader,
              members: clan.members,
              status: clan.status,
              hasFamily: clan.hasFamily,
              notes: clan.notes,
              socials: clan.socials.map((item) => ({ label: item.label, href: item.href })),
              sortOrder: index,
            },
          });
          clanIdByName.set(clan.name.toLowerCase(), record.id);
          clansSeeded += 1;
        }

        const familyCount = await this.prisma.familyClan.count();
        if (familyCount === 0) {
          for (const [index, family] of SEED_FAMILY_CLANS.entries()) {
            const baseSlug = slugifyName(family.name);
            const slug = baseSlug.length > 0 ? baseSlug : `family-${index + 1}`;
            const homeClanId = clanIdByName.get(family.homeClanName.toLowerCase()) ?? null;
            await this.prisma.familyClan.create({
              data: {
                slug,
                homeClanId,
                homeClanName: family.homeClanName,
                name: family.name,
                tag: normalizeClanTag(family.tag),
                members: family.members,
                contact: family.contact,
                discordUrl: family.discordUrl ?? null,
                notes: family.notes,
                sortOrder: index,
              },
            });
            familyClansSeeded += 1;
          }
        }

        this.logger.log(
          `Auto-seeded ${clansSeeded} verified clans and ${familyClansSeeded} family clans.`,
        );
      } else {
        linksBackfilled += await this.backfillMissingDiscordLinks();
        this.logger.log(
          `Skipping clan auto-seed (${clanCount} clans already present; backfilled ${linksBackfilled} missing Discord link(s)).`,
        );
      }

      const wikiCount = await this.prisma.wikiPage.count();
      if (wikiCount === 0) {
        for (const [index, page] of SEED_WIKI_PAGES.entries()) {
          await this.prisma.wikiPage.create({
            data: {
              slug: page.slug,
              redditSlug: page.redditSlug,
              title: page.title,
              eyebrow: page.eyebrow,
              markdown: page.markdown,
              revisedBy: page.revisedBy,
              lastRevisedAt: new Date(page.lastRevisedAt),
              pendingSync: false,
              sortOrder: index,
            },
          });
          wikiPagesSeeded += 1;
        }
        this.logger.log(`Auto-seeded ${wikiPagesSeeded} wiki pages.`);
      } else {
        const existingPages = await this.prisma.wikiPage.findMany();
        for (const seedPage of SEED_WIKI_PAGES) {
          const existing = existingPages.find((page) => page.slug === seedPage.slug);
          if (!existing) {
            continue;
          }

          // Only refresh rows that still match the original seed metadata and were
          // never saved through admin or pushed to Reddit. Admin-edited pages are preserved.
          const isUntouchedSeed =
            !existing.pendingSync &&
            existing.lastSyncedAt === null &&
            existing.revisedBy === seedPage.revisedBy &&
            existing.lastRevisedAt.getTime() === new Date(seedPage.lastRevisedAt).getTime();
          if (!isUntouchedSeed) {
            continue;
          }

          if (
            existing.title === seedPage.title &&
            existing.eyebrow === seedPage.eyebrow &&
            existing.markdown === seedPage.markdown
          ) {
            continue;
          }

          await this.prisma.wikiPage.update({
            where: { id: existing.id },
            data: {
              title: seedPage.title,
              eyebrow: seedPage.eyebrow,
              markdown: seedPage.markdown,
            },
          });
          wikiPagesUpdated += 1;
        }

        if (wikiPagesUpdated > 0) {
          this.logger.log(`Upgraded ${wikiPagesUpdated} untouched seeded wiki pages.`);
        } else {
          this.logger.log(`Skipping wiki auto-seed (${wikiCount} pages already present).`);
        }
      }

      return { clansSeeded, familyClansSeeded, wikiPagesSeeded, wikiPagesUpdated, linksBackfilled };
    } finally {
      await this.prisma.$executeRaw`SELECT pg_advisory_unlock(${SEED_ADVISORY_LOCK_ID})`;
    }
  }

  private async backfillMissingDiscordLinks(): Promise<number> {
    let updated = 0;

    for (const [index, seedClan] of SEED_CLANS.entries()) {
      const discordSeed = seedClan.socials.find((item) => isDiscordHref(item.href));
      if (!discordSeed) {
        continue;
      }

      const baseSlug = slugifyName(seedClan.name);
      const slug = baseSlug.length > 0 ? baseSlug : `clan-${index + 1}`;
      const existing = await this.prisma.clan.findUnique({
        where: { slug },
        select: { id: true, socials: true },
      });
      if (!existing) {
        continue;
      }

      const existingSocials = parseSocialLinks(existing.socials);
      if (existingSocials.some((item) => isDiscordHref(item.href))) {
        continue;
      }

      const merged = [
        ...existingSocials.map((item) => ({ label: item.label, href: item.href })),
        { label: discordSeed.label, href: discordSeed.href },
      ];
      await this.prisma.clan.update({
        where: { id: existing.id },
        data: { socials: merged },
      });
      updated += 1;
    }

    for (const [index, seedFamily] of SEED_FAMILY_CLANS.entries()) {
      if (!seedFamily.discordUrl) {
        continue;
      }

      const baseSlug = slugifyName(seedFamily.name);
      const slug = baseSlug.length > 0 ? baseSlug : `family-${index + 1}`;
      const existing = await this.prisma.familyClan.findUnique({
        where: { slug },
        select: { id: true, discordUrl: true },
      });
      if (!existing || existing.discordUrl) {
        continue;
      }

      await this.prisma.familyClan.update({
        where: { id: existing.id },
        data: { discordUrl: seedFamily.discordUrl },
      });
      updated += 1;
    }

    return updated;
  }
}
