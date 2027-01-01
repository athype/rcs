import { computed, ref } from "vue";
import { defineStore } from "pinia";

export type RecruitmentStatus = "open" | "contact" | "closed";

export type ClanCategory =
  | "Tournament"
  | "Competitive War"
  | "Social"
  | "Clan Focused"
  | "War Farm";

export interface ClanSocialLink {
  label: string;
  href: string;
}

export interface ClanSummary {
  id: string;
  slug: string;
  name: string;
  tag: string;
  category: ClanCategory;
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
}

export interface FamilyClan {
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
}

export interface ClanMutationPayload {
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

export interface FamilyClanMutationPayload {
  homeClan: string;
  name: string;
  tag: string;
  members: number;
  contact: string;
  discordUrl?: string;
  notes: string;
}

export interface CategoryMeta {
  name: ClanCategory;
  description: string;
}

export const CLAN_CATEGORIES: Array<CategoryMeta> = [
  {
    name: "Tournament",
    description: "League-focused clans built around organized tournament and CWL play.",
  },
  {
    name: "Competitive War",
    description: "High-intensity war rosters with strict attack planning and review.",
  },
  {
    name: "Social",
    description: "Community-first clans balancing active chat, events, and steady wars.",
  },
  {
    name: "Clan Focused",
    description: "Tight-knit groups prioritizing capital raids, clan games, and progression.",
  },
  {
    name: "War Farm",
    description: "Structured war-farming clans optimizing loot cycles and hero upgrades.",
  },
];

const API_BASE = "/api";

function parseSocials(raw: unknown): Array<ClanSocialLink> {
  if (!Array.isArray(raw)) {
    return [];
  }
  const rawItems: Array<unknown> = raw;
  const items: Array<ClanSocialLink> = [];
  for (const item of rawItems) {
    if (
      typeof item === "object" &&
      item !== null &&
      "label" in item &&
      typeof item.label === "string" &&
      "href" in item &&
      typeof item.href === "string"
    ) {
      items.push({ label: item.label, href: item.href });
    }
  }
  return items;
}

function isClanCategory(value: unknown): value is ClanCategory {
  return (
    value === "Tournament" ||
    value === "Competitive War" ||
    value === "Social" ||
    value === "Clan Focused" ||
    value === "War Farm"
  );
}

function isRecruitmentStatus(value: unknown): value is RecruitmentStatus {
  return value === "open" || value === "contact" || value === "closed";
}

function parseClan(raw: unknown): ClanSummary | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (
    !("id" in raw) ||
    typeof raw.id !== "string" ||
    !("name" in raw) ||
    typeof raw.name !== "string" ||
    !("tag" in raw) ||
    typeof raw.tag !== "string" ||
    !("category" in raw) ||
    !isClanCategory(raw.category) ||
    !("leader" in raw) ||
    typeof raw.leader !== "string" ||
    !("members" in raw) ||
    typeof raw.members !== "number" ||
    !("status" in raw) ||
    !isRecruitmentStatus(raw.status)
  ) {
    return null;
  }

  return {
    id: raw.id,
    slug: "slug" in raw && typeof raw.slug === "string" ? raw.slug : raw.id,
    name: raw.name,
    tag: raw.tag,
    category: raw.category,
    leader: raw.leader,
    members: raw.members,
    clanLevel: "clanLevel" in raw && typeof raw.clanLevel === "number" ? raw.clanLevel : null,
    description:
      "description" in raw && typeof raw.description === "string" ? raw.description : null,
    warLeague: "warLeague" in raw && typeof raw.warLeague === "string" ? raw.warLeague : null,
    capitalLeague:
      "capitalLeague" in raw && typeof raw.capitalLeague === "string" ? raw.capitalLeague : null,
    badgeUrl: "badgeUrl" in raw && typeof raw.badgeUrl === "string" ? raw.badgeUrl : null,
    warWins: "warWins" in raw && typeof raw.warWins === "number" ? raw.warWins : null,
    warLosses: "warLosses" in raw && typeof raw.warLosses === "number" ? raw.warLosses : null,
    warTies: "warTies" in raw && typeof raw.warTies === "number" ? raw.warTies : null,
    warWinStreak:
      "warWinStreak" in raw && typeof raw.warWinStreak === "number" ? raw.warWinStreak : null,
    isWarLogPublic:
      "isWarLogPublic" in raw && typeof raw.isWarLogPublic === "boolean"
        ? raw.isWarLogPublic
        : null,
    warFrequency:
      "warFrequency" in raw && typeof raw.warFrequency === "string" ? raw.warFrequency : null,
    requiredTownHallLevel:
      "requiredTownHallLevel" in raw && typeof raw.requiredTownHallLevel === "number"
        ? raw.requiredTownHallLevel
        : null,
    requiredTrophies:
      "requiredTrophies" in raw && typeof raw.requiredTrophies === "number"
        ? raw.requiredTrophies
        : null,
    status: raw.status,
    hasFamily: "hasFamily" in raw && typeof raw.hasFamily === "boolean" ? raw.hasFamily : false,
    notes: "notes" in raw && typeof raw.notes === "string" ? raw.notes : "",
    socials: "socials" in raw ? parseSocials(raw.socials) : [],
    lastCocSyncAt:
      "lastCocSyncAt" in raw && typeof raw.lastCocSyncAt === "string" ? raw.lastCocSyncAt : null,
  };
}

function parseFamilyClan(raw: unknown): FamilyClan | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (
    !("id" in raw) ||
    typeof raw.id !== "string" ||
    !("homeClan" in raw) ||
    typeof raw.homeClan !== "string" ||
    !("name" in raw) ||
    typeof raw.name !== "string" ||
    !("tag" in raw) ||
    typeof raw.tag !== "string" ||
    !("members" in raw) ||
    typeof raw.members !== "number" ||
    !("contact" in raw) ||
    typeof raw.contact !== "string"
  ) {
    return null;
  }

  return {
    id: raw.id,
    slug: "slug" in raw && typeof raw.slug === "string" ? raw.slug : raw.id,
    homeClanId: "homeClanId" in raw && typeof raw.homeClanId === "string" ? raw.homeClanId : null,
    homeClan: raw.homeClan,
    name: raw.name,
    tag: raw.tag,
    members: raw.members,
    clanLevel: "clanLevel" in raw && typeof raw.clanLevel === "number" ? raw.clanLevel : null,
    warLeague: "warLeague" in raw && typeof raw.warLeague === "string" ? raw.warLeague : null,
    badgeUrl: "badgeUrl" in raw && typeof raw.badgeUrl === "string" ? raw.badgeUrl : null,
    contact: raw.contact,
    discordUrl: "discordUrl" in raw && typeof raw.discordUrl === "string" ? raw.discordUrl : null,
    notes: "notes" in raw && typeof raw.notes === "string" ? raw.notes : "",
    lastCocSyncAt:
      "lastCocSyncAt" in raw && typeof raw.lastCocSyncAt === "string" ? raw.lastCocSyncAt : null,
  };
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "message" in data) {
      if (typeof data.message === "string") {
        return data.message;
      }
      if (Array.isArray(data.message)) {
        return data.message.join(", ");
      }
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function buildInGameClanUrl(tag: string): string {
  const bare = tag.trim().toUpperCase().replace(/^#+/, "");
  return `https://link.clashofclans.com/en?action=OpenClanProfile&tag=${encodeURIComponent(bare)}`;
}

const FALLBACK_CLANS: Array<ClanSummary> = [
  {
    id: "fallback-argon",
    slug: "reddit-argon",
    name: "Reddit Argon",
    tag: "#2CVLP0P0",
    category: "Competitive War",
    leader: "Lavi",
    members: 44,
    clanLevel: null,
    description: null,
    warLeague: null,
    capitalLeague: null,
    badgeUrl: null,
    warWins: null,
    warLosses: null,
    warTies: null,
    warWinStreak: null,
    isWarLogPublic: null,
    warFrequency: null,
    requiredTownHallLevel: null,
    requiredTrophies: null,
    status: "contact",
    hasFamily: false,
    notes: "Required: TH12: 50/50/20 TH13: 65/65/40 TH14: 70/70/50/20.",
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/redditargon" }],
    lastCocSyncAt: null,
  },
  {
    id: "fallback-zen",
    slug: "reddit-zen",
    name: "Reddit Zen",
    tag: "#22J8ULLL",
    category: "Competitive War",
    leader: "Knight",
    members: 45,
    clanLevel: null,
    description: null,
    warLeague: null,
    capitalLeague: null,
    badgeUrl: null,
    warWins: null,
    warLosses: null,
    warTies: null,
    warWinStreak: null,
    isWarLogPublic: null,
    warFrequency: null,
    requiredTownHallLevel: null,
    requiredTrophies: null,
    status: "contact",
    hasFamily: true,
    notes: "Max and Top performing TH16s only. Apply on Discord.",
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/ClanZen" }],
    lastCocSyncAt: null,
  },
  {
    id: "fallback-lethal",
    slug: "lethal-demise",
    name: "Lethal Demise",
    tag: "#9QJJU9J8",
    category: "Competitive War",
    leader: "MyDanes",
    members: 47,
    clanLevel: null,
    description: null,
    warLeague: null,
    capitalLeague: null,
    badgeUrl: null,
    warWins: null,
    warLosses: null,
    warTies: null,
    warWinStreak: null,
    isWarLogPublic: null,
    warFrequency: null,
    requiredTownHallLevel: null,
    requiredTrophies: null,
    status: "open",
    hasFamily: true,
    notes: "Accepting TH15+. Recently coming off a 115 win streak.",
    socials: [],
    lastCocSyncAt: null,
  },
];

const FALLBACK_FAMILY_CLANS: Array<FamilyClan> = [
  {
    id: "fallback-zen-dynasty",
    slug: "zen-dynasty",
    homeClanId: "fallback-zen",
    homeClan: "Reddit Zen",
    name: "Zen Dynasty",
    tag: "#2QLL9LOJO",
    members: 39,
    clanLevel: null,
    warLeague: null,
    badgeUrl: null,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "Progressing TH16s. Apply on Discord.",
    lastCocSyncAt: null,
  },
];

export const useClansStore = defineStore("clans", () => {
  const clans = ref<Array<ClanSummary>>(FALLBACK_CLANS);
  const familyClans = ref<Array<FamilyClan>>(FALLBACK_FAMILY_CLANS);
  const lastUpdated = ref("2026-11-08");
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<string | null>(null);

  const verifiedCount = computed(() => clans.value.length);
  const categoryCount = computed(() => CLAN_CATEGORIES.length);
  const familyClanCount = computed(() => familyClans.value.length);
  const openCount = computed(() => clans.value.filter((clan) => clan.status === "open").length);

  const countByCategory = computed(() => {
    const counts: Record<ClanCategory, number> = {
      Tournament: 0,
      "Competitive War": 0,
      Social: 0,
      "Clan Focused": 0,
      "War Farm": 0,
    };
    for (const clan of clans.value) {
      counts[clan.category] += 1;
    }
    return counts;
  });

  async function fetchDirectory(force = false): Promise<void> {
    if (loaded.value && !force) {
      return;
    }
    loading.value = true;
    error.value = null;
    try {
      const response = await fetch(`${API_BASE}/clans`, { credentials: "include" });
      if (!response.ok) {
        error.value = await readErrorMessage(response, "Unable to load clan directory from API.");
        return;
      }
      const data: unknown = await response.json();
      if (typeof data === "object" && data !== null) {
        if ("clans" in data && Array.isArray(data.clans)) {
          clans.value = data.clans
            .map(parseClan)
            .filter((item): item is ClanSummary => item !== null);
        }
        if ("familyClans" in data && Array.isArray(data.familyClans)) {
          familyClans.value = data.familyClans
            .map(parseFamilyClan)
            .filter((item): item is FamilyClan => item !== null);
        }
        if ("lastUpdated" in data && typeof data.lastUpdated === "string") {
          lastUpdated.value = data.lastUpdated;
        }
        loaded.value = true;
      }
    } catch {
      error.value = "API unreachable — showing cached directory snapshot.";
    } finally {
      loading.value = false;
    }
  }

  async function createClan(payload: ClanMutationPayload): Promise<ClanSummary> {
    const response = await fetch(`${API_BASE}/admin/clans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to create clan."));
    }
    const created = parseClan(await response.json());
    if (!created) {
      throw new Error("Invalid clan response from API.");
    }
    clans.value.push(created);
    return created;
  }

  async function updateClan(id: string, patch: Partial<ClanMutationPayload>): Promise<ClanSummary> {
    const response = await fetch(`${API_BASE}/admin/clans/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to update clan."));
    }
    const updated = parseClan(await response.json());
    if (!updated) {
      throw new Error("Invalid clan response from API.");
    }
    const idx = clans.value.findIndex((item) => item.id === id);
    if (idx >= 0) {
      clans.value[idx] = updated;
    }
    return updated;
  }

  async function deleteClan(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/admin/clans/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to delete clan."));
    }
    clans.value = clans.value.filter((item) => item.id !== id);
  }

  async function createFamilyClan(payload: FamilyClanMutationPayload): Promise<FamilyClan> {
    const response = await fetch(`${API_BASE}/admin/family-clans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to create family clan."));
    }
    const created = parseFamilyClan(await response.json());
    if (!created) {
      throw new Error("Invalid family clan response from API.");
    }
    familyClans.value.push(created);
    return created;
  }

  async function updateFamilyClan(
    id: string,
    patch: Partial<FamilyClanMutationPayload>,
  ): Promise<FamilyClan> {
    const response = await fetch(`${API_BASE}/admin/family-clans/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to update family clan."));
    }
    const updated = parseFamilyClan(await response.json());
    if (!updated) {
      throw new Error("Invalid family clan response from API.");
    }
    const idx = familyClans.value.findIndex((item) => item.id === id);
    if (idx >= 0) {
      familyClans.value[idx] = updated;
    }
    return updated;
  }

  async function deleteFamilyClan(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/admin/family-clans/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to delete family clan."));
    }
    familyClans.value = familyClans.value.filter((item) => item.id !== id);
  }

  async function fetchClanBySlug(
    slug: string,
  ): Promise<{ clan: ClanSummary; familyClans: Array<FamilyClan> } | null> {
    try {
      const response = await fetch(`${API_BASE}/clans/${encodeURIComponent(slug)}`, {
        credentials: "include",
      });
      if (response.status === 404) {
        return null;
      }
      if (response.ok) {
        const data: unknown = await response.json();
        if (typeof data === "object" && data !== null && "clan" in data) {
          const parsedClan = parseClan(data.clan);
          if (parsedClan) {
            const parsedFamily =
              "familyClans" in data && Array.isArray(data.familyClans)
                ? data.familyClans
                    .map(parseFamilyClan)
                    .filter((item): item is FamilyClan => item !== null)
                : [];
            return { clan: parsedClan, familyClans: parsedFamily };
          }
        }
      }
    } catch {
      // Fallback to local store snapshot below when API is unreachable
    }

    if (!loaded.value) {
      await fetchDirectory();
    }
    const localClan = clans.value.find((item) => item.slug === slug);
    if (!localClan) {
      return null;
    }
    const localFamily = familyClans.value.filter(
      (item) =>
        item.homeClanId === localClan.id ||
        item.homeClan.toLowerCase() === localClan.name.toLowerCase(),
    );
    return { clan: localClan, familyClans: localFamily };
  }

  return {
    clans,
    familyClans,
    lastUpdated,
    loading,
    loaded,
    error,
    categories: CLAN_CATEGORIES,
    verifiedCount,
    categoryCount,
    familyClanCount,
    openCount,
    countByCategory,
    fetchDirectory,
    fetchClanBySlug,
    createClan,
    updateClan,
    deleteClan,
    createFamilyClan,
    updateFamilyClan,
    deleteFamilyClan,
  };
});
