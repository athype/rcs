<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { AlertTriangle, RotateCcw } from "lucide-vue-next";
import ConfirmDialog from "@/components/admin/ConfirmDialog.vue";
import SlideOverDrawer from "@/components/admin/SlideOverDrawer.vue";
import { useWikiStore } from "@/stores/wiki";
import type { WikiPageRecord, WikiRevisionRecord, WikiRevisionSummary } from "@/stores/wiki";

const props = defineProps<{
  open: boolean;
  slug: string;
  pageTitle: string;
}>();

const emit = defineEmits<{
  close: [];
  restored: [page: WikiPageRecord];
}>();

const wikiStore = useWikiStore();
const revisions = ref<Array<WikiRevisionSummary>>([]);
const selectedId = ref<string | null>(null);
const selectedRevision = ref<WikiRevisionRecord | null>(null);
const loading = ref(false);
const detailLoading = ref(false);
const errorMessage = ref<string | null>(null);
const restoreConfirmOpen = ref(false);
const restoring = ref(false);

const isLatest = computed(
  () => selectedId.value !== null && selectedId.value === revisions.value[0]?.id,
);
const restoreMessage = computed(
  () =>
    `This will replace the current "${props.pageTitle}" content on the public site with the selected snapshot and mark it pending for Reddit sync.`,
);

function formatTimestamp(value: string): string {
  return value.slice(0, 16).replace("T", " ");
}

async function loadRevisions() {
  if (!props.slug) {
    return;
  }
  loading.value = true;
  errorMessage.value = null;
  try {
    const list = await wikiStore.fetchRevisions(props.slug);
    revisions.value = list;
    const first = list[0];
    if (first) {
      await selectRevision(first);
    } else {
      selectedId.value = null;
      selectedRevision.value = null;
    }
  } catch (error) {
    revisions.value = [];
    selectedId.value = null;
    selectedRevision.value = null;
    errorMessage.value =
      error instanceof Error ? error.message : "Failed to load revision history.";
  } finally {
    loading.value = false;
  }
}

async function selectRevision(revision: WikiRevisionSummary) {
  selectedId.value = revision.id;
  detailLoading.value = true;
  errorMessage.value = null;
  try {
    const full = await wikiStore.fetchRevision(props.slug, revision.id);
    if (selectedId.value === revision.id) {
      selectedRevision.value = full;
    }
  } catch (error) {
    selectedRevision.value = null;
    errorMessage.value = error instanceof Error ? error.message : "Failed to load revision.";
  } finally {
    detailLoading.value = false;
  }
}

function requestRestore() {
  if (selectedRevision.value && !isLatest.value) {
    restoreConfirmOpen.value = true;
  }
}

async function confirmRestore() {
  const revision = selectedRevision.value;
  if (!revision) {
    return;
  }
  restoring.value = true;
  errorMessage.value = null;
  try {
    const updated = await wikiStore.restoreRevision(props.slug, revision.id);
    restoreConfirmOpen.value = false;
    emit("restored", updated);
    await loadRevisions();
  } catch (error) {
    restoreConfirmOpen.value = false;
    errorMessage.value = error instanceof Error ? error.message : "Failed to restore revision.";
  } finally {
    restoring.value = false;
  }
}

watch(
  () => [props.open, props.slug] as const,
  ([isOpen, slug]) => {
    if (isOpen && slug) {
      void loadRevisions();
    } else if (!isOpen) {
      revisions.value = [];
      selectedId.value = null;
      selectedRevision.value = null;
      errorMessage.value = null;
    }
  },
  { immediate: true },
);
</script>

<template>
  <SlideOverDrawer :open="open" :title="`History · ${pageTitle}`" @close="emit('close')">
    <div v-if="errorMessage" class="inline-error" role="alert">
      <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
      <span>{{ errorMessage }}</span>
    </div>

    <p v-if="loading" class="history-empty">Loading revision history...</p>

    <p v-else-if="revisions.length === 0" class="history-empty">
      No saved revisions yet. The first save will create a history entry.
    </p>

    <div v-else class="history-layout">
      <ul class="revision-list" aria-label="Page revisions">
        <li v-for="(revision, index) in revisions" :key="revision.id">
          <button
            type="button"
            class="revision-item"
            :class="{ 'is-active': revision.id === selectedId }"
            @click="selectRevision(revision)"
          >
            <span class="revision-title">{{ revision.title }}</span>
            <span class="mono revision-meta">
              {{ formatTimestamp(revision.lastRevisedAt) }} · by {{ revision.revisedBy }}
            </span>
            <span v-if="index === 0" class="current-badge mono-label">Current</span>
          </button>
        </li>
      </ul>

      <section class="revision-preview" aria-label="Revision preview">
        <p v-if="detailLoading" class="history-empty">Loading snapshot...</p>
        <template v-else-if="selectedRevision">
          <header class="preview-header">
            <span class="mono-label">
              Saved {{ formatTimestamp(selectedRevision.lastRevisedAt) }} · by
              {{ selectedRevision.revisedBy }}
            </span>
            <strong class="preview-title">{{ selectedRevision.title }}</strong>
            <span class="preview-eyebrow">{{ selectedRevision.eyebrow }}</span>
          </header>
          <pre class="markdown-preview mono">{{ selectedRevision.markdown }}</pre>
          <div class="preview-actions">
            <button
              v-if="!isLatest"
              type="button"
              class="btn btn-secondary btn-md"
              :disabled="restoring"
              @click="requestRestore"
            >
              <RotateCcw :size="15" aria-hidden="true" />
              <span>Restore this version</span>
            </button>
            <span v-else class="mono-label">Latest saved version</span>
          </div>
        </template>
      </section>
    </div>

    <template #footer>
      <div class="drawer-footer-row">
        <span class="mono-label">
          Restoring updates the public site immediately and queues Reddit sync.
        </span>
        <button type="button" class="btn btn-secondary btn-sm" @click="emit('close')">Close</button>
      </div>
    </template>
  </SlideOverDrawer>

  <ConfirmDialog
    :open="restoreConfirmOpen"
    title="Restore this revision?"
    :message="restoreMessage"
    confirm-label="Restore version"
    :busy="restoring"
    @confirm="confirmRestore"
    @cancel="restoreConfirmOpen = false"
  />
</template>

<style scoped>
.inline-error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-left: 2px solid var(--status-closed);
  border-radius: var(--radius-control);
  font-size: 0.875rem;
  color: var(--text-muted);
}

.inline-error-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--status-closed);
}

.history-empty {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.history-layout {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.revision-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.revision-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: var(--space-3);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.revision-item:hover,
.revision-item:focus-visible {
  border-color: var(--border-strong);
  background: var(--surface-hover);
}

.revision-item.is-active {
  background: var(--surface-2);
  border-color: var(--border-strong);
  border-left: 2px solid var(--brand);
}

.revision-title {
  font-weight: 600;
  color: var(--text-strong);
  font-size: 0.875rem;
}

.revision-meta {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.current-badge {
  color: var(--status-open);
}

.revision-preview {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.preview-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.preview-title {
  color: var(--text-strong);
  font-size: 0.9375rem;
}

.preview-eyebrow {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.markdown-preview {
  margin: 0;
  padding: var(--space-4);
  max-height: 300px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--bg-deep);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--text-body);
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.drawer-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}
</style>
