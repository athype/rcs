import { computed, ref } from "vue";
import { defineStore } from "pinia";

export type RecruitmentStatus = "open" | "contact" | "closed";

export type ClanCategory =
  | "Tournament"
  | "Competitive War"
  | "Social"
  | "Clan Focused"
  | "War Farm";

export interface ClanSummary {
  id: string;
  name: string;
  tag: string;
  category: ClanCategory;
  leader: string;
  members: number;
  status: RecruitmentStatus;
  hasFamily: boolean;
  notes: string;
  discordUrl?: string;
}

export interface FamilyClan {
  id: string;
  homeClan: string;
  name: string;
  tag: string;
  members: number;
  contact: string;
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

const INITIAL_CLANS: Array<ClanSummary> = [
  {
    id: "reddit-alpha",
    name: "Reddit Alpha",
    tag: "#2ABC1234",
    category: "Tournament",
    leader: "u/alpha_lead",
    members: 48,
    status: "open",
    hasFamily: true,
    notes: "Sample scaffold entry. TH15+ competitive roster with weekly friendly wars.",
    discordUrl: "https://discord.gg/rcs",
  },
  {
    id: "reddit-bravo",
    name: "Reddit Bravo",
    tag: "#9DEF5678",
    category: "Competitive War",
    leader: "u/bravo_lead",
    members: 46,
    status: "contact",
    hasFamily: true,
    notes: "Sample scaffold entry. Back-to-back wars, Discord required for war planning.",
    discordUrl: "https://discord.gg/rcs",
  },
  {
    id: "reddit-charlie",
    name: "Reddit Charlie",
    tag: "#8GHI9012",
    category: "Social",
    leader: "u/charlie_lead",
    members: 50,
    status: "closed",
    hasFamily: false,
    notes: "Sample scaffold entry. Currently full; check back after next CWL season.",
  },
  {
    id: "reddit-delta",
    name: "Reddit Delta",
    tag: "#7JKL3456",
    category: "Clan Focused",
    leader: "u/delta_lead",
    members: 42,
    status: "open",
    hasFamily: false,
    notes: "Sample scaffold entry. Capital Peak maxing focus with relaxed optional wars.",
    discordUrl: "https://discord.gg/rcs",
  },
  {
    id: "reddit-echo",
    name: "Reddit Echo",
    tag: "#6MNO7890",
    category: "War Farm",
    leader: "u/echo_lead",
    members: 49,
    status: "contact",
    hasFamily: true,
    notes: "Sample scaffold entry. Synced FWA war spins; contact leadership before joining.",
  },
];

const INITIAL_FAMILY_CLANS: Array<FamilyClan> = [
  {
    id: "alpha-mini",
    homeClan: "Reddit Alpha",
    name: "Alpha Academy",
    tag: "#2XYZ1111",
    members: 38,
    contact: "u/alpha_mini",
    notes: "Sample scaffold entry. Feeder and CWL overflow roster for Reddit Alpha.",
  },
  {
    id: "bravo-cwl",
    homeClan: "Reddit Bravo",
    name: "Bravo Reserves",
    tag: "#9XYZ2222",
    members: 31,
    contact: "u/bravo_lead",
    notes: "Sample scaffold entry. Hero-down war clan and secondary CWL group.",
  },
  {
    id: "echo-2",
    homeClan: "Reddit Echo",
    name: "Echo Farm II",
    tag: "#6XYZ3333",
    members: 44,
    contact: "u/echo_lead",
    notes: "Sample scaffold entry. Secondary synced war-farming clan.",
  },
];

export const useClansStore = defineStore("clans", () => {
  const clans = ref<Array<ClanSummary>>(INITIAL_CLANS);
  const familyClans = ref<Array<FamilyClan>>(INITIAL_FAMILY_CLANS);
  const lastUpdated = ref("2026-12-29");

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

  return {
    clans,
    familyClans,
    lastUpdated,
    categories: CLAN_CATEGORIES,
    verifiedCount,
    categoryCount,
    familyClanCount,
    openCount,
    countByCategory,
  };
});
