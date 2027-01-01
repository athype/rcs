<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { ArrowRight } from "lucide-vue-next";
import StatusPill from "@/components/ui/StatusPill.vue";
import { useClansStore } from "@/stores/clans";
import type { RecruitmentStatus } from "@/stores/clans";
import { useSyncStore } from "@/stores/sync";

const clansStore = useClansStore();
const syncStore = useSyncStore();

onMounted(() => {
  void clansStore.fetchDirectory();
  void syncStore.fetchStatus();
});

function formatTimestamp(value: string): string {
  return value.slice(0, 16).replace("T", " ");
}

const cocHealth = computed<{ status: RecruitmentStatus; label: string }>(() => {
  const coc = syncStore.status?.coc;
  if (!coc) {
    return { status: "contact", label: syncStore.loading ? "Checking" : "Unknown" };
  }
  if (!coc.configured) {
    return { status: "contact", label: "Unconfigured" };
  }
  if (!coc.lastRun) {
    return { status: "contact", label: "Not synced yet" };
  }
  if (coc.lastRun.status === "success") {
    return { status: "open", label: "Healthy" };
  }
  if (coc.lastRun.status === "partial") {
    return { status: "contact", label: "Partial sync" };
  }
  return { status: "closed", label: "Sync error" };
});

const redditHealth = computed<{ status: RecruitmentStatus; label: string }>(() => {
  const reddit = syncStore.status?.reddit;
  if (!reddit) {
    return { status: "contact", label: syncStore.loading ? "Checking" : "Unknown" };
  }
  if (reddit.lastRun?.status === "error") {
    return { status: "closed", label: "Sync error" };
  }
  if (!reddit.configured) {
    return { status: "contact", label: "Unconfigured" };
  }
  if (reddit.pendingCount > 0) {
    return { status: "contact", label: `${reddit.pendingCount} pending` };
  }
  return { status: "open", label: "In sync" };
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

    <section class="sync-health-strip" aria-label="Sync health">
      <div class="sync-health-card">
        <div class="sync-health-top">
          <div>
            <span class="mono-label">Clash of Clans API</span>
            <p class="sync-health-meta">
              {{ syncStore.status?.coc.cronEnabled ? "Auto every 30m" : "Auto paused" }}
              <template v-if="syncStore.status?.coc.authMode">
                · {{ syncStore.status.coc.authMode }}
              </template>
            </p>
          </div>
          <StatusPill :status="cocHealth.status" :label="cocHealth.label" />
        </div>
        <p class="sync-health-summary">
          {{
            syncStore.status?.coc.lastRun?.summary ??
            "No Clash of Clans sync has been recorded yet."
          }}
        </p>
        <div class="sync-health-footer">
          <span class="mono sync-health-time">
            {{
              syncStore.status?.coc.lastRun
                ? formatTimestamp(syncStore.status.coc.lastRun.createdAt)
                : "Never"
            }}
          </span>
          <RouterLink to="/admin/sync" class="sync-health-link">Open sync panel</RouterLink>
        </div>
      </div>

      <div class="sync-health-card">
        <div class="sync-health-top">
          <div>
            <span class="mono-label">Reddit Wiki Sync</span>
            <p class="sync-health-meta">
              r/{{ syncStore.status?.reddit.subreddit ?? "RedditClanSystem" }} ·
              {{ syncStore.status?.reddit.pendingCount ?? 0 }} pending page(s)
            </p>
          </div>
          <StatusPill :status="redditHealth.status" :label="redditHealth.label" />
        </div>
        <p class="sync-health-summary">
          {{
            syncStore.status?.reddit.lastRun?.summary ??
            "No Reddit wiki push has been recorded yet."
          }}
        </p>
        <div class="sync-health-footer">
          <span class="mono sync-health-time">
            {{
              syncStore.status?.reddit.lastRun
                ? formatTimestamp(syncStore.status.reddit.lastRun.createdAt)
                : "Never"
            }}
          </span>
          <RouterLink to="/admin/sync" class="sync-health-link">Manage publishing</RouterLink>
        </div>
      </div>
    </section>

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

.sync-health-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.sync-health-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.sync-health-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.sync-health-meta {
  margin-top: 2px;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.sync-health-summary {
  font-size: 0.875rem;
  color: var(--text-body);
}

.sync-health-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
}

.sync-health-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.sync-health-link {
  font-size: 0.8125rem;
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.sync-health-link:hover,
.sync-health-link:focus-visible {
  color: var(--brand-hover);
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
  .sync-health-strip,
  .quick-links {
    grid-template-columns: 1fr;
  }
}
</style>
