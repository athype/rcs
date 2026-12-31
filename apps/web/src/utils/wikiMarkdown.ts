import DOMPurify from "dompurify";
import { Marked } from "marked";

export interface MarkdownHeading {
  id: string;
  heading: string;
  level: 2 | 3 | 4;
}

export interface RenderedWikiMarkdown {
  headings: Array<MarkdownHeading>;
  beforeTablesHtml: string;
  afterTablesHtml: string | null;
}

const TABLES_PLACEHOLDER = "<!-- RCS_CLAN_TABLES -->";

function slugifyHeading(text: string): string {
  const plain = text
    .replaceAll(/<[^>]+>/g, "")
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");
  return plain.length > 0 ? plain : "section";
}

function renderChunk(
  markdown: string,
  headings: Array<MarkdownHeading>,
  seenIds: Map<string, number>,
): string {
  const instance = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      heading({ tokens, depth }) {
        const innerHtml = this.parser.parseInline(tokens);
        const plainText = innerHtml.replaceAll(/<[^>]+>/g, "").trim();
        const baseSlug = slugifyHeading(plainText);
        const count = seenIds.get(baseSlug) ?? 0;
        seenIds.set(baseSlug, count + 1);
        const id = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;

        if (depth === 2 || depth === 3 || depth === 4) {
          headings.push({ id, heading: plainText, level: depth });
        }
        return `<h${depth} id="${id}">${innerHtml}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const innerHtml = this.parser.parseInline(tokens);
        const safeHref = href ?? "";
        const titleAttr = title ? ` title="${title.replaceAll('"', "&quot;")}"` : "";
        const isExternal = /^https?:\/\//i.test(safeHref);
        const extraAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${safeHref}"${titleAttr}${extraAttrs}>${innerHtml}</a>`;
      },
    },
  });

  const rawHtml = instance.parse(markdown);
  const htmlString = typeof rawHtml === "string" ? rawHtml : "";
  return DOMPurify.sanitize(htmlString, {
    ADD_ATTR: ["target", "rel", "id"],
  });
}

export function renderWikiMarkdown(markdown: string): RenderedWikiMarkdown {
  const headings: Array<MarkdownHeading> = [];
  const seenIds = new Map<string, number>();

  const placeholderIndex = markdown.indexOf(TABLES_PLACEHOLDER);
  if (placeholderIndex === -1) {
    return {
      headings,
      beforeTablesHtml: renderChunk(markdown, headings, seenIds),
      afterTablesHtml: null,
    };
  }

  const beforeRaw = markdown.slice(0, placeholderIndex);
  const afterRaw = markdown.slice(placeholderIndex + TABLES_PLACEHOLDER.length);

  return {
    headings,
    beforeTablesHtml: renderChunk(beforeRaw, headings, seenIds),
    afterTablesHtml: renderChunk(afterRaw, headings, seenIds),
  };
}
