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

  it("opens revision history and restores an older snapshot", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const wikiStore = useWikiStore();
    const page = {
      id: "wiki-rules",
      slug: "rules",
      redditSlug: "official_reddit_clan_system",
      title: "Official Clan System & Rules",
      eyebrow: "r/RedditClanSystem Wiki",
      markdown: "## Current\n\nCurrent content",
      revisedBy: "moderator",
      lastRevisedAt: "2026-12-31T12:00:00.000Z",
      pendingSync: false,
      lastSyncedAt: null,
      lastSyncRevision: null,
    };
    const summaries = [
      {
        id: "rev-2",
        title: "Official Clan System & Rules",
        eyebrow: "r/RedditClanSystem Wiki",
        revisedBy: "moderator",
        lastRevisedAt: "2026-12-31T12:00:00.000Z",
        createdAt: "2026-12-31T12:00:00.000Z",
      },
      {
        id: "rev-1",
        title: "Official Clan System & Rules",
        eyebrow: "r/RedditClanSystem Wiki",
        revisedBy: "clashingdofd",
        lastRevisedAt: "2026-11-08T22:13:40.000Z",
        createdAt: "2026-12-31T12:00:00.000Z",
      },
    ];
    wikiStore.$patch({ pages: [page], loaded: true });
    vi.spyOn(wikiStore, "fetchPages").mockResolvedValue(undefined);
    const fetchRevisionsSpy = vi.spyOn(wikiStore, "fetchRevisions").mockResolvedValue(summaries);
    vi.spyOn(wikiStore, "fetchRevision").mockImplementation(async (_slug, id) => {
      if (id === "rev-1") {
        return {
          ...summaries[1]!,
          markdown: "## Old heading\n\nOld content",
        };
      }
      return {
        ...summaries[0]!,
        markdown: "## Current\n\nCurrent content",
      };
    });
    const restoreSpy = vi.spyOn(wikiStore, "restoreRevision").mockResolvedValue({
      ...page,
      markdown: "## Old heading\n\nOld content",
      revisedBy: "moderator",
      pendingSync: true,
    });

    const wrapper = mount(AdminWikiView, { global: { plugins: [pinia] } });
    await flushPromises();

    const historyButton = wrapper
      .findAll("button")
      .find((button) => button.text().trim() === "History");
    expect(historyButton).toBeDefined();
    await historyButton?.trigger("click");
    await flushPromises();

    expect(fetchRevisionsSpy).toHaveBeenCalledWith("rules");
    expect(wrapper.text()).toContain("History · Official Clan System & Rules");
    expect(wrapper.text()).toContain("Latest saved version");

    const oldRevisionButton = wrapper
      .findAll(".revision-item")
      .find((button) => button.text().includes("clashingdofd"));
    expect(oldRevisionButton).toBeDefined();
    await oldRevisionButton?.trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("Old content");
    const restoreButton = wrapper
      .findAll("button")
      .find((button) => button.text().includes("Restore this version"));
    expect(restoreButton).toBeDefined();
    await restoreButton?.trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("Restore this revision?");

    const confirmButton = wrapper
      .findAll("button")
      .find((button) => button.text().trim() === "Restore version");
    expect(confirmButton).toBeDefined();
    await confirmButton?.trigger("click");
    await flushPromises();

    expect(restoreSpy).toHaveBeenCalledWith("rules", "rev-1");
    expect(wrapper.text()).toContain('Restored "Official Clan System & Rules" to the public site');
    expect(wrapper.text()).toContain("Reddit wiki sync is pending");

    wrapper.unmount();
  });
});
