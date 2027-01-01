<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, RouterView, useRoute, useRouter } from "vue-router";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Shield,
  Users,
} from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const ADMIN_NAV = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard },
  { label: "Clans", to: "/admin/clans", icon: Shield },
  { label: "Family clans", to: "/admin/family-clans", icon: Users },
  { label: "Wiki pages", to: "/admin/wiki", icon: BookOpen },
  { label: "Sync", to: "/admin/sync", icon: RefreshCw },
];

const pageTitle = computed(() => {
  const title = route.meta.title;
  return typeof title === "string" ? title : "Admin";
});

async function handleSignOut() {
  await authStore.logout();
  await router.push("/admin/login");
}
</script>

<template>
  <div class="admin-layout">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <aside class="admin-sidebar" aria-label="Admin navigation">
      <div class="sidebar-brand">
        <RcsShield :size="24" />
        <div class="sidebar-brand-text">
          <span class="sidebar-wordmark">RCS CLANS</span>
          <span class="mono-label">Admin</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in ADMIN_NAV"
          :key="item.to"
          :to="item.to"
          class="sidebar-link"
          :class="{ 'is-active': route.path === item.to }"
        >
          <component :is="item.icon" :size="16" aria-hidden="true" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <RouterLink to="/" class="sidebar-back-link">
          <ArrowLeft :size="15" aria-hidden="true" />
          <span>View public site</span>
        </RouterLink>
        <button type="button" class="sidebar-back-link sidebar-signout" @click="handleSignOut">
          <LogOut :size="15" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <div class="admin-body">
      <header class="admin-topbar">
        <div class="admin-topbar-title mono-label">{{ pageTitle }}</div>
        <div class="admin-topbar-actions">
          <span v-if="authStore.user" class="admin-user-name">
            {{ authStore.user.displayName }}
          </span>
          <RouterLink to="/" class="btn btn-secondary btn-sm">View site</RouterLink>
          <button type="button" class="btn btn-ghost btn-sm" @click="handleSignOut">
            <LogOut :size="14" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main id="main-content" class="admin-main" tabindex="-1">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
  display: grid;
  grid-template-columns: var(--admin-sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
  background: var(--bg-page);
}

.admin-sidebar {
  display: flex;
  flex-direction: column;
  background: var(--bg-deep);
  border-right: 1px solid var(--border-subtle);
  padding: var(--space-4);
  gap: var(--space-6);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2);
}

.sidebar-brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-wordmark {
  font-family: var(--font-display);
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.1;
  text-transform: uppercase;
  color: var(--text-strong);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 40px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-control);
  color: var(--text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  border-left: 2px solid transparent;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.sidebar-link:hover,
.sidebar-link:focus-visible {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.sidebar-link.is-active {
  background: var(--surface-2);
  color: var(--text-strong);
  border-left-color: var(--brand);
}

.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.sidebar-signout {
  width: 100%;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
}

.sidebar-back-link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: 0 var(--space-3);
  font-size: 0.875rem;
  color: var(--text-muted);
  text-decoration: none;
  border-radius: var(--radius-control);
}

.sidebar-back-link:hover,
.sidebar-back-link:focus-visible {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.admin-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.admin-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  height: var(--header-height);
  padding-inline: var(--space-6);
  background: var(--surface-1);
  border-bottom: 1px solid var(--border-subtle);
}

.admin-topbar-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.admin-user-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-strong);
}

.admin-main {
  flex: 1;
  width: 100%;
  max-width: var(--container-admin);
  padding: var(--space-8) var(--space-6);
  outline: none;
}

@media (max-width: 900px) {
  .admin-layout {
    grid-template-columns: 1fr;
  }

  .admin-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-subtle);
  }

  .sidebar-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .sidebar-link {
    border-left: none;
    border-bottom: 2px solid transparent;
  }

  .sidebar-link.is-active {
    border-bottom-color: var(--brand);
  }
}
</style>
