import { describe, expect, it, afterEach } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import { nextTick } from "vue";
import SiteHeader from "../layout/SiteHeader.vue";

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: { template: "<div>Home</div>" } },
      { path: "/clans", component: { template: "<div>Clans</div>" } },
      { path: "/wiki", component: { template: "<div>Wiki</div>" } },
      { path: "/wiki/rules", component: { template: "<div>Rules</div>" } },
    ],
  });
}

describe("SiteHeader", () => {
  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("renders wordmark and primary navigation links", async () => {
    const router = createTestRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(SiteHeader, {
      global: { plugins: [router] },
    });

    expect(wrapper.text()).toContain("RCS CLANS");
    const desktopLinks = wrapper.findAll(".desktop-nav .nav-link");
    expect(desktopLinks.map((link) => link.find(".nav-text-top").text())).toEqual([
      "Home",
      "Clans",
      "Wiki",
      "Rules",
    ]);

    const duplicateLabels = wrapper.findAll(".desktop-nav .nav-text-bottom");
    expect(duplicateLabels.length).toBe(4);
    for (const label of duplicateLabels) {
      expect(label.attributes("aria-hidden")).toBe("true");
    }

    wrapper.unmount();
  });

  it("toggles mobile drawer, locks body scroll, and closes on Escape", async () => {
    const router = createTestRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(SiteHeader, {
      attachTo: document.body,
      global: { plugins: [router] },
    });

    const hamburger = wrapper.find("button.hamburger");
    expect(hamburger.attributes("aria-expanded")).toBe("false");
    expect(wrapper.find("#mobile-nav-drawer").exists()).toBe(false);

    await hamburger.trigger("click");
    await nextTick();

    expect(hamburger.attributes("aria-expanded")).toBe("true");
    const drawer = wrapper.find("#mobile-nav-drawer");
    expect(drawer.exists()).toBe(true);
    expect(drawer.attributes("role")).toBe("dialog");
    expect(drawer.attributes("aria-modal")).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();

    expect(hamburger.attributes("aria-expanded")).toBe("false");
    expect(wrapper.find("#mobile-nav-drawer").exists()).toBe(false);
    expect(document.body.style.overflow).toBe("");

    wrapper.unmount();
  });

  it("closes mobile drawer on route navigation", async () => {
    const router = createTestRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(SiteHeader, {
      global: { plugins: [router] },
    });

    await wrapper.find("button.hamburger").trigger("click");
    await nextTick();
    expect(wrapper.find("#mobile-nav-drawer").exists()).toBe(true);

    await router.push("/clans");
    await nextTick();

    expect(wrapper.find("#mobile-nav-drawer").exists()).toBe(false);
    expect(document.body.style.overflow).toBe("");

    wrapper.unmount();
  });
});
