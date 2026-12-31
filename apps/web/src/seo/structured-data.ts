import {
  HOME_DESCRIPTION,
  SITE_ALTERNATE_NAME,
  SITE_ICON_PATH,
  SITE_LANGUAGE,
  SITE_NAME,
  SITE_SOCIAL_LINKS,
  SITE_URL,
  absoluteUrl,
} from "./config";
import type { JsonLdObject, PublicPageSeo } from "./config";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function organizationNode() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(SITE_ICON_PATH),
      width: 512,
      height: 512,
    },
    description: HOME_DESCRIPTION,
    sameAs: SITE_SOCIAL_LINKS,
  };
}

function websiteNode() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    description: HOME_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function breadcrumbNode(page: PublicPageSeo, canonicalUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: page.breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function buildJsonLd(page: PublicPageSeo): Array<JsonLdObject> {
  const canonicalUrl = absoluteUrl(page.canonicalPath);
  const pageId = `${canonicalUrl}#webpage`;
  const nodes: Array<JsonLdObject> = [organizationNode(), websiteNode()];

  if (page.type === "article") {
    const headline = page.title.replace(/ — RCS Clans$/, "");
    nodes.push(
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": pageId,
        url: canonicalUrl,
        name: page.title,
        description: page.description,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
        inLanguage: SITE_LANGUAGE,
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${canonicalUrl}#article`,
        headline,
        description: page.description,
        dateModified: page.lastModified ?? null,
        mainEntityOfPage: { "@id": pageId },
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
        inLanguage: SITE_LANGUAGE,
      },
    );
  } else {
    nodes.push({
      "@context": "https://schema.org",
      "@type": page.path === "/clans" ? "CollectionPage" : "WebPage",
      "@id": pageId,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
      inLanguage: SITE_LANGUAGE,
    });
  }

  if (page.breadcrumbs.length > 0) {
    nodes.push(breadcrumbNode(page, canonicalUrl));
  }

  return nodes;
}
