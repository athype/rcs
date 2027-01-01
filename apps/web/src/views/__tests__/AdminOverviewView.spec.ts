import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { useClansStore } from "../../stores/clans";
import { useSyncStore } from "../../stores/sync";
import AdminOverviewView from "../admin/AdminOverviewView.vue";

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/admin", component: AdminOverviewView },
      { path: "/admin/clans", component: { template: "<div>Clans</div>" } },
      { path: "/admin/family-clans", component: { template: "<div>Family</div>" } },
      { path: "/admin/wiki", component: { template: "<div>Wiki</div>" } },
      { path: "/admin/sync", component: { template: "<div>Sync</div>" } },
    ],
  });
}

describe("AdminOverviewView", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders CoC and Reddit sync health pills and summaries", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const clansStore = useClansStore();
    const syncStore = useSyncStore();

    vi.spyOn(clansStore, "fetchDirectory").mockResolvedValue(undefined);
    vi.spyOn(syncStore, "fetchStatus").mockResolvedValue(undefined);
    syncStore.$patch({
      status: {
        coc: {
          configured: true,
          authMode: "keys",
          cronEnabled: true,
          lastRun: {
            status: "success",
            summary: "Updated 76/76 clans via clashofclans.js",
            error: null,
            itemsUpdated: 76,
            createdAt: "2027-01-01T17:00:00.000Z",
          },
        },
        reddit: {
          configured: true,
          subreddit: "RedditClanSystem",
          pendingCount: 2,
          pendingPages: [
            { slug: "rules", redditSlug: "official_reddit_clan_system", title: "Rules" },
          ],
          lastRun: {
            status: "success",
            summary: "Published 1 page to Reddit wiki",
            error: null,
            revision: "rev-1",
            createdAt: "2027-01-01T15:00:00.000Z",
          },
          previewMarkdown: "",
        },
        recentRuns: [],
      },
    });

    const router = createTestRouter();
    await router.push("/admin");
    await router.isReady();

    const wrapper = mount(AdminOverviewView, {
      global: { plugins: [pinia, router] },
    });
    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain("Clash of Clans API");
    expect(text).toContain("Healthy");
    expect(text).toContain("Auto every 30m");
    expect(text).toContain("Updated 76/76 clans via clashofclans.js");
    expect(text).toContain("Reddit Wiki Sync");
    expect(text).toContain("2 pending");
    expect(text).toContain("Published 1 page to Reddit wiki");

    wrapper.unmount();
  });
});
