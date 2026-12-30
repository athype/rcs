<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { AlertTriangle, Plus, Search, Trash2 } from "lucide-vue-next";
import ConfirmDialog from "@/components/admin/ConfirmDialog.vue";
import SlideOverDrawer from "@/components/admin/SlideOverDrawer.vue";
import { useClansStore } from "@/stores/clans";
import type {
  ClanCategory,
  ClanMutationPayload,
  ClanSocialLink,
  ClanSummary,
  RecruitmentStatus,
} from "@/stores/clans";

const clansStore = useClansStore();

const searchQuery = ref("");
const categoryFilter = ref<"All" | ClanCategory>("All");
const inlineError = ref<string | null>(null);
const savingStatusId = ref<string | null>(null);

const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);

const deleteConfirmOpen = ref(false);
const deleting = ref(false);

interface ClanFormState {
  name: string;
  tag: string;
  category: ClanCategory;
  leader: string;
  members: number;
  status: RecruitmentStatus;
  hasFamily: boolean;
  notes: string;
  socials: Array<ClanSocialLink>;
}

function emptyForm(): ClanFormState {
  return {
    name: "",
    tag: "#",
    category: "Competitive War",
    leader: "",
    members: 0,
    status: "contact",
    hasFamily: false,
    notes: "",
    socials: [],
  };
}

const form = ref<ClanFormState>(emptyForm());
const initialSnapshot = ref("");

const isDirty = computed(() => JSON.stringify(form.value) !== initialSnapshot.value);

const filteredClans = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return clansStore.clans.filter((clan) => {
    if (categoryFilter.value !== "All" && clan.category !== categoryFilter.value) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      clan.name.toLowerCase().includes(q) ||
      clan.tag.toLowerCase().includes(q) ||
      clan.leader.toLowerCase().includes(q)
    );
  });
});

onMounted(() => {
  void clansStore.fetchDirectory(true);
});

function openCreateDrawer() {
  editingId.value = null;
  form.value = emptyForm();
  initialSnapshot.value = JSON.stringify(form.value);
  formError.value = null;
  drawerOpen.value = true;
}

function openEditDrawer(clan: ClanSummary) {
  editingId.value = clan.id;
  form.value = {
    name: clan.name,
    tag: clan.tag,
    category: clan.category,
    leader: clan.leader,
    members: clan.members,
    status: clan.status,
    hasFamily: clan.hasFamily,
    notes: clan.notes,
    socials: clan.socials.map((item) => ({ label: item.label, href: item.href })),
  };
  initialSnapshot.value = JSON.stringify(form.value);
  formError.value = null;
  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  formError.value = null;
}

function addSocialRow() {
  form.value.socials.push({ label: "Subreddit", href: "https://" });
}

function removeSocialRow(index: number) {
  form.value.socials.splice(index, 1);
}

function buildPayload(): ClanMutationPayload {
  return {
    name: form.value.name.trim(),
    tag: form.value.tag.trim(),
    category: form.value.category,
    leader: form.value.leader.trim(),
    members: Number(form.value.members),
    status: form.value.status,
    hasFamily: form.value.hasFamily,
    notes: form.value.notes.trim(),
    socials: form.value.socials
      .map((item) => ({ label: item.label.trim(), href: item.href.trim() }))
      .filter((item) => item.label.length > 0 && item.href.length > 0),
  };
}

async function handleSave() {
  saving.value = true;
  formError.value = null;
  try {
    const payload = buildPayload();
    if (editingId.value) {
      await clansStore.updateClan(editingId.value, payload);
    } else {
      await clansStore.createClan(payload);
    }
    drawerOpen.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Failed to save clan.";
  } finally {
    saving.value = false;
  }
}

async function handleInlineStatusChange(clan: ClanSummary, event: Event) {
  const target: unknown = event.target;
  if (
    typeof target !== "object" ||
    target === null ||
    !("value" in target) ||
    typeof target.value !== "string"
  ) {
    return;
  }
  const nextStatus = target.value;
  if (nextStatus !== "open" && nextStatus !== "contact" && nextStatus !== "closed") {
    return;
  }

  inlineError.value = null;
  savingStatusId.value = clan.id;
  try {
    await clansStore.updateClan(clan.id, { status: nextStatus });
  } catch (error) {
    inlineError.value = error instanceof Error ? error.message : "Failed to update clan status.";
    if ("value" in target) {
      target.value = clan.status;
    }
  } finally {
    savingStatusId.value = null;
  }
}

async function handleConfirmDelete() {
  if (!editingId.value) {
    return;
  }
  deleting.value = true;
  formError.value = null;
  try {
    await clansStore.deleteClan(editingId.value);
    deleteConfirmOpen.value = false;
    drawerOpen.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Failed to delete clan.";
    deleteConfirmOpen.value = false;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="admin-clans">
    <header class="view-header">
      <div>
        <h1>Clans</h1>
        <p class="view-subtitle">
          Manage verified Reddit Clan System entries. Edits mark the official wiki page as pending
          sync.
        </p>
      </div>
      <button type="button" class="btn btn-primary btn-md" @click="openCreateDrawer">
        <Plus :size="16" aria-hidden="true" />
        <span>Add clan</span>
      </button>
    </header>

    <div v-if="inlineError" class="inline-error" role="alert">
      <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
      <span>{{ inlineError }}</span>
    </div>

    <div class="toolbar">
      <label class="search-field">
        <span class="visually-hidden">Search verified clans</span>
        <Search :size="15" class="search-icon" aria-hidden="true" />
        <input
          v-model="searchQuery"
          type="search"
          class="control-input control-input--search"
          placeholder="Filter by name, tag, or leader..."
        />
      </label>

      <label class="filter-field">
        <span class="visually-hidden">Filter by category</span>
        <select v-model="categoryFilter" class="control-input">
          <option value="All">All categories</option>
          <option v-for="cat in clansStore.categories" :key="cat.name" :value="cat.name">
            {{ cat.name }}
          </option>
        </select>
      </label>

      <span class="mono result-count">{{ filteredClans.length }} clans</span>
    </div>

    <div class="admin-table-wrap">
      <table class="admin-table">
        <caption class="visually-hidden">
          Verified clans administration table
        </caption>
        <thead>
          <tr>
            <th scope="col">Clan</th>
            <th scope="col">Tag</th>
            <th scope="col">Category</th>
            <th scope="col">Leader</th>
            <th scope="col" class="col-num">Members</th>
            <th scope="col">Status</th>
            <th scope="col"><span class="visually-hidden">Edit</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="clan in filteredClans" :key="clan.id">
            <td class="cell-strong">{{ clan.name }}</td>
            <td class="mono">{{ clan.tag }}</td>
            <td class="cell-muted">{{ clan.category }}</td>
            <td>{{ clan.leader }}</td>
            <td class="mono col-num">{{ clan.members }}/50</td>
            <td>
              <select
                class="status-select"
                :aria-label="`Recruitment status for ${clan.name}`"
                :value="clan.status"
                :disabled="savingStatusId === clan.id"
                @change="handleInlineStatusChange(clan, $event)"
              >
                <option value="open">Open</option>
                <option value="contact">Contact</option>
                <option value="closed">Closed</option>
              </select>
            </td>
            <td class="cell-actions">
              <button type="button" class="btn btn-secondary btn-sm" @click="openEditDrawer(clan)">
                Edit
              </button>
            </td>
          </tr>
          <tr v-if="filteredClans.length === 0">
            <td colspan="7" class="empty-cell">No clans match your filters.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <SlideOverDrawer
      :open="drawerOpen"
      :title="editingId ? 'Edit clan' : 'Add clan'"
      @close="closeDrawer"
    >
      <form id="clan-form" class="drawer-form" @submit.prevent="handleSave">
        <div v-if="formError" class="inline-error" role="alert">
          <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
          <span>{{ formError }}</span>
        </div>

        <label class="field">
          <span class="field-label">Clan name</span>
          <input v-model="form.name" type="text" class="control-input" required />
        </label>

        <div class="field-row">
          <label class="field">
            <span class="field-label">Clan tag</span>
            <input v-model="form.tag" type="text" class="control-input mono" required />
          </label>

          <label class="field">
            <span class="field-label">Members (0–50)</span>
            <input
              v-model.number="form.members"
              type="number"
              min="0"
              max="50"
              class="control-input mono"
              required
            />
          </label>
        </div>

        <div class="field-row">
          <label class="field">
            <span class="field-label">Category</span>
            <select v-model="form.category" class="control-input">
              <option v-for="cat in clansStore.categories" :key="cat.name" :value="cat.name">
                {{ cat.name }}
              </option>
            </select>
          </label>

          <label class="field">
            <span class="field-label">Recruitment status</span>
            <select v-model="form.status" class="control-input">
              <option value="open">Accepting applications</option>
              <option value="contact">Contact the clan</option>
              <option value="closed">Not accepting</option>
            </select>
          </label>
        </div>

        <label class="field">
          <span class="field-label">Leader</span>
          <input v-model="form.leader" type="text" class="control-input" required />
        </label>

        <label class="checkbox-field">
          <input v-model="form.hasFamily" type="checkbox" />
          <span>Has affiliated family clan(s)</span>
        </label>

        <label class="field">
          <span class="field-label">Notes</span>
          <textarea v-model="form.notes" rows="4" class="control-textarea"></textarea>
        </label>

        <div class="socials-editor">
          <div class="socials-editor-head">
            <span class="field-label">Social links</span>
            <button type="button" class="btn btn-secondary btn-sm" @click="addSocialRow">
              Add link
            </button>
          </div>
          <div v-for="(social, idx) in form.socials" :key="idx" class="social-row">
            <input
              v-model="social.label"
              type="text"
              class="control-input"
              placeholder="Label"
              aria-label="Social link label"
            />
            <input
              v-model="social.href"
              type="url"
              class="control-input"
              placeholder="https://..."
              aria-label="Social link URL"
            />
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              aria-label="Remove social link"
              @click="removeSocialRow(idx)"
            >
              Remove
            </button>
          </div>
        </div>

        <div v-if="editingId" class="danger-zone">
          <button type="button" class="btn btn-danger btn-md" @click="deleteConfirmOpen = true">
            <Trash2 :size="15" aria-hidden="true" />
            <span>Delete clan</span>
          </button>
        </div>
      </form>

      <template #footer>
        <div class="dirty-bar">
          <span class="dirty-label">{{ isDirty ? "Unsaved changes" : "No changes" }}</span>
          <div class="dirty-actions">
            <button type="button" class="btn btn-secondary btn-md" @click="closeDrawer">
              Cancel
            </button>
            <button
              type="submit"
              form="clan-form"
              class="btn btn-primary btn-md"
              :disabled="saving"
            >
              {{ saving ? "Saving..." : "Save" }}
            </button>
          </div>
        </div>
      </template>
    </SlideOverDrawer>

    <ConfirmDialog
      :open="deleteConfirmOpen"
      title="Delete clan"
      :message="`Are you sure you want to permanently remove ${form.name || 'this clan'} from the verified directory?`"
      confirm-label="Delete clan"
      :busy="deleting"
      @cancel="deleteConfirmOpen = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<style scoped>
.admin-clans {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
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
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.view-subtitle {
  margin-top: var(--space-1);
  color: var(--text-muted);
  font-size: 0.875rem;
}

.inline-error {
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
}

.inline-error-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--status-closed);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.search-field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 260px;
  max-width: 360px;
}

.search-icon {
  position: absolute;
  left: 10px;
  color: var(--text-muted);
  pointer-events: none;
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

.control-input--search {
  padding-left: 32px;
}

.control-textarea {
  padding: var(--space-2) var(--space-3);
  resize: vertical;
}

.control-input:focus,
.control-textarea:focus,
.status-select:focus {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-color: var(--brand-pressed);
}

.result-count {
  margin-left: auto;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.admin-table-wrap {
  max-height: calc(100vh - 260px);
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
  position: sticky;
  top: 0;
  z-index: 1;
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
  white-space: nowrap;
}

.admin-table tbody td {
  height: 36px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}

.admin-table tbody tr:hover {
  background: var(--surface-hover);
}

.col-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.cell-strong {
  font-weight: 600;
  color: var(--text-strong);
}

.cell-muted {
  color: var(--text-muted);
}

.cell-actions {
  text-align: right;
}

.status-select {
  height: 28px;
  padding: 0 8px;
  background: var(--surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-strong);
  font-family: var(--font-sans);
  font-size: 0.8125rem;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: var(--space-8);
}

.drawer-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.field-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-strong);
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.875rem;
  color: var(--text-body);
}

.socials-editor {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.socials-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.social-row {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto;
  gap: var(--space-2);
  align-items: center;
}

.danger-zone {
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.dirty-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.dirty-label {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.dirty-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
