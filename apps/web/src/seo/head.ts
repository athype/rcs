import {
  OG_IMAGE_ALT,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  SITE_LOCALE,
  SITE_NAME,
  SITE_TWITTER_HANDLE,
  absoluteUrl,
} from "./config";
import type { ResolvedSeo } from "./config";

export interface SeoTag {
  tag: "meta" | "link" | "script";
  attrs: Record<string, string>;
  text?: string;
}

export const SEO_BLOCK_START = "<!--seo:start-->";
export const SEO_BLOCK_END = "<!--seo:end-->";
export const SEO_MANAGED_ATTRIBUTE = "data-seo-managed";

export function buildSeoTags(seo: ResolvedSeo): Array<SeoTag> {
  const imageUrl = absoluteUrl(OG_IMAGE_PATH);
  const tags: Array<SeoTag> = [
    { tag: "meta", attrs: { name: "description", content: seo.description } },
    { tag: "meta", attrs: { name: "robots", content: seo.robots } },
    { tag: "meta", attrs: { property: "og:site_name", content: SITE_NAME } },
    { tag: "meta", attrs: { property: "og:locale", content: SITE_LOCALE } },
    { tag: "meta", attrs: { property: "og:type", content: seo.type } },
    { tag: "meta", attrs: { property: "og:title", content: seo.title } },
    { tag: "meta", attrs: { property: "og:description", content: seo.description } },
    { tag: "meta", attrs: { property: "og:url", content: seo.canonicalUrl ?? seo.url } },
    { tag: "meta", attrs: { property: "og:image", content: imageUrl } },
    { tag: "meta", attrs: { property: "og:image:width", content: String(OG_IMAGE_WIDTH) } },
    { tag: "meta", attrs: { property: "og:image:height", content: String(OG_IMAGE_HEIGHT) } },
    { tag: "meta", attrs: { property: "og:image:alt", content: OG_IMAGE_ALT } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
    { tag: "meta", attrs: { name: "twitter:site", content: SITE_TWITTER_HANDLE } },
    { tag: "meta", attrs: { name: "twitter:title", content: seo.title } },
    { tag: "meta", attrs: { name: "twitter:description", content: seo.description } },
    { tag: "meta", attrs: { name: "twitter:image", content: imageUrl } },
    { tag: "meta", attrs: { name: "twitter:image:alt", content: OG_IMAGE_ALT } },
  ];

  if (seo.canonicalUrl) {
    tags.push({ tag: "link", attrs: { rel: "canonical", href: seo.canonicalUrl } });
  }

  if (seo.type === "article" && seo.lastModified) {
    tags.push({
      tag: "meta",
      attrs: { property: "article:modified_time", content: seo.lastModified },
    });
  }

  for (const node of seo.jsonLd) {
    tags.push({
      tag: "script",
      attrs: { type: "application/ld+json" },
      text: JSON.stringify(node),
    });
  }

  return tags;
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeText(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeJsonForScript(value: string): string {
  return value
    .replaceAll("<", String.raw`\u003c`)
    .replaceAll(">", String.raw`\u003e`)
    .replaceAll("&", String.raw`\u0026`)
    .replaceAll("\u2028", String.raw`\u2028`)
    .replaceAll("\u2029", String.raw`\u2029`);
}

function renderTag(tag: SeoTag): string {
  const attrs = Object.entries({ ...tag.attrs, [SEO_MANAGED_ATTRIBUTE]: "true" })
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join("");

  if (tag.tag === "script") {
    return `<script${attrs}>${escapeJsonForScript(tag.text ?? "")}</script>`;
  }
  return `<${tag.tag}${attrs} />`;
}

export function renderSeoHead(seo: ResolvedSeo): string {
  const lines = [`<title>${escapeText(seo.title)}</title>`];
  for (const tag of buildSeoTags(seo)) {
    lines.push(renderTag(tag));
  }
  return lines.join("\n    ");
}

export function replaceSeoBlock(html: string, seo: ResolvedSeo): string {
  const start = html.indexOf(SEO_BLOCK_START);
  const end = html.indexOf(SEO_BLOCK_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("index.html is missing the SEO head markers");
  }
  const before = html.slice(0, start + SEO_BLOCK_START.length);
  const after = html.slice(end);
  return `${before}\n    ${renderSeoHead(seo)}\n    ${after}`;
}
