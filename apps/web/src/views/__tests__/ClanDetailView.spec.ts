import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { useClansStore } from "../../stores/clans";
import type { ClanSummary, FamilyClan } from "../../stores/clans";
import ClanDetailView from "../ClanDetailView.vue";

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/clans", component: { template: "<div>Directory</div>" } },
      { path: "/clans/:slug", component: ClanDetailView },
      { path: "/wiki/rules", component: { template: "<div>Rules</div>" } },
    ],
  });
}

function buildClan(overrides: Partial<ClanSummary> = {}): ClanSummary {
  return {
    id: "c1",
    slug: "reddit-zen",
    name: "Reddit Zen",
    tag: "#22J8ULLL",
    category: "Competitive War",
    leader: "Knight",
    members: 46,
    clanLevel: 25,
    description: "In-game clan motto from Supercell API.",
    warLeague: "Champion League III",
    capitalLeague: "Titan League I",
    badgeUrl: "https://example.com/zen-badge.png",
    warWins: 512,
    warLosses: 140,
    warTies: 12,
    warWinStreak: 7,
    isWarLogPublic: true,
    warFrequency: "always",
    requiredTownHallLevel: 16,
    requiredTrophies: 3200,
    status: "open",
    hasFamily: true,
    notes: "Apply via Discord.",
    socials: [{ label: "Discord", href: "https://discord.gg/mQ3u9cps3G" }],
    lastCocSyncAt: "2027-01-01T12:30:00.000Z",
    ...overrides,
  };
}

function buildFamilyClan(): FamilyClan {
  return {
    id: "f1",
    slug: "zen-dynasty",
    homeClanId: "c1",
    homeClan: "Reddit Zen",
    name: "Zen Dynasty",
    tag: "#2QLL9LOJO",
    members: 42,
    clanLevel: 20,
    warLeague: "Master League I",
    badgeUrl: "https://example.com/dynasty-badge.png",
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "Progressing TH16s.",
    lastCocSyncAt: "2027-01-01T12:30:00.000Z",
  };
}

describe("ClanDetailView", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders rich Clash of Clans stats, in-game description, and family clan badges", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const clansStore = useClansStore();
    vi.spyOn(clansStore, "fetchClanBySlug").mockResolvedValue({
      clan: buildClan(),
      familyClans: [buildFamilyClan()],
    });

    const router = createTestRouter();
    await router.push("/clans/reddit-zen");
    await router.isReady();

    const wrapper = mount(ClanDetailView, {
      global: { plugins: [pinia, router] },
    });
    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain("Live Clash of Clans stats");
    expect(text).toContain("512W – 140L – 12T");
    expect(text).toContain("Public war log");
    expect(text).toContain("7");
    expect(text).toContain("Wars: Always");
    expect(text).toContain("Titan League I");
    expect(text).toContain("TH 16+");
    expect(text).toContain("3,200 trophies");
    expect(text).toContain("In-game clan description");
    expect(text).toContain("In-game clan motto from Supercell API.");
    expect(text).toContain("Zen Dynasty");
    expect(text).toContain("Lv 20");
    expect(text).toContain("Master League I");
    expect(wrapper.find('img[src="https://example.com/dynasty-badge.png"]').exists()).toBe(true);

    wrapper.unmount();
  });

  it("handles private war logs cleanly", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const clansStore = useClansStore();
    vi.spyOn(clansStore, "fetchClanBySlug").mockResolvedValue({
      clan: buildClan({
        isWarLogPublic: false,
        warLosses: null,
        warTies: null,
        warWins: 300,
        warFrequency: "moreThanOncePerWeek",
        requiredTownHallLevel: null,
        requiredTrophies: 0,
      }),
      familyClans: [],
    });

    const router = createTestRouter();
    await router.push("/clans/reddit-zen");
    await router.isReady();

    const wrapper = mount(ClanDetailView, {
      global: { plugins: [pinia, router] },
    });
    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain("300 wins");
    expect(text).toContain("Private war log");
    expect(text).toContain("Wars: 2+ / week");
    expect(text).toContain("None listed");

    wrapper.unmount();
  });
});
