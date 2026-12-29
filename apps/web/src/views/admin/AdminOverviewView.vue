<script setup lang="ts">
import { useRoute } from "vue-router";
import { useClansStore } from "@/stores/clans";

const route = useRoute();
const clansStore = useClansStore();
</script>

<template>
  <div class="admin-overview">
    <header class="admin-header">
      <h1>{{ typeof route.meta.title === "string" ? route.meta.title : "Overview" }}</h1>
      <p class="admin-subtitle">Scaffold workspace for Reddit Clan System moderator operations.</p>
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
        <span class="mono-label">Last refresh</span>
        <span class="mono metric-value">{{ clansStore.lastUpdated }}</span>
      </div>
    </div>

    <section class="sync-panel" aria-label="Wiki sync status">
      <div class="sync-panel-copy">
        <span class="mono-label">Sync panel</span>
        <h2>Reddit wiki sync</h2>
        <p class="admin-subtitle">
          No pending changes in scaffold mode. Connect wiki API credentials to enable publishing.
        </p>
      </div>
      <button type="button" class="btn btn-primary btn-md" disabled>Push to wiki</button>
    </section>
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
  font-size: 0.9375rem;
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

.sync-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.sync-panel-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sync-panel button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sync-panel {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
