import { createPinia, setActivePinia } from "pinia";
import { describe, expect, it } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import SiteFooter from "../layout/SiteFooter.vue";

function createTestRouter() {
  const stub = { template: "<div />" };
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: stub },
      { path: "/clans", component: stub },
      { path: "/wiki", component: stub },
      { path: "/wiki/rules", component: stub },
      { path: "/admin", component: stub },
    ],
  });
}

describe("SiteFooter", () => {
  it("links Admin to the guarded admin panel route", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createTestRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(SiteFooter, {
      global: { plugins: [pinia, router] },
    });

    const adminLink = wrapper.findAll(".footer-links a").find((link) => link.text() === "Admin");
    expect(adminLink).toBeDefined();
    expect(adminLink?.attributes("href")).toBe("/admin");

    wrapper.unmount();
  });
});
