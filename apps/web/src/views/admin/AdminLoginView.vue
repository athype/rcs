<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { AlertTriangle } from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const authStore = useAuthStore();

const FALLBACK_PROVIDERS = [{ id: "discord", label: "Discord", enabled: true }];

const displayProviders = computed(() =>
  authStore.enabledProviders.length > 0 ? authStore.enabledProviders : FALLBACK_PROVIDERS,
);

const errorMessage = computed(() => {
  const err = route.query.error;
  if (err === "forbidden" || (authStore.isAuthenticated && !authStore.isAdmin)) {
    return "Your account does not hold an authorized admin role in the RCS Discord server.";
  }
  if (err === "oauth_failed") {
    return "Sign in could not be completed. Please try again.";
  }
  return null;
});

onMounted(() => {
  void authStore.fetchProviders();
  void authStore.fetchSession();
});

async function handleSignOut() {
  await authStore.logout();
}
</script>

<template>
  <main id="main-content" class="login-page" tabindex="-1">
    <div class="login-card">
      <RcsShield :size="48" />
      <div class="login-header">
        <span class="mono-label">RCS Clans Admin</span>
        <h1>Moderator sign in</h1>
        <p class="login-note">
          Restricted to authorized roles in the Reddit Clan System Discord server.
        </p>
      </div>

      <div v-if="errorMessage" class="login-error" role="alert">
        <AlertTriangle :size="16" class="login-error-icon" aria-hidden="true" />
        <span>{{ errorMessage }}</span>
      </div>

      <div class="login-actions">
        <a
          v-for="provider in displayProviders"
          :key="provider.id"
          :href="authStore.getLoginUrl(provider.id, '/admin')"
          class="btn btn-primary btn-lg login-btn"
        >
          Continue with {{ provider.label }}
        </a>

        <button
          v-if="authStore.isAuthenticated"
          type="button"
          class="btn btn-secondary btn-md login-btn"
          @click="handleSignOut"
        >
          Sign out ({{ authStore.user?.displayName }})
        </button>
      </div>

      <RouterLink to="/" class="btn btn-ghost btn-sm">Back to public site</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
  background: var(--bg-deep);
}

.login-card {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-8);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-panel);
  text-align: center;
}

.login-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.login-note {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.login-error {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-left: 2px solid var(--status-closed);
  border-radius: var(--radius-control);
  color: var(--text-muted);
  font-size: 0.875rem;
  text-align: left;
}

.login-error-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--status-closed);
}

.login-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.login-btn {
  width: 100%;
}
</style>
