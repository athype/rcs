import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import AdminClansView from "../admin/AdminClansView.vue";

describe("AdminClansView", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          clans: [
            {
              id: "c1",
              slug: "reddit-zen",
              name: "Reddit Zen",
              tag: "#22J8ULLL",
              category: "Competitive War",
              leader: "Knight",
              members: 45,
              clanLevel: 25,
              warLeague: "Champion League III",
              badgeUrl: null,
              status: "contact",
              hasFamily: true,
              notes: "Apply on Discord",
              socials: [],
              lastCocSyncAt: null,
            },
          ],
          familyClans: [],
          lastUpdated: "2026-12-30",
        }),
        { status: 200 },
      ),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders clans table and opens edit drawer with dirty-state bar", async () => {
    const wrapper = mount(AdminClansView);
    await nextTick();
    await nextTick();

    expect(wrapper.text()).toContain("Reddit Zen");
    expect(wrapper.text()).toContain("#22J8ULLL");

    await wrapper.find("tbody button").trigger("click");
    await nextTick();

    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("Edit clan");
    expect(wrapper.text()).toContain("No changes");

    wrapper.unmount();
  });
});
