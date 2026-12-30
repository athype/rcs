<script setup lang="ts">
import { onMounted, ref } from "vue";
import { AlertTriangle, Check, RefreshCw } from "lucide-vue-next";
import ConfirmDialog from "@/components/admin/ConfirmDialog.vue";
import StatusPill from "@/components/ui/StatusPill.vue";
import { useSyncStore } from "@/stores/sync";

const syncStore = useSyncStore();

const cocNotice = ref<string | null>(null);
const cocError = ref<string | null>(null);

const redditNotice = ref<string | null>(null);
const redditError = ref<string | null>(null);
const pushConfirmOpen = ref(false);
const pushReason = ref("Updated directory via RCS Clans Admin");
const showPreview = ref(false);

onMounted(() => {
  void syncStore.fetchStatus();
});

async function handleCocSync() {
  cocNotice.value = null;
  cocError.value = null;
  try {
    const result = await syncStore.runCocSync();
    if (result.status === "error") {
      cocError.value = result.errors.join("\n") || result.summary;
    } else {
      cocNotice.value = result.summary;
      if (result.errors.length > 0) {
        cocError.value = result.errors.join("\n");
      }
    }
  } catch (error) {
    cocError.value = error instanceof Error ? error.message : "Clash of Clans API sync failed.";
  }
}

async function handleConfirmRedditPush() {
  redditNotice.value = null;
  redditError.value = null;
  try {
    const summary = await syncStore.pushRedditWiki(pushReason.value);
    redditNotice.value = summary;
  } catch (error) {
    redditError.value = error instanceof Error ? error.message : "Reddit wiki push failed.";
  } finally {
    pushConfirmOpen.value = false;
  }
}
</script>

<template>
  <div class="admin-sync">
    <header class="view-header">
      <h1>Sync</h1>
      <p class="view-subtitle">
        Refresh live clan stats with <code>clashofclans.js</code> and publish wiki updates to
        Reddit.
      </p>
    </header>

    <div v-if="syncStore.error" class="inline-error" role="alert">
      <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
      <span>{{ syncStore.error }}</span>
    </div>

    <div class="sync-cards">
      <!-- CoC API Sync -->
      <section class="sync-card" aria-label="Clash of Clans API sync">
        <div class="sync-card-head">
          <div>
            <span class="mono-label">clashofclans.js</span>
            <h2>Clash of Clans API sync</h2>
          </div>
          <StatusPill
            :status="syncStore.status?.coc.configured ? 'open' : 'contact'"
            :label="
              syncStore.status?.coc.configured
                ? `Ready (${syncStore.status.coc.authMode})`
                : 'Not configured'
            "
          />
        </div>

        <p class="sync-copy">
          Updates live member counts, clan levels, CWL war leagues, and badge URLs for all verified
          and family clans. Scheduled every 30 minutes when enabled.
        </p>

        <div v-if="syncStore.status?.coc.lastRun" class="last-run-box">
          <span class="mono-label"
            >Last run ·
            {{ syncStore.status.coc.lastRun.createdAt.slice(0, 16).replace("T", " ") }}</span
          >
          <span>{{ syncStore.status.coc.lastRun.summary }}</span>
        </div>

        <div v-if="cocNotice" class="inline-success" role="status">
          <Check :size="16" aria-hidden="true" />
          <span>{{ cocNotice }}</span>
        </div>
        <div v-if="cocError" class="inline-error" role="alert">
          <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
          <pre class="error-pre">{{ cocError }}</pre>
        </div>

        <div>
          <button
            type="button"
            class="btn btn-primary btn-md"
            :disabled="syncStore.cocRunning"
            @click="handleCocSync"
          >
            <RefreshCw :size="15" aria-hidden="true" />
            <span>{{ syncStore.cocRunning ? "Syncing..." : "Sync from Clash of Clans API" }}</span>
          </button>
        </div>
      </section>

      <!-- Reddit Wiki Sync -->
      <section class="sync-card" aria-label="Reddit wiki sync">
        <div class="sync-card-head">
          <div>
            <span class="mono-label"
              >r/{{ syncStore.status?.reddit.subreddit ?? "RedditClanSystem" }}</span
            >
            <h2>Reddit wiki sync</h2>
          </div>
          <StatusPill
            :status="(syncStore.status?.reddit.pendingCount ?? 0) > 0 ? 'contact' : 'open'"
            :label="`${syncStore.status?.reddit.pendingCount ?? 0} pending`"
          />
        </div>

        <p class="sync-copy">
          Generates canonical Reddit wiki markdown from PostgreSQL clan tables and publishes pending
          edits.
        </p>

        <div v-if="syncStore.status?.reddit.lastRun" class="last-run-box">
          <span class="mono-label">
            Last run ·
            {{ syncStore.status.reddit.lastRun.createdAt.slice(0, 16).replace("T", " ") }}
            <span v-if="syncStore.status.reddit.lastRun.revision">
              · {{ syncStore.status.reddit.lastRun.revision }}</span
            >
          </span>
          <span>{{ syncStore.status.reddit.lastRun.summary }}</span>
        </div>

        <label class="field">
          <span class="field-label">Edit reason</span>
          <input v-model="pushReason" type="text" class="control-input" />
        </label>

        <div v-if="redditNotice" class="inline-success" role="status">
          <Check :size="16" aria-hidden="true" />
          <span>{{ redditNotice }}</span>
        </div>
        <div v-if="redditError" class="inline-error" role="alert">
          <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
          <pre class="error-pre">{{ redditError }}</pre>
        </div>

        <div class="sync-actions">
          <button
            type="button"
            class="btn btn-primary btn-md"
            :disabled="syncStore.redditRunning"
            @click="pushConfirmOpen = true"
          >
            {{ syncStore.redditRunning ? "Pushing..." : "Push to wiki" }}
          </button>
          <button
            type="button"
            class="btn btn-secondary btn-md"
            @click="showPreview = !showPreview"
          >
            {{ showPreview ? "Hide markdown preview" : "Preview generated markdown" }}
          </button>
        </div>

        <pre v-if="showPreview" class="markdown-preview mono">{{
          syncStore.status?.reddit.previewMarkdown
        }}</pre>
      </section>
    </div>

    <!-- Recent Sync Runs -->
    <section class="runs-section" aria-label="Recent sync runs">
      <h2>Recent sync runs</h2>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <caption class="visually-hidden">
            Recent synchronization runs
          </caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Type</th>
              <th scope="col">Status</th>
              <th scope="col">Summary</th>
              <th scope="col" class="col-num">Items</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="run in syncStore.status?.recentRuns ?? []" :key="run.id">
              <td class="mono">{{ run.createdAt.slice(0, 16).replace("T", " ") }}</td>
              <td class="mono">{{ run.kind }}</td>
              <td>
                <StatusPill
                  :status="
                    run.status === 'success'
                      ? 'open'
                      : run.status === 'partial'
                        ? 'contact'
                        : 'closed'
                  "
                  :label="run.status"
                />
              </td>
              <td>{{ run.summary }}</td>
              <td class="mono col-num">{{ run.itemsUpdated }}</td>
            </tr>
            <tr v-if="(syncStore.status?.recentRuns.length ?? 0) === 0">
              <td colspan="5" class="empty-cell">No sync runs recorded yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ConfirmDialog
      :open="pushConfirmOpen"
      title="Push to Reddit wiki"
      :message="`Publish pending changes to r/${syncStore.status?.reddit.subreddit ?? 'RedditClanSystem'} wiki with reason: &quot;${pushReason}&quot;?`"
      confirm-label="Push to wiki"
      :busy="syncStore.redditRunning"
      @cancel="pushConfirmOpen = false"
      @confirm="handleConfirmRedditPush"
    />
  </div>
</template>

<style scoped>
.admin-sync {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  font-size: 0.875rem;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.view-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.view-subtitle {
  color: var(--text-muted);
}

.sync-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
}

.sync-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.sync-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.sync-copy {
  color: var(--text-muted);
}

.last-run-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-3);
  background: var(--bg-deep);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-strong);
}

.control-input {
  height: 36px;
  padding: 0 var(--space-3);
  background: var(--surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-strong);
  font-family: var(--font-sans);
  font-size: 0.875rem;
}

.control-input:focus {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-color: var(--brand-pressed);
}

.sync-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.inline-error,
.inline-success {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-left-width: 2px;
  border-radius: var(--radius-control);
}

.inline-error {
  border-left-color: var(--status-closed);
  color: var(--text-muted);
}

.inline-error-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--status-closed);
}

.inline-success {
  border-left-color: var(--status-open);
  color: var(--status-open);
}

.error-pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.markdown-preview {
  max-height: 320px;
  overflow: auto;
  margin: 0;
  padding: var(--space-3);
  background: var(--bg-deep);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  font-size: 0.75rem;
  white-space: pre-wrap;
  color: var(--text-body);
}

.runs-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.admin-table-wrap {
  overflow: auto;
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.admin-table thead th {
  padding: 8px 12px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.admin-table tbody td {
  height: 36px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.col-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: var(--space-6);
}

@media (max-width: 1024px) {
  .sync-cards {
    grid-template-columns: 1fr;
  }
}
</style>
