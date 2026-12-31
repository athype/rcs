import { describe, expect, it } from "vite-plus/test";
import { renderWikiMarkdown } from "../wikiMarkdown";

describe("renderWikiMarkdown", () => {
  it("renders markdown and extracts heading ids", () => {
    const { html, headings } = renderWikiMarkdown(
      "## First Section\n\nHello **world**.\n\n### Sub Section\n\n- one\n- two",
    );
    expect(html).toContain('<h2 id="first-section">First Section</h2>');
    expect(html).toContain("<strong>world</strong>");
    expect(html).toContain('<h3 id="sub-section">Sub Section</h3>');
    expect(headings).toEqual([
      { id: "first-section", text: "First Section", level: 2 },
      { id: "sub-section", text: "Sub Section", level: 3 },
    ]);
  });

  it("escapes raw HTML and javascript links", () => {
    const { html } = renderWikiMarkdown(
      '<script>alert("x")</script>\n\n[bad](javascript:alert(1))',
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain('href="javascript:');
  });

  it("adds safe external link attributes and rewrites reddit anchor links", () => {
    const { html } = renderWikiMarkdown(
      "[external](https://example.com) and [agreement](#wiki_clan_leader_agreement)",
    );
    expect(html).toContain('href="https://example.com" target="_blank" rel="noopener noreferrer"');
    expect(html).toContain('href="#clan-leader-agreement"');
  });

  it("replaces the clan tables placeholder with the directory CTA", () => {
    const { html } = renderWikiMarkdown("Intro\n\n<!-- RCS_CLAN_TABLES -->\n\nOutro");
    expect(html).not.toContain("RCS_CLAN_TABLES");
    expect(html).toContain("wiki-directory-cta");
    expect(html).toContain('href="/clans"');
    expect(html).toContain("Outro");
  });

  it("deduplicates repeated heading ids", () => {
    const { headings } = renderWikiMarkdown("## Notes\n\n## Notes");
    expect(headings.map((heading) => heading.id)).toEqual(["notes", "notes-2"]);
  });
});
