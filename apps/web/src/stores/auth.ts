import { computed, ref } from "vue";
import { defineStore } from "pinia";

export type AppRole = "admin" | "member";

export interface PublicAuthProvider {
  id: string;
  label: string;
  enabled: boolean;
}

export interface SessionUser {
  provider: string;
  providerAccountId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  providerRoles: Array<string>;
  roles: Array<AppRole>;
  iat: number;
  exp: number;
}

const API_BASE = "/api";

function getLoginUrl(providerId: string, redirect = "/admin"): string {
  const encoded = encodeURIComponent(redirect);
  return `${API_BASE}/auth/${encodeURIComponent(providerId)}/login?redirect=${encoded}`;
}

function isSessionUser(value: unknown): value is SessionUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "provider" in value &&
    typeof value.provider === "string" &&
    "providerAccountId" in value &&
    typeof value.providerAccountId === "string" &&
    "roles" in value &&
    Array.isArray(value.roles)
  );
}

function isPublicAuthProvider(value: unknown): value is PublicAuthProvider {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "label" in value &&
    typeof value.label === "string" &&
    "enabled" in value &&
    typeof value.enabled === "boolean"
  );
}

export const useAuthStore = defineStore("auth", () => {
  const user = ref<SessionUser | null>(null);
  const providers = ref<Array<PublicAuthProvider>>([]);
  const initialized = ref(false);
  const loading = ref(false);

  const isAuthenticated = computed(() => user.value !== null);
  const isAdmin = computed(() => user.value?.roles.includes("admin") ?? false);
  const enabledProviders = computed(() => providers.value.filter((provider) => provider.enabled));

  async function fetchSession(): Promise<SessionUser | null> {
    loading.value = true;
    try {
      const response = await fetch(`${API_BASE}/auth/me`, {
        credentials: "include",
      });
      if (!response.ok) {
        user.value = null;
        return null;
      }
      const data: unknown = await response.json();
      if (typeof data === "object" && data !== null && "user" in data && isSessionUser(data.user)) {
        user.value = data.user;
      } else {
        user.value = null;
      }
      return user.value;
    } catch {
      user.value = null;
      return null;
    } finally {
      initialized.value = true;
      loading.value = false;
    }
  }

  async function fetchProviders(): Promise<Array<PublicAuthProvider>> {
    try {
      const response = await fetch(`${API_BASE}/auth/providers`, {
        credentials: "include",
      });
      if (!response.ok) {
        return providers.value;
      }
      const data: unknown = await response.json();
      if (
        typeof data === "object" &&
        data !== null &&
        "providers" in data &&
        Array.isArray(data.providers)
      ) {
        providers.value = data.providers.filter(isPublicAuthProvider);
      }
      return providers.value;
    } catch {
      return providers.value;
    }
  }

  async function logout(): Promise<void> {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      user.value = null;
    }
  }

  return {
    user,
    providers,
    initialized,
    loading,
    isAuthenticated,
    isAdmin,
    enabledProviders,
    fetchSession,
    fetchProviders,
    getLoginUrl,
    logout,
  };
});
