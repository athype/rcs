import type { Plugin } from "vite-plus";
import { replaceSeoBlock } from "../src/seo/head";
import { buildRobotsTxt, buildSitemapXml, PUBLIC_PAGES, resolvePublicSeo } from "../src/seo/site";

export function seoPlugin(): Plugin {
  let isBuild = false;

  return {
    name: "rcs-seo",
    enforce: "post",
    configResolved(config) {
      isBuild = config.command === "build";
    },
    transformIndexHtml(html, ctx) {
      if (isBuild) {
        return replaceSeoBlock(html, resolvePublicSeo("/"));
      }
      const requestPath = ctx.originalUrl ?? ctx.path;
      return replaceSeoBlock(html, resolvePublicSeo(requestPath));
    },
    generateBundle(_options, bundle) {
      const indexAsset = bundle["index.html"];
      if (!indexAsset || indexAsset.type !== "asset") {
        this.error("rcs-seo: built index.html was not found in the bundle");
        return;
      }

      const indexHtml =
        typeof indexAsset.source === "string"
          ? indexAsset.source
          : Buffer.from(indexAsset.source).toString("utf8");

      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: buildSitemapXml() });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: buildRobotsTxt() });

      for (const page of PUBLIC_PAGES) {
        if (page.path === "/") {
          continue;
        }
        const fileName = `${page.path.replace(/^\//, "")}/index.html`;
        this.emitFile({
          type: "asset",
          fileName,
          source: replaceSeoBlock(indexHtml, resolvePublicSeo(page.path)),
        });
      }
    },
  };
}
