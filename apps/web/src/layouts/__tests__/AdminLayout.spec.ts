import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import AdminLayout from "../AdminLayout.vue";
import { useAuthStore } from "@/stores/auth";

function createTestRouter() {
  const stub = { template: "<div />" };
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: stub },
      { path: "/admin", component: stub },
      { path: "/admin/login", component: stub },
    ],
  });
}

describe("AdminLayout", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("signs out from the admin sidebar", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createTestRouter();
    await router.push("/admin");
    await router.isReady();
    const authStore = useAuthStore();
    const logoutSpy = vi.spyOn(authStore, "logout").mockResolvedValue(undefined);

    const wrapper = mount(AdminLayout, {
      global: { plugins: [pinia, router] },
    });

    const signOutButton = wrapper.find(".sidebar-signout");
    expect(signOutButton.exists()).toBe(true);
    await signOutButton.trigger("click");
    await flushPromises();

    expect(logoutSpy).toHaveBeenCalled();
    expect(router.currentRoute.value.path).toBe("/admin/login");

    wrapper.unmount();
  });
});
