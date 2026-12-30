import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { useAuthStore } from "../auth";

describe("useAuthStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches enabled providers from the backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          providers: [
            { id: "discord", label: "Discord", enabled: true },
            { id: "reddit", label: "Reddit", enabled: false },
          ],
        }),
        { status: 200 },
      ),
    );

    const store = useAuthStore();
    await store.fetchProviders();

    expect(store.enabledProviders).toEqual([{ id: "discord", label: "Discord", enabled: true }]);
  });

  it("fetches session and computes isAdmin", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: {
            provider: "discord",
            providerAccountId: "u-1",
            username: "admin_user",
            displayName: "Admin User",
            avatarUrl: null,
            providerRoles: ["role-1"],
            roles: ["admin", "member"],
            iat: 1,
            exp: 9_999_999_999,
          },
        }),
        { status: 200 },
      ),
    );

    const store = useAuthStore();
    await store.fetchSession();

    expect(store.initialized).toBe(true);
    expect(store.isAuthenticated).toBe(true);
    expect(store.isAdmin).toBe(true);
    expect(store.getLoginUrl("discord", "/admin")).toBe(
      "/api/auth/discord/login?redirect=%2Fadmin",
    );
  });

  it("clears user on logout", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              provider: "discord",
              providerAccountId: "u-2",
              username: "member_user",
              displayName: "Member",
              avatarUrl: null,
              providerRoles: [],
              roles: ["member"],
              iat: 1,
              exp: 9_999_999_999,
            },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const store = useAuthStore();
    await store.fetchSession();
    expect(store.isAuthenticated).toBe(true);
    expect(store.isAdmin).toBe(false);

    await store.logout();
    expect(store.isAuthenticated).toBe(false);
    expect(fetchSpy).toHaveBeenCalledWith("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  });
});
