import { ADMIN_ROBOTS, DEFAULT_ROBOTS, SITE_NAME, absoluteUrl, normalizePath } from "./config";
import type { ResolvedSeo } from "./config";
import { resolvePublicSeo } from "./site";

const ADMIN_DESCRIPTION = "Moderator administration for RCS Clans.";
const CLAN_DETAIL_DESCRIPTION =
  "Verified Reddit Clan System clan profile: leader, tag, recruitment status, member count, notes, and official family clans.";

export function resolveRouteSeo(path: string, title?: unknown): ResolvedSeo {
  const normalized = normalizePath(path);

  if (normalized === "/admin" || normalized.startsWith("/admin/")) {
    const metaTitle = typeof title === "string" && title.length > 0 ? title : "Admin";
    return {
      title: `${metaTitle} — ${SITE_NAME}`,
      description: ADMIN_DESCRIPTION,
      url: absoluteUrl(normalized),
      canonicalUrl: null,
      robots: ADMIN_ROBOTS,
      type: "website",
      jsonLd: [],
    };
  }

  if (normalized.startsWith("/clans/") && normalized.length > "/clans/".length) {
    const metaTitle = typeof title === "string" && title.length > 0 ? title : "Clan Details";
    return {
      title: `${metaTitle} — ${SITE_NAME}`,
      description: CLAN_DETAIL_DESCRIPTION,
      url: absoluteUrl(normalized),
      canonicalUrl: absoluteUrl(normalized),
      robots: DEFAULT_ROBOTS,
      type: "website",
      jsonLd: [],
    };
  }

  return resolvePublicSeo(normalized);
}
