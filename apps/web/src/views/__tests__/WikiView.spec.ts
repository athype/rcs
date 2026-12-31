import { createPinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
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
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it("renders sanitized live markdown from /api/wiki", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          pages: [
            {
              id: "w1",
              slug: "rules",
              redditSlug: "official_reddit_clan_system",
              title: "Live Rules Page",
              eyebrow: "Database Wiki",
              markdown:
                '## Live Heading\n\nUpdated from Admin <script>alert("bad")</script>\n\n<!-- RCS_CLAN_TABLES -->\n\n## After Tables',
              revisedBy: "live_mod",
              lastRevisedAt: "2026-12-31T08:00:00.000Z",
              pendingSync: false,
              lastSyncedAt: null,
              lastSyncRevision: null,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const router = createTestRouter();
    await router.push("/wiki/rules");
    await router.isReady();

    const wrapper = mount(WikiView, {
      global: { plugins: [router, createPinia()] },
    });

    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain("Live Rules Page");
    expect(text).toContain("Live Heading");
    expect(text).toContain("Updated from Admin");
    expect(text).toContain("After Tables");
    expect(text).toContain("live_mod");
    expect(text).toContain("2026-12-31");
    expect(wrapper.html()).not.toContain("<script>");

    wrapper.unmount();
  });
});
