import { SEO_MANAGED_ATTRIBUTE, buildSeoTags } from "./head";
import type { ResolvedSeo } from "./config";

export function applySeo(doc: Document, seo: ResolvedSeo): void {
  doc.title = seo.title;
  for (const element of doc.head.querySelectorAll(`[${SEO_MANAGED_ATTRIBUTE}="true"]`)) {
    element.remove();
  }
  for (const tag of buildSeoTags(seo)) {
    const element = doc.createElement(tag.tag);
    for (const [name, value] of Object.entries(tag.attrs)) {
      element.setAttribute(name, value);
    }
    element.setAttribute(SEO_MANAGED_ATTRIBUTE, "true");
    if (tag.tag === "script") {
      element.textContent = tag.text ?? "";
    }
    doc.head.append(element);
  }
}
