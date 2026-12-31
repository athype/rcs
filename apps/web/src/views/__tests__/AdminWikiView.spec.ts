import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, mount } from "@vue/test-utils";
import { useWikiStore } from "../../stores/wiki";
import AdminWikiView from "../admin/AdminWikiView.vue";

describe("AdminWikiView", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows live site and pending Reddit sync status with marker help", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const wikiStore = useWikiStore();
    const page = {
      id: "wiki-rules",
      slug: "rules",
      redditSlug: "official_reddit_clan_system",
      title: "Official Clan System & Rules",
      eyebrow: "r/RedditClanSystem Wiki",
      markdown: "## 1. The Reddit Clan System\n\nContent",
      revisedBy: "moderator",
      lastRevisedAt: "2026-12-31T10:00:00.000Z",
      pendingSync: true,
      lastSyncedAt: null,
      lastSyncRevision: null,
    };
    wikiStore.$patch({ pages: [page], loaded: true });
    vi.spyOn(wikiStore, "fetchPages").mockResolvedValue(undefined);
    const updateSpy = vi
      .spyOn(wikiStore, "updatePage")
      .mockResolvedValue({ ...page, pendingSync: true });

    const wrapper = mount(AdminWikiView, { global: { plugins: [pinia] } });
    await flushPromises();

    expect(wrapper.text()).toContain("RCS_CLAN_TABLES");
    expect(wrapper.text()).toContain("clan directory link");
    expect(wrapper.text()).toContain("Live on site");
    expect(wrapper.text()).toContain("Reddit sync pending");

    await wrapper.find("textarea").setValue("Updated markdown");
    await wrapper.find("button.btn-primary").trigger("click");
    await flushPromises();

    expect(updateSpy).toHaveBeenCalled();
    expect(wrapper.text()).toContain("to the public site");
    expect(wrapper.text()).toContain("Reddit wiki sync is pending");

    wrapper.unmount();
  });
});
