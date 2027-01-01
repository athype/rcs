<script setup lang="ts">
import { onMounted } from "vue";
import { RouterLink } from "vue-router";
import { ArrowRight } from "lucide-vue-next";
import { useClansStore } from "@/stores/clans";
import { useSyncStore } from "@/stores/sync";

const clansStore = useClansStore();
const syncStore = useSyncStore();

onMounted(() => {
  void clansStore.fetchDirectory();
  void syncStore.fetchStatus();
});
</script>

<template>
  <div class="admin-overview">
    <header class="admin-header">
      <h1>Overview</h1>
      <p class="admin-subtitle">
        Reddit Clan System moderator operations, directory management, and wiki synchronization.
      </p>
    </header>

    <div class="metrics-grid">
      <div class="metric-card">
        <span class="mono-label">Verified clans</span>
        <span class="mono metric-value">{{ clansStore.verifiedCount }}</span>
      </div>
      <div class="metric-card">
        <span class="mono-label">Accepting</span>
        <span class="mono metric-value">{{ clansStore.openCount }}</span>
      </div>
      <div class="metric-card">
        <span class="mono-label">Family clans</span>
        <span class="mono metric-value">{{ clansStore.familyClanCount }}</span>
      </div>
      <div class="metric-card">
        <span class="mono-label">Pending Reddit sync</span>
        <span class="mono metric-value">{{ syncStore.status?.reddit.pendingCount ?? 0 }}</span>
      </div>
    </div>

    <div class="quick-links">
      <RouterLink to="/admin/clans" class="quick-card">
        <div>
          <h2>Manage clans</h2>
          <p class="admin-subtitle">Edit requirements, recruitment status, socials, and notes.</p>
        </div>
        <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
      <RouterLink to="/admin/family-clans" class="quick-card">
        <div>
          <h2>Family clans</h2>
          <p class="admin-subtitle">Maintain sister and feeder rosters linked to verified clans.</p>
        </div>
        <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
      <RouterLink to="/admin/wiki" class="quick-card">
        <div>
          <h2>Wiki pages</h2>
          <p class="admin-subtitle">
            Edit markdown for Rules, Prospective Clans, and Promoted Leaders.
          </p>
        </div>
        <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
      <RouterLink to="/admin/sync" class="quick-card">
        <div>
          <h2>Sync &amp; publish</h2>
          <p class="admin-subtitle">Run Clash of Clans API sync or push updates to Reddit.</p>
        </div>
        <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.admin-overview {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.admin-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.admin-subtitle {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
}

.metric-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-strong);
}

.quick-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.quick-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
  color: inherit;
  text-decoration: none;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.quick-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.quick-card h2 {
  font-size: 1.125rem;
  margin-bottom: var(--space-1);
}

@media (max-width: 900px) {
  .metrics-grid,
  .quick-links {
    grid-template-columns: 1fr;
  }
}
</style>
