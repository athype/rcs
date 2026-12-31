import {
  DEFAULT_ROBOTS,
  HOME_DESCRIPTION,
  NOINDEX_ROBOTS,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  normalizePath,
} from "./config";
import type { PublicPageSeo, ResolvedSeo } from "./config";
import { buildJsonLd } from "./structured-data";

export { HOME_DESCRIPTION, absoluteUrl, normalizePath };

export const DEFAULT_TITLE = `${SITE_NAME} — Reddit Clan System`;

const RULES_TITLE = "Official Clan System & Rules — RCS Clans";
const RULES_DESCRIPTION =
  "Reddit Clan System rules: clan requirements, FairPlay policy, the join password, clan categories, and the Clan Leader Agreement for verified clans.";

export const PUBLIC_PAGES: Array<PublicPageSeo> = [
  {
    path: "/",
    canonicalPath: "/",
    title: DEFAULT_TITLE,
    description: HOME_DESCRIPTION,
    type: "website",
    includeInSitemap: true,
    breadcrumbs: [],
  },
  {
    path: "/clans",
    canonicalPath: "/clans",
    title: "Verified Clash of Clans Clan Directory — RCS Clans",
    description:
      "Browse every verified Reddit Clan System clan: filter by category and recruitment status, check leaders, member counts, clan tags, and official family clans.",
    type: "website",
    includeInSitemap: true,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Verified Clan Directory", path: "/clans" },
    ],
  },
  {
    path: "/wiki",
    canonicalPath: "/wiki/rules",
    title: RULES_TITLE,
    description: RULES_DESCRIPTION,
    type: "article",
    lastModified: "2026-11-08",
    includeInSitemap: false,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Official Clan System & Rules", path: "/wiki/rules" },
    ],
  },
  {
    path: "/wiki/rules",
    canonicalPath: "/wiki/rules",
    title: RULES_TITLE,
    description: RULES_DESCRIPTION,
    type: "article",
    lastModified: "2026-11-08",
    includeInSitemap: true,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Official Clan System & Rules", path: "/wiki/rules" },
    ],
  },
  {
    path: "/wiki/prospective-clans",
    canonicalPath: "/wiki/prospective-clans",
    title: "How to Become a Reddit Clan — RCS Clans",
    description:
      "How to become a Reddit clan: eligibility requirements, clan settings, recruitment rules, verification steps, and the RCS review process.",
    type: "article",
    lastModified: "2025-02-19",
    includeInSitemap: true,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Wiki", path: "/wiki/rules" },
      { name: "How to Become a Reddit Clan", path: "/wiki/prospective-clans" },
    ],
  },
  {
    path: "/wiki/promoted-leaders",
    canonicalPath: "/wiki/promoted-leaders",
    title: "Promoted Leaders — RCS Clans",
    description:
      "A guide for newly promoted Reddit Clan System leaders: accept the Clan Leader Agreement, keep your clan verified, and contact the moderators.",
    type: "article",
    lastModified: "2018-01-17",
    includeInSitemap: true,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Wiki", path: "/wiki/rules" },
      { name: "Promoted Leaders", path: "/wiki/promoted-leaders" },
    ],
  },
];

const PUBLIC_PAGE_BY_PATH = new Map(PUBLIC_PAGES.map((page) => [page.path, page]));

const WIKI_PAGE_SLUGS = new Set(
  PUBLIC_PAGES.flatMap((page) =>
    page.path.startsWith("/wiki/") ? [page.path.slice("/wiki/".length)] : [],
  ),
);

export function isWikiPageSlug(slug: string): boolean {
  return WIKI_PAGE_SLUGS.has(slug);
}

function resolvePageSeo(page: PublicPageSeo): ResolvedSeo {
  return {
    title: page.title,
    description: page.description,
    url: absoluteUrl(page.canonicalPath),
    canonicalUrl: absoluteUrl(page.canonicalPath),
    robots: DEFAULT_ROBOTS,
    type: page.type,
    lastModified: page.lastModified,
    jsonLd: buildJsonLd(page),
  };
}

export function buildNotFoundSeo(path: string): ResolvedSeo {
  return {
    title: `Page not found — ${SITE_NAME}`,
    description: "The requested page does not exist on RCS Clans.",
    url: absoluteUrl(path),
    canonicalUrl: null,
    robots: NOINDEX_ROBOTS,
    type: "website",
    jsonLd: [],
  };
}

export function resolvePublicSeo(path: string): ResolvedSeo {
  const page = PUBLIC_PAGE_BY_PATH.get(normalizePath(path));
  return page ? resolvePageSeo(page) : buildNotFoundSeo(path);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildSitemapXml(): string {
  const urls: Array<string> = [];
  for (const page of PUBLIC_PAGES) {
    if (!page.includeInSitemap) {
      continue;
    }
    const loc = escapeXml(absoluteUrl(page.canonicalPath));
    const lastmod = page.lastModified
      ? `\n    <lastmod>${escapeXml(page.lastModified)}</lastmod>`
      : "";
    urls.push(`  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}
