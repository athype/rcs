<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { AlertTriangle, Plus, Search, Trash2 } from "lucide-vue-next";
import ConfirmDialog from "@/components/admin/ConfirmDialog.vue";
import SlideOverDrawer from "@/components/admin/SlideOverDrawer.vue";
import { useClansStore } from "@/stores/clans";
import type { FamilyClan, FamilyClanMutationPayload } from "@/stores/clans";

const clansStore = useClansStore();

const searchQuery = ref("");
const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);

const deleteConfirmOpen = ref(false);
const deleting = ref(false);

function emptyForm(): FamilyClanMutationPayload {
  return {
    homeClan: "",
    name: "",
    tag: "#",
    members: 0,
    contact: "",
    discordUrl: "",
    notes: "",
  };
}

const form = ref<FamilyClanMutationPayload>(emptyForm());
const initialSnapshot = ref("");
const isDirty = computed(() => JSON.stringify(form.value) !== initialSnapshot.value);

const filteredFamilyClans = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) {
    return clansStore.familyClans;
  }
  return clansStore.familyClans.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.homeClan.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q) ||
      item.contact.toLowerCase().includes(q),
  );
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

function openEditDrawer(family: FamilyClan) {
  editingId.value = family.id;
  form.value = {
    homeClan: family.homeClan,
    name: family.name,
    tag: family.tag,
    members: family.members,
    contact: family.contact,
    discordUrl: family.discordUrl ?? "",
    notes: family.notes,
  };
  initialSnapshot.value = JSON.stringify(form.value);
  formError.value = null;
  drawerOpen.value = true;
}

async function handleSave() {
  saving.value = true;
  formError.value = null;
  try {
    const payload: FamilyClanMutationPayload = {
      homeClan: form.value.homeClan.trim(),
      name: form.value.name.trim(),
      tag: form.value.tag.trim(),
      members: Number(form.value.members),
      contact: form.value.contact.trim(),
      discordUrl: (form.value.discordUrl ?? "").trim(),
      notes: form.value.notes.trim(),
    };
    if (editingId.value) {
      await clansStore.updateFamilyClan(editingId.value, payload);
    } else {
      await clansStore.createFamilyClan(payload);
    }
    drawerOpen.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Failed to save family clan.";
  } finally {
    saving.value = false;
  }
}

async function handleConfirmDelete() {
  if (!editingId.value) {
    return;
  }
  deleting.value = true;
  formError.value = null;
  try {
    await clansStore.deleteFamilyClan(editingId.value);
    deleteConfirmOpen.value = false;
    drawerOpen.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Failed to delete family clan.";
    deleteConfirmOpen.value = false;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="admin-family">
    <header class="view-header">
      <div>
        <h1>Family clans</h1>
        <p class="view-subtitle">Official sister and feeder clans linked to verified RCS clans.</p>
      </div>
      <button type="button" class="btn btn-primary btn-md" @click="openCreateDrawer">
        <Plus :size="16" aria-hidden="true" />
        <span>Add family clan</span>
      </button>
    </header>

    <div class="toolbar">
      <label class="search-field">
        <span class="visually-hidden">Search family clans</span>
        <Search :size="15" class="search-icon" aria-hidden="true" />
        <input
          v-model="searchQuery"
          type="search"
          class="control-input control-input--search"
          placeholder="Filter by home clan, name, tag, or contact..."
        />
      </label>
      <span class="mono result-count">{{ filteredFamilyClans.length }} family clans</span>
    </div>

    <div class="admin-table-wrap">
      <table class="admin-table">
        <caption class="visually-hidden">
          Official family clans administration table
        </caption>
        <thead>
          <tr>
            <th scope="col">Home clan</th>
            <th scope="col">Clan name</th>
            <th scope="col">Tag</th>
            <th scope="col" class="col-num">Members</th>
            <th scope="col">Contact</th>
            <th scope="col"><span class="visually-hidden">Edit</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="family in filteredFamilyClans" :key="family.id">
            <td>{{ family.homeClan }}</td>
            <td class="cell-strong">{{ family.name }}</td>
            <td class="mono">{{ family.tag }}</td>
            <td class="mono col-num">{{ family.members }}/50</td>
            <td class="cell-muted">{{ family.contact }}</td>
            <td class="cell-actions">
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                @click="openEditDrawer(family)"
              >
                Edit
              </button>
            </td>
          </tr>
          <tr v-if="filteredFamilyClans.length === 0">
            <td colspan="6" class="empty-cell">No family clans match your filter.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <SlideOverDrawer
      :open="drawerOpen"
      :title="editingId ? 'Edit family clan' : 'Add family clan'"
      @close="drawerOpen = false"
    >
      <form id="family-form" class="drawer-form" @submit.prevent="handleSave">
        <div v-if="formError" class="inline-error" role="alert">
          <AlertTriangle :size="16" class="inline-error-icon" aria-hidden="true" />
          <span>{{ formError }}</span>
        </div>

        <label class="field">
          <span class="field-label">Home clan</span>
          <input
            v-model="form.homeClan"
            type="text"
            list="home-clan-options"
            class="control-input"
            required
          />
          <datalist id="home-clan-options">
            <option v-for="clan in clansStore.clans" :key="clan.id" :value="clan.name" />
          </datalist>
        </label>

        <label class="field">
          <span class="field-label">Family clan name</span>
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

        <label class="field">
          <span class="field-label">Contact</span>
          <input v-model="form.contact" type="text" class="control-input" required />
        </label>

        <label class="field">
          <span class="field-label">Discord invite URL</span>
          <input
            v-model="form.discordUrl"
            type="url"
            class="control-input"
            placeholder="https://discord.gg/..."
          />
        </label>

        <label class="field">
          <span class="field-label">Notes</span>
          <textarea v-model="form.notes" rows="4" class="control-textarea"></textarea>
        </label>

        <div v-if="editingId" class="danger-zone">
          <button type="button" class="btn btn-danger btn-md" @click="deleteConfirmOpen = true">
            <Trash2 :size="15" aria-hidden="true" />
            <span>Delete family clan</span>
          </button>
        </div>
      </form>

      <template #footer>
        <div class="dirty-bar">
          <span class="dirty-label">{{ isDirty ? "Unsaved changes" : "No changes" }}</span>
          <div class="dirty-actions">
            <button type="button" class="btn btn-secondary btn-md" @click="drawerOpen = false">
              Cancel
            </button>
            <button
              type="submit"
              form="family-form"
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
      title="Delete family clan"
      :message="`Are you sure you want to remove ${form.name || 'this family clan'}?`"
      confirm-label="Delete family clan"
      :busy="deleting"
      @cancel="deleteConfirmOpen = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<style scoped>
.admin-family {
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

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.search-field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 260px;
  max-width: 380px;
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
.control-textarea:focus {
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
