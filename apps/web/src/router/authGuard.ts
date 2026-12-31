import type { RouteLocationRaw, RouteMeta, RouteRecordName } from "vue-router";
import type { SessionUser } from "@/stores/auth";

export interface AdminGuardTarget {
  name?: RouteRecordName | null;
  matched: Array<{ meta: RouteMeta }>;
}

export interface AuthGuardStore {
  initialized: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  fetchSession: () => Promise<SessionUser | null>;
}

export async function adminAuthGuard(
  to: AdminGuardTarget,
  authStore: AuthGuardStore,
): Promise<boolean | RouteLocationRaw> {
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin);
  const isAdminLogin = to.name === "admin-login";

  if (!requiresAdmin && !isAdminLogin) {
    return true;
  }

  if (!authStore.initialized) {
    await authStore.fetchSession();
  }

  if (isAdminLogin) {
    if (authStore.isAuthenticated && authStore.isAdmin) {
      return { path: "/admin" };
    }
    return true;
  }

  if (!authStore.isAuthenticated) {
    return { path: "/admin/login" };
  }

  if (!authStore.isAdmin) {
    return { path: "/admin/login", query: { error: "forbidden" } };
  }

  return true;
}
