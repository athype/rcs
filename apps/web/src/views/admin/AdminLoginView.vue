<script setup lang="ts">
import { RouterLink } from "vue-router";
import RcsShield from "@/components/ui/RcsShield.vue";
</script>

<template>
  <main id="main-content" class="login-page" tabindex="-1">
    <div class="login-card">
      <RcsShield :size="48" />
      <div class="login-header">
        <span class="mono-label">RCS Clans Admin</span>
        <h1>Moderator sign in</h1>
        <p class="login-note">
          Restricted to approved Reddit Clan System moderators. Authentication uses Reddit OAuth.
        </p>
      </div>
      <RouterLink to="/admin" class="btn btn-primary btn-lg login-btn">
        Continue with Reddit
      </RouterLink>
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

.login-btn {
  width: 100%;
}
</style>
