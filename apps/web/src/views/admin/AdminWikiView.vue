<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { AlertTriangle, Check, History } from "lucide-vue-next";
import WikiHistoryDrawer from "@/components/admin/WikiHistoryDrawer.vue";
import StatusPill from "@/components/ui/StatusPill.vue";
import { useWikiStore } from "@/stores/wiki";
import type { WikiPageRecord } from "@/stores/wiki";

const wikiStore = useWikiStore();

const selectedSlug = ref<string>("rules");
const title = ref("");
const eyebrow = ref("");
const markdown = ref("");
const savedSnapshot = ref("");

const saving = ref(false);
const errorMessage = ref<string | null>(null);
const savedNotice = ref<string | null>(null);
const historyOpen = ref(false);

const activePage = computed(
  () =>
    wikiStore.pages.find((page) => page.slug === selectedSlug.value) ?? wikiStore.pages[0] ?? null,
);

const currentSnapshot = computed(() =>
  JSON.stringify({ title: title.value, eyebrow: eyebrow.value, markdown: markdown.value }),
);
const isDirty = computed(() => currentSnapshot.value !== savedSnapshot.value);

function syncFormFromPage() {
  const page = activePage.value;
  if (!page) {
    return;
  }
  selectedSlug.value = page.slug;
  title.value = page.title;
  eyebrow.value = page.eyebrow;
  markdown.value = page.markdown;
  savedSnapshot.value = currentSnapshot.value;
}

watch(selectedSlug, () => {
  errorMessage.value = null;
  savedNotice.value = null;
  historyOpen.value = false;
  syncFormFromPage();
});

onMounted(async () => {
  await wikiStore.fetchPages(true);
  syncFormFromPage();
});

function handleCancel() {
  syncFormFromPage();
  errorMessage.value = null;
}

function handleRestored(updated: WikiPageRecord) {
  errorMessage.value = null;
  syncFormFromPage();
  savedNotice.value = updated.pendingSync
    ? `Restored "${updated.title}" to the public site. Reddit wiki sync is pending.`
    : `Restored "${updated.title}" to the public site.`;
}

async function handleSave() {
  if (!activePage.value) {
    return;
  }
  saving.value = true;
  errorMessage.value = null;
  savedNotice.value = null;
  try {
    const updated = await wikiStore.updatePage(activePage.value.slug, {
      title: title.value.trim(),
      eyebrow: eyebrow.value.trim(),
      markdown: markdown.value,
    });
    savedSnapshot.value = JSON.stringify({
      title: updated.title,
      eyebrow: updated.eyebrow,
      markdown: updated.markdown,
    });
    savedNotice.value = updated.pendingSync
      ? `Saved "${updated.title}" to the public site. Reddit wiki sync is pending.`
      : `Saved "${updated.title}" to the public site.`;
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to save wiki page.";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="admin-wiki">
    <header class="view-header">
      <div>
        <h1>Wiki pages</h1>
        <p class="view-subtitle">
          Edit the wiki markdown shown on the public site. On the Rules page, keep the
          <code>&lt;!-- RCS_CLAN_TABLES --&gt;</code> marker: the site renders it as the clan
          directory link, and Reddit sync replaces it with the generated clan tables.
        </p>
      </div>
      <button
        v-if="activePage"
        type="button"
        class="btn btn-secondary btn-md"
        @click="historyOpen = true"
      >
        <History :size="16" aria-hidden="true" />
        <span>History</span>
      </button>
    </header>

    <div v-if="wikiStore.error || errorMessage" class="inline-error" role="alert">
      <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
      <span>{{ errorMessage ?? wikiStore.error }}</span>
    </div>

    <div v-if="savedNotice" class="inline-success" role="status">
      <Check :size="16" aria-hidden="true" />
      <span>{{ savedNotice }}</span>
    </div>

    <div v-if="wikiStore.pages.length > 0" class="wiki-editor-grid">
      <aside class="page-list" aria-label="Wiki pages">
        <button
          v-for="page in wikiStore.pages"
          :key="page.slug"
          type="button"
          class="page-list-item"
          :class="{ 'is-active': activePage?.slug === page.slug }"
          @click="selectedSlug = page.slug"
        >
          <span class="page-item-title">{{ page.title }}</span>
          <span class="mono page-item-meta">{{ page.redditSlug }}</span>
          <StatusPill v-if="page.pendingSync" status="contact" label="Reddit sync pending" />
        </button>
      </aside>

      <section v-if="activePage" class="editor-panel">
        <div class="editor-meta">
          <span class="mono-label">
            Last revised {{ activePage.lastRevisedAt.slice(0, 10) }} · by {{ activePage.revisedBy }}
          </span>
          <div class="editor-status">
            <StatusPill status="open" label="Live on site" />
            <StatusPill
              :status="activePage.pendingSync ? 'contact' : 'open'"
              :label="activePage.pendingSync ? 'Reddit sync pending' : 'Reddit in sync'"
            />
          </div>
        </div>

        <label class="field">
          <span class="field-label">Page title</span>
          <input v-model="title" type="text" class="control-input" />
        </label>

        <label class="field">
          <span class="field-label">Eyebrow label</span>
          <input v-model="eyebrow" type="text" class="control-input" />
        </label>

        <label class="field">
          <span class="field-label">Markdown</span>
          <textarea v-model="markdown" rows="18" class="control-textarea mono"></textarea>
        </label>

        <footer class="dirty-bar">
          <span class="dirty-label">{{ isDirty ? "Unsaved changes" : "No changes" }}</span>
          <div class="dirty-actions">
            <button
              type="button"
              class="btn btn-secondary btn-md"
              :disabled="!isDirty || saving"
              @click="handleCancel"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary btn-md"
              :disabled="!isDirty || saving"
              @click="handleSave"
            >
              {{ saving ? "Saving..." : "Save page" }}
            </button>
          </div>
        </footer>
      </section>
    </div>

    <div v-else-if="!wikiStore.loading" class="empty-panel">
      No wiki pages loaded. Start Postgres and run <code>vp -C apps/api run prisma:seed</code>.
    </div>

    <WikiHistoryDrawer
      v-if="activePage"
      :open="historyOpen"
      :slug="activePage.slug"
      :page-title="activePage.title"
      @close="historyOpen = false"
      @restored="handleRestored"
    />
  </div>
</template>

<style scoped>
.admin-wiki {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  font-size: 0.875rem;
}

.view-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.view-header > div {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.view-subtitle {
  color: var(--text-muted);
  font-size: 0.875rem;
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
  font-size: 0.875rem;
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

.wiki-editor-grid {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

.page-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.page-list-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: var(--space-3);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
  color: var(--text-body);
  text-align: left;
  cursor: pointer;
}

.page-list-item.is-active {
  background: var(--surface-2);
  border-color: var(--border-strong);
  border-left: 2px solid var(--brand);
}

.page-item-title {
  font-weight: 600;
  color: var(--text-strong);
}

.page-item-meta {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.editor-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.editor-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.editor-status {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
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

.control-input,
.control-textarea {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-strong);
  font-family: var(--font-sans);
  font-size: 0.875rem;
}

.control-input {
  height: 36px;
  padding: 0 var(--space-3);
}

.control-textarea {
  padding: var(--space-3);
  line-height: 1.5;
  resize: vertical;
}

.control-input:focus,
.control-textarea:focus {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-color: var(--brand-pressed);
}

.dirty-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.dirty-label {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.dirty-actions {
  display: flex;
  gap: var(--space-2);
}

.empty-panel {
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .wiki-editor-grid {
    grid-template-columns: 1fr;
  }
}
</style>
