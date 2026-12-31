import MarkdownIt from "markdown-it";
import type { Token } from "markdown-it";

const DIRECTORY_PLACEHOLDER = "<!-- RCS_CLAN_TABLES -->";
const DIRECTORY_MARKER = "[[RCS_CLAN_DIRECTORY_CTA]]";
const DIRECTORY_CTA_HTML =
  '<div class="wiki-directory-cta"><div class="wiki-directory-cta-copy"><h3>Verified Clan Directory</h3><p>Browse Competitive War, Social, Clan Focused, War Farm, and Official Family Clans in the live directory.</p></div><a href="/clans" class="btn btn-primary btn-md">Open clan directory</a></div>';

export interface MarkdownHeading {
  id: string;
  text: string;
  level: number;
}

export interface RenderedWikiMarkdown {
  html: string;
  headings: Array<MarkdownHeading>;
}

function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .replaceAll(/[^a-z0-9\s_-]/g, "")
    .trim()
    .replaceAll(/[\s_]+/g, "-")
    .replaceAll(/-+/g, "-");
}

function uniqueHeadingId(base: string, seen: Map<string, number>): string {
  const candidate = base.length > 0 ? base : "section";
  const count = seen.get(candidate) ?? 0;
  seen.set(candidate, count + 1);
  return count === 0 ? candidate : `${candidate}-${count + 1}`;
}

function inlineText(token: Token | undefined): string {
  if (!token) {
    return "";
  }
  const children = token.children ?? [];
  if (children.length === 0) {
    return token.content;
  }
  let text = "";
  for (const child of children) {
    if (child.type === "text" || child.type === "code_inline") {
      text += child.content;
    } else if (child.type === "softbreak" || child.type === "hardbreak") {
      text += " ";
    }
  }
  return text;
}

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: false,
  typographer: false,
});

const defaultLinkOpen =
  md.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (token) {
    const hrefValue = token.attrGet("href");
    const href = typeof hrefValue === "string" ? hrefValue : "";
    if (href.startsWith("#wiki_")) {
      token.attrSet("href", `#${slugifyHeading(href.slice("#wiki_".length))}`);
    }
    if (/^https?:\/\//i.test(href)) {
      token.attrSet("target", "_blank");
      token.attrSet("rel", "noopener noreferrer");
    }
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

export function renderWikiMarkdown(markdown: string): RenderedWikiMarkdown {
  const hasDirectoryPlaceholder = markdown.includes(DIRECTORY_PLACEHOLDER);
  const prepared = hasDirectoryPlaceholder
    ? markdown.replaceAll(DIRECTORY_PLACEHOLDER, `\n\n${DIRECTORY_MARKER}\n\n`)
    : markdown;

  const tokens = md.parse(prepared, {});
  const headings: Array<MarkdownHeading> = [];
  const seen = new Map<string, number>();

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token || token.type !== "heading_open") {
      continue;
    }
    const inline = tokens[index + 1];
    const text = inlineText(inline).trim();
    const id = uniqueHeadingId(slugifyHeading(text), seen);
    token.attrSet("id", id);

    const level = Number.parseInt(token.tag.slice(1), 10);
    if (text.length > 0 && level >= 2 && level <= 4) {
      headings.push({ id, text, level });
    }
  }

  let html = md.renderer.render(tokens, md.options, {});
  if (hasDirectoryPlaceholder) {
    html = html.replace(`<p>${DIRECTORY_MARKER}</p>`, DIRECTORY_CTA_HTML);
  }
  return { html, headings };
}
