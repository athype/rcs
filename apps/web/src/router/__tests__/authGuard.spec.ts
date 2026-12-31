import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { adminAuthGuard } from "../authGuard";
import type { AdminGuardTarget } from "../authGuard";
import { useAuthStore } from "@/stores/auth";
import type { SessionUser } from "@/stores/auth";

const adminUser: SessionUser = {
  provider: "discord",
  providerAccountId: "u-admin",
  username: "admin_user",
  displayName: "Admin User",
  avatarUrl: null,
  providerRoles: ["role-admin"],
  roles: ["admin", "member"],
  iat: 1,
  exp: 9_999_999_999,
};

const memberUser: SessionUser = {
  ...adminUser,
  providerAccountId: "u-member",
  username: "member_user",
  displayName: "Member User",
  providerRoles: [],
  roles: ["member"],
};

function target(kind: "admin" | "login" | "public"): AdminGuardTarget {
  if (kind === "admin") {
    return { name: "admin-overview", matched: [{ meta: { requiresAdmin: true } }] };
  }
  if (kind === "login") {
    return { name: "admin-login", matched: [{ meta: { title: "Moderator Sign In" } }] };
  }
  return { name: "home", matched: [{ meta: {} }] };
}

describe("adminAuthGuard", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows public routes without loading the session", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const authStore = useAuthStore();

    await expect(adminAuthGuard(target("public"), authStore)).resolves.toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("redirects an unauthenticated admin route to login after checking the session", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 }),
      );
    const authStore = useAuthStore();

    await expect(adminAuthGuard(target("admin"), authStore)).resolves.toEqual({
      path: "/admin/login",
    });
    expect(fetchSpy).toHaveBeenCalledWith("/api/auth/me", { credentials: "include" });
    expect(authStore.initialized).toBe(true);
  });

  it("allows an authenticated admin into the admin panel", async () => {
    const authStore = useAuthStore();
    authStore.$patch({ initialized: true, user: adminUser });

    await expect(adminAuthGuard(target("admin"), authStore)).resolves.toBe(true);
  });

  it("redirects an authenticated admin away from the login page", async () => {
    const authStore = useAuthStore();
    authStore.$patch({ initialized: true, user: adminUser });

    await expect(adminAuthGuard(target("login"), authStore)).resolves.toEqual({ path: "/admin" });
  });

  it("redirects an authenticated member to login with a forbidden error", async () => {
    const authStore = useAuthStore();
    authStore.$patch({ initialized: true, user: memberUser });

    await expect(adminAuthGuard(target("admin"), authStore)).resolves.toEqual({
      path: "/admin/login",
      query: { error: "forbidden" },
    });
  });

  it("allows an authenticated member to view the login page error and sign out", async () => {
    const authStore = useAuthStore();
    authStore.$patch({ initialized: true, user: memberUser });

    await expect(adminAuthGuard(target("login"), authStore)).resolves.toBe(true);
  });
});
