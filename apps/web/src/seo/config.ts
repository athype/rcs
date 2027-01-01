import { RCS_DISCORD_URL, RCS_SUBREDDIT_URL } from "../constants/links";

export const SITE_URL = "https://redditclansystem.com";
export const SITE_NAME = "RCS Clans";
export const SITE_ALTERNATE_NAME = "Reddit Clan System";
export const SITE_LOCALE = "en_US";
export const SITE_LANGUAGE = "en";
export const SITE_TWITTER_HANDLE = "@TheOfficialRCS";
export const RCS_TWITTER_URL = "https://twitter.com/TheOfficialRCS";

export const OG_IMAGE_PATH = "/og-image.png";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = "RCS Clans — Reddit Clan System";
export const SITE_ICON_PATH = "/icons/icon-512.png";
export const THEME_COLOR = "#120b0b";

export const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const NOINDEX_ROBOTS = "noindex, follow";
export const ADMIN_ROBOTS = "noindex, nofollow";

export const SITE_SOCIAL_LINKS = [RCS_SUBREDDIT_URL, RCS_DISCORD_URL, RCS_TWITTER_URL];

export const HOME_DESCRIPTION =
  "Official league ledger and verified Clash of Clans clan directory for the Reddit Clan System: clan rules, recruitment status, and family rosters.";

export type SeoPageType = "website" | "article";

export type JsonLdValue = string | number | boolean | null | JsonLdObject | Array<JsonLdValue>;

export interface JsonLdObject {
  [key: string]: JsonLdValue;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface PublicPageSeo {
  /** Route path matched by the app and emitted as a static HTML file. */
  path: string;
  /** Canonical path used for canonicals, structured data, and the sitemap. */
  canonicalPath: string;
  title: string;
  description: string;
  type: SeoPageType;
  lastModified?: string;
  includeInSitemap: boolean;
  breadcrumbs: Array<BreadcrumbItem>;
}

export interface ResolvedSeo {
  title: string;
  description: string;
  /** Absolute URL of the current page, used for og:url. */
  url: string;
  /** Canonical URL, or null for pages that must not declare one (admin, 404). */
  canonicalUrl: string | null;
  robots: string;
  type: SeoPageType;
  lastModified?: string;
  jsonLd: Array<JsonLdObject>;
}

export function normalizePath(rawPath: string): string {
  const firstSegment = rawPath.split(/[?#]/, 1)[0] ?? "";
  let path = firstSegment.length > 0 ? firstSegment : "/";
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  if (path.length > 1 && path.endsWith("/")) {
    path = path.replace(/\/+$/, "");
  }
  return path.length > 0 ? path : "/";
}

export function absoluteUrl(path: string): string {
  const normalized = normalizePath(path);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}
