<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Search,
} from "lucide-vue-next";
import StatusPill from "@/components/ui/StatusPill.vue";
import { buildInGameClanUrl, useClansStore } from "@/stores/clans";
import type { ClanCategory, RecruitmentStatus } from "@/stores/clans";
import { clansToCsv, clansToMarkdown } from "@/utils/clanExport";

type SortKey = "name" | "members" | "level" | "status";
type SortDir = "asc" | "desc";

const route = useRoute();
const clansStore = useClansStore();

const searchQuery = ref("");
const activeCategory = ref<"All" | ClanCategory>("All");
const activeStatus = ref<"all" | RecruitmentStatus>("all");
const sortKey = ref<SortKey>("name");
const sortDir = ref<SortDir>("asc");
const expandedIds = ref<Set<string>>(new Set());
const copiedTag = ref<string | null>(null);
const copiedMarkdown = ref(false);

let copyResetTimer: ReturnType<typeof setTimeout> | null = null;
let markdownResetTimer: ReturnType<typeof setTimeout> | null = null;

const STATUS_FILTERS: Array<{ value: "all" | RecruitmentStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Accepting" },
  { value: "contact", label: "Contact" },
  { value: "closed", label: "Not accepting" },
];

const STATUS_RANK: Record<RecruitmentStatus, number> = {
  open: 0,
  contact: 1,
  closed: 2,
};

onMounted(() => {
  void clansStore.fetchDirectory();
});

watch(
  () => route.query.category,
  (category) => {
    if (
      typeof category === "string" &&
      clansStore.categories.some((item) => item.name === category)
    ) {
      activeCategory.value = category as ClanCategory;
    }
  },
  { immediate: true },
);

const filteredClans = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  const filtered = clansStore.clans.filter((clan) => {
    if (activeCategory.value !== "All" && clan.category !== activeCategory.value) {
      return false;
    }
    if (activeStatus.value !== "all" && clan.status !== activeStatus.value) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      clan.name.toLowerCase().includes(query) ||
      clan.tag.toLowerCase().includes(query) ||
      clan.leader.toLowerCase().includes(query) ||
      clan.notes.toLowerCase().includes(query)
    );
  });

  const factor = sortDir.value === "asc" ? 1 : -1;
  return [...filtered].sort((a, b) => {
    switch (sortKey.value) {
      case "members":
        return (a.members - b.members) * factor;
      case "level":
        return ((a.clanLevel ?? -1) - (b.clanLevel ?? -1)) * factor;
      case "status":
        return (STATUS_RANK[a.status] - STATUS_RANK[b.status]) * factor;
      case "name":
      default:
        return a.name.localeCompare(b.name) * factor;
    }
  });
});

function toggleSort(key: SortKey) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  } else {
    sortKey.value = key;
    sortDir.value = key === "members" || key === "level" ? "desc" : "asc";
  }
}

function getAriaSort(key: SortKey): "ascending" | "descending" | "none" {
  if (sortKey.value !== key) {
    return "none";
  }
  return sortDir.value === "asc" ? "ascending" : "descending";
}

function handleMobileSortChange(event: Event) {
  const target: unknown = event.target;
  if (
    typeof target !== "object" ||
    target === null ||
    !("value" in target) ||
    typeof target.value !== "string"
  ) {
    return;
  }
  const [key, dir] = target.value.split(":");
  if (key === "name" || key === "members" || key === "level" || key === "status") {
    sortKey.value = key;
  }
  if (dir === "asc" || dir === "desc") {
    sortDir.value = dir;
  }
}

function toggleNotes(id: string) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  expandedIds.value = next;
}

async function copyTag(tag: string) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(tag);
    }
    copiedTag.value = tag;
    if (copyResetTimer) {
      clearTimeout(copyResetTimer);
    }
    copyResetTimer = setTimeout(() => {
      if (copiedTag.value === tag) {
        copiedTag.value = null;
      }
    }, 1800);
  } catch {
    copiedTag.value = null;
  }
}

function handleExportCsv() {
  const csv = clansToCsv(filteredClans.value);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `rcs-clans-${clansStore.lastUpdated}.csv`;
  document.body.append(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function handleCopyMarkdown() {
  const md = clansToMarkdown(filteredClans.value);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(md);
    }
    copiedMarkdown.value = true;
    if (markdownResetTimer) {
      clearTimeout(markdownResetTimer);
    }
    markdownResetTimer = setTimeout(() => {
      copiedMarkdown.value = false;
    }, 2000);
  } catch {
    copiedMarkdown.value = false;
  }
}
</script>

<template>
  <div class="clans-page">
    <div class="container">
      <header class="page-header">
        <div>
          <span class="mono-label">Verified directory</span>
          <h1>RCS Clans</h1>
        </div>
        <div class="page-meta">
          <span class="mono">{{ filteredClans.length }} clans shown</span>
          <span class="mono-label">Updated {{ clansStore.lastUpdated }}</span>
        </div>
      </header>

      <div v-if="clansStore.error" class="directory-notice" role="status">
        {{ clansStore.error }}
      </div>

      <!-- Controls -->
      <div class="directory-controls">
        <label class="search-field">
          <span class="visually-hidden">Search clans by name, tag, leader, or notes</span>
          <Search :size="16" class="search-icon" aria-hidden="true" />
          <input
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Search name, tag, leader, or notes..."
          />
        </label>

        <div class="status-chips" role="group" aria-label="Filter by recruitment status">
          <button
            v-for="filter in STATUS_FILTERS"
            :key="filter.value"
            type="button"
            class="filter-chip"
            :class="{ 'is-active': activeStatus === filter.value }"
            @click="activeStatus = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>

        <div class="export-actions">
          <button type="button" class="btn btn-secondary btn-sm" @click="handleExportCsv">
            <Download :size="14" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="handleCopyMarkdown">
            <Check v-if="copiedMarkdown" :size="14" aria-hidden="true" />
            <Copy v-else :size="14" aria-hidden="true" />
            <span>{{ copiedMarkdown ? "Copied Markdown" : "Copy Markdown" }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Sort Control -->
      <div class="mobile-sort-bar">
        <label class="mobile-sort-label">
          <span class="mono-label">Sort by</span>
          <select
            class="mobile-sort-select"
            :value="`${sortKey}:${sortDir}`"
            @change="handleMobileSortChange"
          >
            <option value="name:asc">Name (A–Z)</option>
            <option value="name:desc">Name (Z–A)</option>
            <option value="members:desc">Members (High–Low)</option>
            <option value="members:asc">Members (Low–High)</option>
            <option value="level:desc">Level (High–Low)</option>
            <option value="status:asc">Status (Open first)</option>
          </select>
        </label>
      </div>

      <!-- Category tabs -->
      <div class="category-tabs" role="tablist" aria-label="Clan categories">
        <button
          type="button"
          role="tab"
          :aria-selected="activeCategory === 'All'"
          class="category-tab"
          :class="{ 'is-active': activeCategory === 'All' }"
          @click="activeCategory = 'All'"
        >
          All
        </button>
        <button
          v-for="cat in clansStore.categories"
          :key="cat.name"
          type="button"
          role="tab"
          :aria-selected="activeCategory === cat.name"
          class="category-tab"
          :class="{ 'is-active': activeCategory === cat.name }"
          @click="activeCategory = cat.name"
        >
          {{ cat.name }}
        </button>
      </div>

      <!-- Desktop Table -->
      <div class="table-wrap desktop-table">
        <table class="data-table">
          <caption class="visually-hidden">
            Verified Reddit Clan System clans
          </caption>
          <thead>
            <tr>
              <th scope="col" :aria-sort="getAriaSort('name')">
                <button type="button" class="sort-btn" @click="toggleSort('name')">
                  <span>Clan</span>
                  <ArrowUp
                    v-if="sortKey === 'name' && sortDir === 'asc'"
                    :size="12"
                    aria-hidden="true"
                  />
                  <ArrowDown
                    v-else-if="sortKey === 'name' && sortDir === 'desc'"
                    :size="12"
                    aria-hidden="true"
                  />
                </button>
              </th>
              <th scope="col">Tag</th>
              <th scope="col">Leader</th>
              <th scope="col" :aria-sort="getAriaSort('members')">
                <button type="button" class="sort-btn" @click="toggleSort('members')">
                  <span>Members</span>
                  <ArrowUp
                    v-if="sortKey === 'members' && sortDir === 'asc'"
                    :size="12"
                    aria-hidden="true"
                  />
                  <ArrowDown
                    v-else-if="sortKey === 'members' && sortDir === 'desc'"
                    :size="12"
                    aria-hidden="true"
                  />
                </button>
              </th>
              <th scope="col" :aria-sort="getAriaSort('level')">
                <button type="button" class="sort-btn" @click="toggleSort('level')">
                  <span>Level</span>
                  <ArrowUp
                    v-if="sortKey === 'level' && sortDir === 'asc'"
                    :size="12"
                    aria-hidden="true"
                  />
                  <ArrowDown
                    v-else-if="sortKey === 'level' && sortDir === 'desc'"
                    :size="12"
                    aria-hidden="true"
                  />
                </button>
              </th>
              <th scope="col" :aria-sort="getAriaSort('status')">
                <button type="button" class="sort-btn" @click="toggleSort('status')">
                  <span>Status</span>
                  <ArrowUp
                    v-if="sortKey === 'status' && sortDir === 'asc'"
                    :size="12"
                    aria-hidden="true"
                  />
                  <ArrowDown
                    v-else-if="sortKey === 'status' && sortDir === 'desc'"
                    :size="12"
                    aria-hidden="true"
                  />
                </button>
              </th>
              <th scope="col">Socials</th>
              <th scope="col"><span class="visually-hidden">Notes</span></th>
            </tr>
          </thead>
          <tbody>
            <template v-for="clan in filteredClans" :key="clan.id">
              <tr>
                <td>
                  <div class="clan-cell-main">
                    <img
                      v-if="clan.badgeUrl"
                      :src="clan.badgeUrl"
                      :alt="`${clan.name} badge`"
                      class="clan-badge-sm"
                    />
                    <div class="clan-cell-text">
                      <RouterLink :to="`/clans/${clan.slug}`" class="clan-name-link">
                        {{ clan.name }}
                      </RouterLink>
                      <div class="clan-cell-meta">
                        <span class="clan-cell-cat">{{ clan.category }}</span>
                        <span v-if="clan.warLeague" class="meta-chip mono">{{
                          clan.warLeague
                        }}</span>
                        <a v-if="clan.hasFamily" href="#family-clans" class="family-badge"
                          >Family</a
                        >
                      </div>
                    </div>
                  </div>
                </td>
                <td class="mono">
                  <div class="tag-actions">
                    <a
                      :href="buildInGameClanUrl(clan.tag)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="tag-link"
                    >
                      {{ clan.tag }}
                    </a>
                    <button
                      type="button"
                      class="icon-btn"
                      :aria-label="`Copy tag ${clan.tag}`"
                      @click="copyTag(clan.tag)"
                    >
                      <Check v-if="copiedTag === clan.tag" :size="14" aria-hidden="true" />
                      <Copy v-else :size="14" aria-hidden="true" />
                    </button>
                  </div>
                </td>
                <td>{{ clan.leader }}</td>
                <td class="mono">{{ clan.members }}/50</td>
                <td class="mono cell-muted">
                  {{ clan.clanLevel !== null ? clan.clanLevel : "—" }}
                </td>
                <td>
                  <StatusPill
                    :status="clan.status"
                    :label="
                      clan.status === 'open'
                        ? 'Open'
                        : clan.status === 'contact'
                          ? 'Contact'
                          : 'Closed'
                    "
                  />
                </td>
                <td>
                  <div v-if="clan.socials.length > 0" class="social-links">
                    <a
                      v-for="social in clan.socials"
                      :key="social.href"
                      :href="social.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="social-link"
                    >
                      <span>{{ social.label }}</span>
                      <ExternalLink :size="12" aria-hidden="true" />
                    </a>
                  </div>
                  <span v-else class="cell-muted">—</span>
                </td>
                <td class="notes-toggle-cell">
                  <button
                    v-if="clan.notes"
                    type="button"
                    class="notes-toggle-btn"
                    :aria-expanded="expandedIds.has(clan.id)"
                    :aria-label="`Toggle notes for ${clan.name}`"
                    @click="toggleNotes(clan.id)"
                  >
                    <ChevronDown
                      :size="16"
                      :class="{ rotated: expandedIds.has(clan.id) }"
                      aria-hidden="true"
                    />
                  </button>
                </td>
              </tr>
              <tr v-if="expandedIds.has(clan.id) && clan.notes" class="notes-row">
                <td colspan="8">
                  <div class="notes-panel">
                    <span class="mono-label">Notes</span>
                    <p>{{ clan.notes }}</p>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="filteredClans.length === 0">
              <td colspan="8" class="empty-state">No clans match the current filters.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Cards -->
      <div class="mobile-cards">
        <article v-for="clan in filteredClans" :key="clan.id" class="clan-card">
          <div class="clan-card-top">
            <div class="clan-card-identity">
              <img
                v-if="clan.badgeUrl"
                :src="clan.badgeUrl"
                :alt="`${clan.name} badge`"
                class="clan-badge-sm"
              />
              <div>
                <h2>
                  <RouterLink :to="`/clans/${clan.slug}`" class="clan-name-link">
                    {{ clan.name }}
                  </RouterLink>
                </h2>
                <div class="tag-actions">
                  <a
                    :href="buildInGameClanUrl(clan.tag)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mono clan-card-tag tag-link"
                  >
                    {{ clan.tag }}
                  </a>
                  <button
                    type="button"
                    class="icon-btn icon-btn--mobile"
                    :aria-label="`Copy tag ${clan.tag}`"
                    @click="copyTag(clan.tag)"
                  >
                    <Check v-if="copiedTag === clan.tag" :size="15" aria-hidden="true" />
                    <Copy v-else :size="15" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
            <StatusPill
              :status="clan.status"
              :label="
                clan.status === 'open' ? 'Open' : clan.status === 'contact' ? 'Contact' : 'Closed'
              "
            />
          </div>
          <dl class="clan-card-meta">
            <div>
              <dt class="mono-label">Category</dt>
              <dd>{{ clan.category }}</dd>
            </div>
            <div>
              <dt class="mono-label">Leader</dt>
              <dd>{{ clan.leader }}</dd>
            </div>
            <div>
              <dt class="mono-label">Members</dt>
              <dd class="mono">{{ clan.members }}/50</dd>
            </div>
          </dl>
          <div v-if="clan.clanLevel !== null || clan.warLeague" class="clan-card-chips">
            <span v-if="clan.clanLevel !== null" class="meta-chip mono"
              >Lv {{ clan.clanLevel }}</span
            >
            <span v-if="clan.warLeague" class="meta-chip mono">{{ clan.warLeague }}</span>
          </div>
          <p v-if="clan.notes" class="clan-card-notes">{{ clan.notes }}</p>
          <div v-if="clan.socials.length > 0 || clan.hasFamily" class="clan-card-links">
            <a v-if="clan.hasFamily" href="#family-clans" class="family-link">Family clans</a>
            <a
              v-for="social in clan.socials"
              :key="social.href"
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
              class="social-link"
            >
              <span>{{ social.label }}</span>
              <ExternalLink :size="12" aria-hidden="true" />
            </a>
          </div>
        </article>
        <p v-if="filteredClans.length === 0" class="empty-state">
          No clans match the current filters.
        </p>
      </div>

      <!-- Official Family Clans -->
      <section id="family-clans" class="family-section">
        <div class="section-header">
          <span class="mono-label">Affiliated rosters</span>
          <h2>Official Family Clans</h2>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <caption class="visually-hidden">
              Official family clans
            </caption>
            <thead>
              <tr>
                <th scope="col">Home Clan</th>
                <th scope="col">Clan Name</th>
                <th scope="col">Clan Tag</th>
                <th scope="col">Members</th>
                <th scope="col">Contact</th>
                <th scope="col">Discord</th>
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="family in clansStore.familyClans" :key="family.id">
                <td>{{ family.homeClan }}</td>
                <td>
                  <div class="clan-cell-name">{{ family.name }}</div>
                  <div v-if="family.clanLevel !== null" class="clan-cell-cat">
                    Lv {{ family.clanLevel }}
                  </div>
                </td>
                <td class="mono">
                  <div class="tag-actions">
                    <a
                      :href="buildInGameClanUrl(family.tag)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="tag-link"
                    >
                      {{ family.tag }}
                    </a>
                    <button
                      type="button"
                      class="icon-btn"
                      :aria-label="`Copy tag ${family.tag}`"
                      @click="copyTag(family.tag)"
                    >
                      <Check v-if="copiedTag === family.tag" :size="14" aria-hidden="true" />
                      <Copy v-else :size="14" aria-hidden="true" />
                    </button>
                  </div>
                </td>
                <td class="mono">{{ family.members }}/50</td>
                <td>{{ family.contact }}</td>
                <td>
                  <a
                    v-if="family.discordUrl"
                    :href="family.discordUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="social-link"
                  >
                    <span>Discord</span>
                    <ExternalLink :size="12" aria-hidden="true" />
                  </a>
                  <span v-else class="cell-muted">—</span>
                </td>
                <td class="cell-muted">{{ family.notes || "—" }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.clans-page {
  padding-block: var(--space-12) var(--space-20);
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

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-6);
  margin-bottom: var(--space-6);
}

.page-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
  color: var(--text-strong);
}

.directory-notice {
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-subtle);
  border-left: 2px solid var(--status-contact);
  border-radius: var(--radius-control);
  font-size: 0.875rem;
  color: var(--text-muted);
}

.directory-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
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
  left: var(--space-3);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 44px;
  padding: 0 var(--space-3) 0 38px;
  background: var(--surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-strong);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
}

.search-input:focus,
.mobile-sort-select:focus {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-color: var(--brand-pressed);
}

.status-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.export-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.filter-chip {
  min-height: 40px;
  padding: 0 var(--space-3);
  background: transparent;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.filter-chip:hover {
  background: var(--surface-hover);
  border-color: var(--border-strong);
  color: var(--text-strong);
}

.filter-chip.is-active {
  background: var(--surface-3);
  border-color: var(--border-strong);
  color: var(--text-strong);
}

.mobile-sort-bar {
  display: none;
  margin-bottom: var(--space-4);
}

.mobile-sort-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.mobile-sort-select {
  flex: 1;
  height: 44px;
  padding: 0 var(--space-3);
  background: var(--surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-control);
  color: var(--text-strong);
  font-family: var(--font-sans);
  font-size: 0.875rem;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: var(--space-6);
}

.category-tab {
  position: relative;
  min-height: 44px;
  padding: 0 var(--space-1);
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
}

.category-tab::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--brand);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--duration-fast) var(--ease-out);
}

.category-tab:hover,
.category-tab.is-active {
  color: var(--text-strong);
}

.category-tab.is-active::after {
  transform: scaleX(1);
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.data-table th {
  padding: var(--space-3) var(--space-4);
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

.sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  background: transparent;
  border: none;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  color: inherit;
  cursor: pointer;
}

.sort-btn:hover {
  color: var(--text-strong);
}

.data-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}

.data-table tbody tr:last-child td {
  border-bottom: none;
}

.data-table tbody tr:hover {
  background: var(--surface-hover);
}

.clan-cell-main {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.clan-badge-sm {
  width: 28px;
  height: 28px;
  object-fit: contain;
  flex-shrink: 0;
}

.clan-cell-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.clan-name-link {
  font-weight: 600;
  color: var(--text-strong);
  text-decoration: none;
}

.clan-name-link:hover {
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.clan-cell-name {
  font-weight: 600;
  color: var(--text-strong);
}

.clan-cell-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.clan-cell-cat,
.cell-muted {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.meta-chip {
  padding: 1px 6px;
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  font-size: 0.75rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.family-badge {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.tag-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tag-link {
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.tag-link:hover {
  color: var(--brand-hover);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  color: var(--text-muted);
  cursor: pointer;
}

.icon-btn:hover {
  background: var(--surface-hover);
  border-color: var(--border-subtle);
  color: var(--text-strong);
}

.icon-btn--mobile {
  width: 44px;
  height: 44px;
}

.social-links {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.social-link,
.family-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--link);
  font-size: 0.8125rem;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.social-link:hover,
.family-link:hover {
  color: var(--brand-hover);
}

.notes-toggle-cell {
  width: 44px;
  text-align: right;
}

.notes-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  color: var(--text-muted);
  cursor: pointer;
}

.notes-toggle-btn:hover {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.rotated {
  transform: rotate(180deg);
}

.notes-row td {
  background: var(--bg-deep);
}

.notes-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-1) 0;
  font-size: 0.875rem;
  color: var(--text-body);
}

.empty-state {
  text-align: center;
  color: var(--text-muted);
  padding: var(--space-8);
}

.mobile-cards {
  display: none;
  flex-direction: column;
  gap: var(--space-4);
}

.clan-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.clan-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.clan-card-identity {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.clan-card-top h2 {
  font-size: 1.125rem;
}

.clan-card-tag {
  font-size: 0.75rem;
}

.clan-card-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
  margin: 0;
}

.clan-card-meta dd {
  margin: 2px 0 0;
  font-size: 0.875rem;
  color: var(--text-strong);
}

.clan-card-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.clan-card-notes {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.clan-card-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
}

.family-section {
  margin-top: var(--space-16);
}

.section-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-meta {
    align-items: flex-start;
  }

  .mobile-sort-bar {
    display: block;
  }

  .desktop-table {
    display: none;
  }

  .mobile-cards {
    display: flex;
  }
}
</style>
