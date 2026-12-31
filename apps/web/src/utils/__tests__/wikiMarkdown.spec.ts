import { describe, expect, it } from "vite-plus/test";
import { renderWikiMarkdown } from "../wikiMarkdown";

describe("renderWikiMarkdown", () => {
  it("extracts headings with unique slug IDs and splits on RCS_CLAN_TABLES marker", () => {
    const rendered = renderWikiMarkdown(
      "## Rules\n\nBe polite.\n\n<!-- RCS_CLAN_TABLES -->\n\n## Rules\n\n### Subheading",
    );

    expect(rendered.headings).toEqual([
      { id: "rules", heading: "Rules", level: 2 },
      { id: "rules-2", heading: "Rules", level: 2 },
      { id: "subheading", heading: "Subheading", level: 3 },
    ]);
    expect(rendered.beforeTablesHtml).toContain('<h2 id="rules">Rules</h2>');
    expect(rendered.afterTablesHtml).toContain('<h2 id="rules-2">Rules</h2>');
    expect(rendered.afterTablesHtml).toContain('<h3 id="subheading">Subheading</h3>');
  });

  it("sanitizes unsafe scripts and adds noopener noreferrer to external links", () => {
    const rendered = renderWikiMarkdown(
      'Check [Discord](https://discord.gg/X8U9XjD) <script>alert("xss")</script>',
    );

    expect(rendered.afterTablesHtml).toBeNull();
    expect(rendered.beforeTablesHtml).toContain('href="https://discord.gg/X8U9XjD"');
    expect(rendered.beforeTablesHtml).toContain('rel="noopener noreferrer"');
    expect(rendered.beforeTablesHtml).not.toContain("<script>");
  });
});
