import type { ClanSocialLink, ClanSummary } from "@/stores/clans";

export function findDiscordLink(socials: Array<ClanSocialLink>): ClanSocialLink | null {
  return (
    socials.find((item) => /discord(app)?\.(gg|com|me)/i.test(item.href)) ??
    socials.find((item) => /discord/i.test(item.label)) ??
    null
  );
}

function escapeCsvCell(value: string | number | boolean | null): string {
  const str = value === null ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function clansToCsv(clans: Array<ClanSummary>): string {
  const headers = [
    "Name",
    "Tag",
    "Category",
    "Leader",
    "Members",
    "Level",
    "War League",
    "Status",
    "Has Family",
    "Discord",
    "Notes",
  ];

  const rows = clans.map((clan) => {
    const discord = findDiscordLink(clan.socials);
    return [
      clan.name,
      clan.tag,
      clan.category,
      clan.leader,
      `${clan.members}/50`,
      clan.clanLevel,
      clan.warLeague,
      clan.status,
      clan.hasFamily ? "Yes" : "No",
      discord?.href ?? "",
      clan.notes,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

function escapeMarkdownCell(value: string): string {
  return value
    .replaceAll("|", String.raw`\|`)
    .replaceAll(/\r?\n/g, " ")
    .trim();
}

export function clansToMarkdown(clans: Array<ClanSummary>): string {
  const lines = [
    "Clan | Tag | Category | Leader | Members | Status | Discord | Notes",
    ":--- | :--- | :--- | :--- | :---: | :--- | :--- | :---",
  ];

  for (const clan of clans) {
    const discord = findDiscordLink(clan.socials);
    const discordCell = discord ? `[Discord](${discord.href})` : "";
    lines.push(
      [
        escapeMarkdownCell(clan.name),
        clan.tag,
        escapeMarkdownCell(clan.category),
        escapeMarkdownCell(clan.leader),
        `${clan.members}/50`,
        clan.status,
        discordCell,
        escapeMarkdownCell(clan.notes),
      ].join(" | "),
    );
  }

  return lines.join("\n");
}
