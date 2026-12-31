import { nextTick } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import PublicLayout from "@/layouts/PublicLayout.vue";
import AdminLayout from "@/layouts/AdminLayout.vue";
import HomeView from "@/views/HomeView.vue";
import { isWikiPageSlug } from "@/seo/site";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return { el: to.hash, behavior: "smooth" };
    }
    return { top: 0 };
  },
  routes: [
    {
      path: "/",
      component: PublicLayout,
      children: [
        {
          path: "",
          name: "home",
          component: HomeView,
        },
        {
          path: "clans",
          name: "clans",
          component: () => import("@/views/ClansView.vue"),
        },
        {
          path: "wiki",
          name: "wiki",
          redirect: "/wiki/rules",
        },
        {
          path: "wiki/:page",
          name: "wiki-page",
          component: () => import("@/views/WikiView.vue"),
          beforeEnter: (to) => {
            const slug = typeof to.params.page === "string" ? to.params.page : "";
            if (isWikiPageSlug(slug)) {
              return true;
            }
            return {
              name: "not-found",
              params: { pathMatch: to.path.slice(1).split("/") },
              query: to.query,
              hash: to.hash,
            };
          },
        },
        {
          path: ":pathMatch(.*)*",
          name: "not-found",
          component: () => import("@/views/NotFoundView.vue"),
        },
      ],
    },
    {
      path: "/admin/login",
      name: "admin-login",
      component: () => import("@/views/admin/AdminLoginView.vue"),
      meta: { title: "Moderator Sign In" },
    },
    {
      path: "/admin",
      component: AdminLayout,
      meta: { requiresAdmin: true },
      children: [
        {
          path: "",
          name: "admin-overview",
          component: () => import("@/views/admin/AdminOverviewView.vue"),
          meta: { title: "Overview" },
        },
        {
          path: "clans",
          name: "admin-clans",
          component: () => import("@/views/admin/AdminClansView.vue"),
          meta: { title: "Clans" },
        },
        {
          path: "family-clans",
          name: "admin-family-clans",
          component: () => import("@/views/admin/AdminFamilyClansView.vue"),
          meta: { title: "Family clans" },
        },
        {
          path: "wiki",
          name: "admin-wiki",
          component: () => import("@/views/admin/AdminWikiView.vue"),
          meta: { title: "Wiki pages" },
        },
        {
          path: "sync",
          name: "admin-sync",
          component: () => import("@/views/admin/AdminSyncView.vue"),
          meta: { title: "Sync" },
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  if (!to.matched.some((record) => record.meta.requiresAdmin)) {
    return true;
  }

  const authStore = useAuthStore();
  if (!authStore.initialized) {
    await authStore.fetchSession();
  }

  if (!authStore.isAuthenticated) {
    return { path: "/admin/login" };
  }

  if (!authStore.isAdmin) {
    return { path: "/admin/login", query: { error: "forbidden" } };
  }

  return true;
});

router.afterEach(async (to, from) => {
  // Move focus to main heading on client-side navigation (skip initial load)
  if (from.matched.length > 0 && to.path !== from.path) {
    await nextTick();
    const heading = document.querySelector<HTMLElement>("main h1, #main-content");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) {
        heading.setAttribute("tabindex", "-1");
      }
      heading.focus({ preventScroll: true });
    }
  }
});

export default router;
