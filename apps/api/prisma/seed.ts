import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Logger } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { ensureDatabaseUrl } from "../src/prisma/database-url";
import { SEED_CLANS, SEED_FAMILY_CLANS, SEED_WIKI_PAGES } from "../src/prisma/seed-data";

const envPath = resolve(__dirname, "..", ".env");
if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}
ensureDatabaseUrl();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");
}

async function seed(): Promise<void> {
  const logger = new Logger("PrismaSeed");
  const prisma = new PrismaClient();

  try {
    const clanIdByName = new Map<string, string>();

    for (const [index, clan] of SEED_CLANS.entries()) {
      const baseSlug = slugify(clan.name);
      const slug = baseSlug.length > 0 ? baseSlug : `clan-${index + 1}`;
      const record = await prisma.clan.upsert({
        where: { slug },
        create: {
          slug,
          name: clan.name,
          tag: clan.tag.toUpperCase().startsWith("#")
            ? clan.tag.toUpperCase()
            : `#${clan.tag.toUpperCase()}`,
          category: clan.category,
          leader: clan.leader,
          members: clan.members,
          status: clan.status,
          hasFamily: clan.hasFamily,
          notes: clan.notes,
          socials: clan.socials.map((item) => ({ label: item.label, href: item.href })),
          sortOrder: index,
        },
        update: {
          name: clan.name,
          tag: clan.tag.toUpperCase().startsWith("#")
            ? clan.tag.toUpperCase()
            : `#${clan.tag.toUpperCase()}`,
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
    }

    for (const [index, family] of SEED_FAMILY_CLANS.entries()) {
      const baseSlug = slugify(family.name);
      const slug = baseSlug.length > 0 ? baseSlug : `family-${index + 1}`;
      const homeClanId = clanIdByName.get(family.homeClanName.toLowerCase()) ?? null;
      await prisma.familyClan.upsert({
        where: { slug },
        create: {
          slug,
          homeClanId,
          homeClanName: family.homeClanName,
          name: family.name,
          tag: family.tag.toUpperCase().startsWith("#")
            ? family.tag.toUpperCase()
            : `#${family.tag.toUpperCase()}`,
          members: family.members,
          contact: family.contact,
          discordUrl: family.discordUrl ?? null,
          notes: family.notes,
          sortOrder: index,
        },
        update: {
          homeClanId,
          homeClanName: family.homeClanName,
          name: family.name,
          tag: family.tag.toUpperCase().startsWith("#")
            ? family.tag.toUpperCase()
            : `#${family.tag.toUpperCase()}`,
          members: family.members,
          contact: family.contact,
          discordUrl: family.discordUrl ?? null,
          notes: family.notes,
          sortOrder: index,
        },
      });
    }

    for (const [index, page] of SEED_WIKI_PAGES.entries()) {
      await prisma.wikiPage.upsert({
        where: { slug: page.slug },
        create: {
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
        update: {
          redditSlug: page.redditSlug,
          title: page.title,
          eyebrow: page.eyebrow,
          markdown: page.markdown,
          revisedBy: page.revisedBy,
          lastRevisedAt: new Date(page.lastRevisedAt),
          sortOrder: index,
        },
      });
    }

    logger.log(
      `Seeded ${SEED_CLANS.length} verified clans, ${SEED_FAMILY_CLANS.length} family clans, and ${SEED_WIKI_PAGES.length} wiki pages.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

// oxlint-disable-next-line unicorn/prefer-top-level-await -- CommonJS seed script
seed().catch((error: unknown) => {
  const logger = new Logger("PrismaSeed");
  logger.error("Seed failed", error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
