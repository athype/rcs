import { describe, expect, it } from "vite-plus/test";
import { WIKI_PAGES } from "../../data/wikiPages";
import { applySeo } from "../apply";
import type { JsonLdObject, ResolvedSeo } from "../config";
import {
  SEO_BLOCK_END,
  SEO_BLOCK_START,
  buildSeoTags,
  renderSeoHead,
  replaceSeoBlock,
} from "../head";
import { resolveRouteSeo } from "../route-seo";
import {
  PUBLIC_PAGES,
  buildRobotsTxt,
  buildSitemapXml,
  isWikiPageSlug,
  resolvePublicSeo,
} from "../site";

function findMeta(seo: ResolvedSeo, key: "name" | "property", value: string): string | undefined {
  const tag = buildSeoTags(seo).find(
    (candidate) => candidate.tag === "meta" && candidate.attrs[key] === value,
  );
  return tag?.attrs.content;
}

function findJsonLdNode(seo: ResolvedSeo, type: string): JsonLdObject | undefined {
  return seo.jsonLd.find((node) => node["@type"] === type);
}

describe("SEO metadata", () => {
  it("resolves titles, canonicals, and structured data for public pages", () => {
    const home = resolvePublicSeo("/");
    expect(home.title).toBe("RCS Clans — Reddit Clan System");
    expect(home.canonicalUrl).toBe("https://redditclansystem.com/");
    expect(home.robots).toContain("index, follow");
    expect(home.jsonLd.map((node) => node["@type"])).toEqual(
      expect.arrayContaining(["Organization", "WebSite", "WebPage"]),
    );

    const clans = resolvePublicSeo("/clans");
    expect(clans.canonicalUrl).toBe("https://redditclansystem.com/clans");
    expect(clans.type).toBe("website");
    expect(findJsonLdNode(clans, "CollectionPage")).toBeDefined();

    const rules = resolvePublicSeo("/wiki/rules");
    expect(rules.type).toBe("article");
    expect(rules.lastModified).toBe("2026-11-08");
    expect(findJsonLdNode(rules, "Article")).toBeDefined();
    const article = findJsonLdNode(rules, "Article");
    expect(article?.["headline"]).toBe("Official Clan System & Rules");
    expect(article?.["dateModified"]).toBe("2026-11-08");
    const breadcrumbs = findJsonLdNode(rules, "BreadcrumbList");
    expect(breadcrumbs).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://redditclansystem.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Official Clan System & Rules",
          item: "https://redditclansystem.com/wiki/rules",
        },
      ],
    });
  });

  it("normalizes query strings, hashes, and trailing slashes", () => {
    expect(resolvePublicSeo("/clans/?category=Social#family-clans").canonicalUrl).toBe(
      "https://redditclansystem.com/clans",
    );
    expect(resolvePublicSeo("/wiki/").canonicalUrl).toBe("https://redditclansystem.com/wiki/rules");
  });

  it("canonicalizes the /wiki alias to /wiki/rules", () => {
    const alias = resolvePublicSeo("/wiki");
    const rules = resolvePublicSeo("/wiki/rules");
    expect(alias.canonicalUrl).toBe(rules.canonicalUrl);
    expect(alias.title).toBe(rules.title);
    expect(alias.description).toBe(rules.description);
  });

  it("keeps wiki page slugs, titles, and revision dates in sync", () => {
    for (const page of WIKI_PAGES) {
      const seo = resolvePublicSeo(`/wiki/${page.slug}`);
      expect(seo.title).toBe(`${page.title} — RCS Clans`);
      expect(seo.lastModified).toBe(page.lastRevised);
      expect(seo.canonicalUrl).toBe(`https://redditclansystem.com/wiki/${page.slug}`);
      expect(isWikiPageSlug(page.slug)).toBe(true);
    }
  });

  it("marks unknown pages as noindex without a canonical", () => {
    for (const path of ["/nope", "/wiki/does-not-exist"]) {
      const seo = resolvePublicSeo(path);
      expect(seo.robots).toBe("noindex, follow");
      expect(seo.canonicalUrl).toBeNull();
      expect(seo.jsonLd).toEqual([]);
    }
    expect(isWikiPageSlug("does-not-exist")).toBe(false);
  });

  it("marks admin routes as noindex, nofollow", () => {
    const seo = resolveRouteSeo("/admin/clans", "Clans");
    expect(seo.title).toBe("Clans — RCS Clans");
    expect(seo.robots).toBe("noindex, nofollow");
    expect(seo.canonicalUrl).toBeNull();
    expect(seo.jsonLd).toEqual([]);
  });

  it("returns indexable SEO metadata for dynamic clan detail routes", () => {
    const seo = resolveRouteSeo("/clans/reddit-argon", "Clan Details");
    expect(seo.title).toBe("Clan Details — RCS Clans");
    expect(seo.robots).toContain("index, follow");
    expect(seo.canonicalUrl).toBe("https://redditclansystem.com/clans/reddit-argon");
    expect(seo.type).toBe("website");
  });

  it("builds the sitemap from canonical public pages", () => {
    const sitemap = buildSitemapXml();
    expect(sitemap).toContain("<loc>https://redditclansystem.com/</loc>");
    expect(sitemap).toContain("<loc>https://redditclansystem.com/clans</loc>");
    for (const page of PUBLIC_PAGES.filter((candidate) => candidate.includeInSitemap)) {
      expect(sitemap).toContain(
        `<loc>https://redditclansystem.com${page.canonicalPath === "/" ? "/" : page.canonicalPath}</loc>`,
      );
    }
    expect(sitemap).toContain("<lastmod>2026-11-08</lastmod>");
    expect(sitemap).not.toContain("/wiki</loc>");
    expect(sitemap).not.toContain("/admin");
  });

  it("builds robots.txt with the sitemap and admin/API exclusions", () => {
    const robots = buildRobotsTxt();
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("Sitemap: https://redditclansystem.com/sitemap.xml");
  });

  it("builds Open Graph, Twitter, and article tags", () => {
    const seo = resolvePublicSeo("/wiki/rules");
    expect(findMeta(seo, "name", "description")).toBe(seo.description);
    expect(findMeta(seo, "name", "robots")).toContain("index, follow");
    expect(findMeta(seo, "property", "og:site_name")).toBe("RCS Clans");
    expect(findMeta(seo, "property", "og:type")).toBe("article");
    expect(findMeta(seo, "property", "og:image")).toBe("https://redditclansystem.com/og-image.png");
    expect(findMeta(seo, "property", "article:modified_time")).toBe("2026-11-08");
    expect(findMeta(seo, "name", "twitter:card")).toBe("summary_large_image");
    const canonical = buildSeoTags(seo).find(
      (tag) => tag.tag === "link" && tag.attrs.rel === "canonical",
    );
    expect(canonical?.attrs.href).toBe("https://redditclansystem.com/wiki/rules");
  });

  it("renders and replaces the static SEO head block", () => {
    const html = `<!doctype html><html><head>${SEO_BLOCK_START}<title>Old</title>${SEO_BLOCK_END}</head></html>`;
    const rendered = replaceSeoBlock(html, resolvePublicSeo("/clans"));
    expect(rendered).toContain("<title>Verified Clash of Clans Clan Directory — RCS Clans</title>");
    expect(rendered).toContain('rel="canonical" href="https://redditclansystem.com/clans"');
    expect(rendered).toContain('data-seo-managed="true"');
    expect(rendered).toContain(SEO_BLOCK_START);
    expect(rendered).toContain(SEO_BLOCK_END);
    expect(() => replaceSeoBlock("<html></html>", resolvePublicSeo("/"))).toThrow();
  });

  it("applies metadata to a document, replacing stale managed tags", () => {
    const doc = document.implementation.createHTMLDocument("test");
    doc.head.innerHTML = renderSeoHead(resolvePublicSeo("/wiki/rules"));
    const clans = resolvePublicSeo("/clans");

    applySeo(doc, clans);

    expect(doc.title).toBe("Verified Clash of Clans Clan Directory — RCS Clans");
    expect(doc.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      clans.description,
    );
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://redditclansystem.com/clans",
    );
    expect(doc.head.querySelector('meta[property="article:modified_time"]')).toBeNull();
    const scripts = doc.head.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(clans.jsonLd.length);
    const firstScript = scripts[0]?.textContent ?? "{}";
    const parsed: unknown = JSON.parse(firstScript);
    expect(parsed).toMatchObject({ "@type": "Organization" });
  });
});
