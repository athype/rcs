import { BadRequestException } from "@nestjs/common";
import type { Clan, ClanCategory, FamilyClan, RecruitmentStatus } from "@prisma/client";

export type ClanCategoryLabel =
  | "Tournament"
  | "Competitive War"
  | "Social"
  | "Clan Focused"
  | "War Farm";

export interface ClanSocialLink {
  label: string;
  href: string;
}

export interface ClanDto {
  id: string;
  slug: string;
  name: string;
  tag: string;
  category: ClanCategoryLabel;
  leader: string;
  members: number;
  clanLevel: number | null;
  description: string | null;
  warLeague: string | null;
  capitalLeague: string | null;
  badgeUrl: string | null;
  warWins: number | null;
  warLosses: number | null;
  warTies: number | null;
  warWinStreak: number | null;
  isWarLogPublic: boolean | null;
  warFrequency: string | null;
  requiredTownHallLevel: number | null;
  requiredTrophies: number | null;
  status: RecruitmentStatus;
  hasFamily: boolean;
  notes: string;
  socials: Array<ClanSocialLink>;
  lastCocSyncAt: string | null;
  updatedAt: string;
}

export interface FamilyClanDto {
  id: string;
  slug: string;
  homeClanId: string | null;
  homeClan: string;
  name: string;
  tag: string;
  members: number;
  clanLevel: number | null;
  warLeague: string | null;
  badgeUrl: string | null;
  contact: string;
  discordUrl: string | null;
  notes: string;
  lastCocSyncAt: string | null;
  updatedAt: string;
}

export interface CreateClanInput {
  name: string;
  tag: string;
  category: ClanCategory;
  leader: string;
  members: number;
  status: RecruitmentStatus;
  hasFamily: boolean;
  notes: string;
  socials: Array<ClanSocialLink>;
}

export type UpdateClanInput = Partial<CreateClanInput>;

export interface CreateFamilyClanInput {
  homeClanName: string;
  name: string;
  tag: string;
  members: number;
  contact: string;
  discordUrl: string | null;
  notes: string;
}

export type UpdateFamilyClanInput = Partial<CreateFamilyClanInput>;

export const CATEGORY_TO_LABEL: Record<ClanCategory, ClanCategoryLabel> = {
  TOURNAMENT: "Tournament",
  COMPETITIVE_WAR: "Competitive War",
  SOCIAL: "Social",
  CLAN_FOCUSED: "Clan Focused",
  WAR_FARM: "War Farm",
};

const LABEL_TO_CATEGORY = new Map<string, ClanCategory>([
  ["Tournament", "TOURNAMENT"],
  ["TOURNAMENT", "TOURNAMENT"],
  ["Competitive War", "COMPETITIVE_WAR"],
  ["COMPETITIVE_WAR", "COMPETITIVE_WAR"],
  ["Social", "SOCIAL"],
  ["SOCIAL", "SOCIAL"],
  ["Clan Focused", "CLAN_FOCUSED"],
  ["CLAN_FOCUSED", "CLAN_FOCUSED"],
  ["War Farm", "WAR_FARM"],
  ["WAR_FARM", "WAR_FARM"],
]);

export function normalizeClanTag(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/^#+/, "").replaceAll(/\s+/g, "");
  if (cleaned.length < 3 || !/^[A-Z0-9]+$/.test(cleaned)) {
    throw new BadRequestException("Clan tag must contain only letters and digits.");
  }
  return `#${cleaned}`;
}

export function slugifyName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");
  return slug.length > 0 ? slug : "clan";
}

export function parseSocialLinks(value: unknown): Array<ClanSocialLink> {
  if (!Array.isArray(value)) {
    return [];
  }
  const entries: Array<unknown> = value;
  const result: Array<ClanSocialLink> = [];
  for (const entry of entries) {
    if (
      typeof entry === "object" &&
      entry !== null &&
      "label" in entry &&
      typeof entry.label === "string" &&
      "href" in entry &&
      typeof entry.href === "string"
    ) {
      const label = entry.label.trim();
      const href = entry.href.trim();
      if (label && href && /^https?:\/\//i.test(href)) {
        result.push({ label, href });
      }
    }
  }
  return result;
}

export function toClanDto(clan: Clan): ClanDto {
  return {
    id: clan.id,
    slug: clan.slug,
    name: clan.name,
    tag: clan.tag,
    category: CATEGORY_TO_LABEL[clan.category],
    leader: clan.leader,
    members: clan.members,
    clanLevel: clan.clanLevel,
    description: clan.description,
    warLeague: clan.warLeague,
    capitalLeague: clan.capitalLeague,
    badgeUrl: clan.badgeUrl,
    warWins: clan.warWins,
    warLosses: clan.warLosses,
    warTies: clan.warTies,
    warWinStreak: clan.warWinStreak,
    isWarLogPublic: clan.isWarLogPublic,
    warFrequency: clan.warFrequency,
    requiredTownHallLevel: clan.requiredTownHallLevel,
    requiredTrophies: clan.requiredTrophies,
    status: clan.status,
    hasFamily: clan.hasFamily,
    notes: clan.notes,
    socials: parseSocialLinks(clan.socials),
    lastCocSyncAt: clan.lastCocSyncAt ? clan.lastCocSyncAt.toISOString() : null,
    updatedAt: clan.updatedAt.toISOString(),
  };
}

export function toFamilyClanDto(family: FamilyClan): FamilyClanDto {
  return {
    id: family.id,
    slug: family.slug,
    homeClanId: family.homeClanId,
    homeClan: family.homeClanName,
    name: family.name,
    tag: family.tag,
    members: family.members,
    clanLevel: family.clanLevel,
    warLeague: family.warLeague,
    badgeUrl: family.badgeUrl,
    contact: family.contact,
    discordUrl: family.discordUrl,
    notes: family.notes,
    lastCocSyncAt: family.lastCocSyncAt ? family.lastCocSyncAt.toISOString() : null,
    updatedAt: family.updatedAt.toISOString(),
  };
}

function parseCategory(raw: unknown): ClanCategory {
  if (typeof raw !== "string") {
    throw new BadRequestException("Invalid clan category.");
  }
  const mapped = LABEL_TO_CATEGORY.get(raw);
  if (!mapped) {
    throw new BadRequestException(`Unknown clan category: ${raw}`);
  }
  return mapped;
}

function parseStatus(raw: unknown): RecruitmentStatus {
  if (raw === "open" || raw === "contact" || raw === "closed") {
    return raw;
  }
  throw new BadRequestException("Recruitment status must be open, contact, or closed.");
}

function parseMemberCount(raw: unknown): number {
  const value = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 50) {
    throw new BadRequestException("Members must be an integer between 0 and 50.");
  }
  return value;
}

export function parseCreateClanBody(body: unknown): CreateClanInput {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Request body must be a JSON object.");
  }
  const fields = new Map<string, unknown>(Object.entries(body));
  const name = fields.get("name");
  const tag = fields.get("tag");
  const leader = fields.get("leader");
  const notes = fields.get("notes");
  const hasFamily = fields.get("hasFamily");
  const members = fields.get("members");
  const status = fields.get("status");
  const category = fields.get("category");
  const socials = fields.get("socials");

  if (typeof name !== "string" || name.trim().length === 0) {
    throw new BadRequestException("Clan name is required.");
  }
  if (typeof tag !== "string") {
    throw new BadRequestException("Clan tag is required.");
  }
  if (typeof leader !== "string" || leader.trim().length === 0) {
    throw new BadRequestException("Leader is required.");
  }

  return {
    name: name.trim(),
    tag: normalizeClanTag(tag),
    category: parseCategory(category),
    leader: leader.trim(),
    members: members === undefined ? 0 : parseMemberCount(members),
    status: status === undefined ? "contact" : parseStatus(status),
    hasFamily: typeof hasFamily === "boolean" ? hasFamily : false,
    notes: typeof notes === "string" ? notes.trim() : "",
    socials: parseSocialLinks(socials),
  };
}

export function parseUpdateClanBody(body: unknown): UpdateClanInput {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Request body must be a JSON object.");
  }
  const fields = new Map<string, unknown>(Object.entries(body));
  const patch: UpdateClanInput = {};

  const name = fields.get("name");
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new BadRequestException("Clan name cannot be empty.");
    }
    patch.name = name.trim();
  }

  const tag = fields.get("tag");
  if (tag !== undefined) {
    if (typeof tag !== "string") {
      throw new BadRequestException("Clan tag must be a string.");
    }
    patch.tag = normalizeClanTag(tag);
  }

  const category = fields.get("category");
  if (category !== undefined) {
    patch.category = parseCategory(category);
  }

  const leader = fields.get("leader");
  if (leader !== undefined) {
    if (typeof leader !== "string" || leader.trim().length === 0) {
      throw new BadRequestException("Leader cannot be empty.");
    }
    patch.leader = leader.trim();
  }

  const members = fields.get("members");
  if (members !== undefined) {
    patch.members = parseMemberCount(members);
  }

  const status = fields.get("status");
  if (status !== undefined) {
    patch.status = parseStatus(status);
  }

  const hasFamily = fields.get("hasFamily");
  if (hasFamily !== undefined) {
    if (typeof hasFamily !== "boolean") {
      throw new BadRequestException("hasFamily must be a boolean.");
    }
    patch.hasFamily = hasFamily;
  }

  const notes = fields.get("notes");
  if (notes !== undefined) {
    if (typeof notes !== "string") {
      throw new BadRequestException("Notes must be a string.");
    }
    patch.notes = notes.trim();
  }

  const socials = fields.get("socials");
  if (socials !== undefined) {
    patch.socials = parseSocialLinks(socials);
  }

  return patch;
}

function parseOptionalUrl(raw: unknown): string | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  if (typeof raw !== "string") {
    throw new BadRequestException("URL must be a string.");
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new BadRequestException("URL must start with http:// or https://.");
  }
  return trimmed;
}

export function parseCreateFamilyClanBody(body: unknown): CreateFamilyClanInput {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Request body must be a JSON object.");
  }
  const fields = new Map<string, unknown>(Object.entries(body));
  const homeClanName = fields.get("homeClan") ?? fields.get("homeClanName");
  const name = fields.get("name");
  const tag = fields.get("tag");
  const members = fields.get("members");
  const contact = fields.get("contact");
  const discordUrl = fields.get("discordUrl");
  const notes = fields.get("notes");

  if (typeof homeClanName !== "string" || homeClanName.trim().length === 0) {
    throw new BadRequestException("Home clan is required.");
  }
  if (typeof name !== "string" || name.trim().length === 0) {
    throw new BadRequestException("Family clan name is required.");
  }
  if (typeof tag !== "string") {
    throw new BadRequestException("Family clan tag is required.");
  }
  if (typeof contact !== "string" || contact.trim().length === 0) {
    throw new BadRequestException("Contact is required.");
  }

  return {
    homeClanName: homeClanName.trim(),
    name: name.trim(),
    tag: normalizeClanTag(tag),
    members: members === undefined ? 0 : parseMemberCount(members),
    contact: contact.trim(),
    discordUrl: parseOptionalUrl(discordUrl),
    notes: typeof notes === "string" ? notes.trim() : "",
  };
}

export function parseUpdateFamilyClanBody(body: unknown): UpdateFamilyClanInput {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Request body must be a JSON object.");
  }
  const fields = new Map<string, unknown>(Object.entries(body));
  const patch: UpdateFamilyClanInput = {};

  const homeClanName = fields.get("homeClan") ?? fields.get("homeClanName");
  if (homeClanName !== undefined) {
    if (typeof homeClanName !== "string" || homeClanName.trim().length === 0) {
      throw new BadRequestException("Home clan cannot be empty.");
    }
    patch.homeClanName = homeClanName.trim();
  }

  const name = fields.get("name");
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new BadRequestException("Family clan name cannot be empty.");
    }
    patch.name = name.trim();
  }

  const tag = fields.get("tag");
  if (tag !== undefined) {
    if (typeof tag !== "string") {
      throw new BadRequestException("Family clan tag must be a string.");
    }
    patch.tag = normalizeClanTag(tag);
  }

  const members = fields.get("members");
  if (members !== undefined) {
    patch.members = parseMemberCount(members);
  }

  const contact = fields.get("contact");
  if (contact !== undefined) {
    if (typeof contact !== "string" || contact.trim().length === 0) {
      throw new BadRequestException("Contact cannot be empty.");
    }
    patch.contact = contact.trim();
  }

  const discordUrl = fields.get("discordUrl");
  if (discordUrl !== undefined) {
    patch.discordUrl = parseOptionalUrl(discordUrl);
  }

  const notes = fields.get("notes");
  if (notes !== undefined) {
    if (typeof notes !== "string") {
      throw new BadRequestException("Notes must be a string.");
    }
    patch.notes = notes.trim();
  }

  return patch;
}
