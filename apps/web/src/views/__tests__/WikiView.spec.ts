import { createPinia, setActivePinia } from "pinia";
import { describe, expect, it } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { useWikiStore } from "../../stores/wiki";
import WikiView from "../WikiView.vue";

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/clans", component: { template: "<div>Clans</div>" } },
      { path: "/wiki", component: WikiView },
      { path: "/wiki/:page", component: WikiView },
    ],
  });
}

describe("WikiView", () => {
  it("renders the official RCS rules, password, and Discord invite", async () => {
    const router = createTestRouter();
    await router.push("/wiki/rules");
    await router.isReady();

    const wrapper = mount(WikiView, {
      global: { plugins: [router, createPinia()] },
    });

    const text = wrapper.text();
    expect(text).toContain("1. The Reddit Clan System");
    expect(text).toContain("2. Clan Rules");
    expect(text).toContain("Clan Leader Agreement");
    expect(text).toContain("fox");
    expect(wrapper.find('a[href="https://discord.gg/X8U9XjD"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://supercell.com/en/terms-of-service/"]').exists()).toBe(
      true,
    );
    expect(wrapper.text()).toContain("2026-11-08");

    wrapper.unmount();
  });

  it("renders the prospective clans guide", async () => {
    const router = createTestRouter();
    await router.push("/wiki/prospective-clans");
    await router.isReady();

    const wrapper = mount(WikiView, {
      global: { plugins: [router, createPinia()] },
    });

    const text = wrapper.text();
    expect(text).toContain("Step One: The Preliminary Requirements");
    expect(text).toContain("Step Three: Verification");
    expect(text).toContain("2025-02-19");

    wrapper.unmount();
  });

  it("renders the promoted leaders guide", async () => {
    const router = createTestRouter();
    await router.push("/wiki/promoted-leaders");
    await router.isReady();

    const wrapper = mount(WikiView, {
      global: { plugins: [router, createPinia()] },
    });

    const text = wrapper.text();
    expect(text).toContain("If you were promoted to lead a Reddit clan");
    expect(wrapper.find('a[href="https://discord.gg/X8U9XjD"]').exists()).toBe(true);
    expect(text).toContain("2018-01-17");

    wrapper.unmount();
  });

  it("renders stored wiki markdown when the database has the page", async () => {
    const router = createTestRouter();
    await router.push("/wiki/rules");
    await router.isReady();

    const pinia = createPinia();
    setActivePinia(pinia);
    const wikiStore = useWikiStore();
    wikiStore.$patch({
      loaded: true,
      pages: [
        {
          id: "page-rules",
          slug: "rules",
          redditSlug: "official_reddit_clan_system",
          title: "Stored Rules Title",
          eyebrow: "Stored Eyebrow",
          markdown:
            "# Stored Rules Title\n\n## Stored Rules Section\n\nThis comes from **Postgres**.\n\n<!-- RCS_CLAN_TABLES -->",
          revisedBy: "db-moderator",
          lastRevisedAt: "2026-12-30T10:00:00.000Z",
          pendingSync: false,
          lastSyncedAt: null,
          lastSyncRevision: null,
        },
      ],
    });

    const wrapper = mount(WikiView, {
      global: { plugins: [router, pinia] },
    });
    await nextTick();

    const text = wrapper.text();
    expect(text).toContain("Stored Rules Title");
    expect(text).toContain("Stored Eyebrow");
    expect(text).toContain("This comes from Postgres.");
    expect(text).not.toContain("2. Clan Rules");
    expect(text).toContain("db-moderator");
    expect(text).toContain("2026-12-30");
    expect(wrapper.find(".wiki-markdown h2").text()).toBe("Stored Rules Section");
    expect(wrapper.find(".wiki-markdown strong").text()).toBe("Postgres");
    expect(
      wrapper.find(".wiki-sidebar .wiki-anchor-link[href='#stored-rules-section']").exists(),
    ).toBe(true);
    expect(wrapper.find('a[href="/clans"]').exists()).toBe(true);
    expect(wrapper.find(".wiki-source-link").attributes("href")).toBe(
      "https://www.reddit.com/r/RedditClanSystem/wiki/official_reddit_clan_system/",
    );

    wrapper.unmount();
  });
});
