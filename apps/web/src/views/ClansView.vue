<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Search } from "lucide-vue-next";
import StatusPill from "@/components/ui/StatusPill.vue";
import { useClansStore } from "@/stores/clans";
import type { ClanCategory, RecruitmentStatus } from "@/stores/clans";

const route = useRoute();
const clansStore = useClansStore();

const searchQuery = ref("");
const activeCategory = ref<"All" | ClanCategory>("All");
const activeStatus = ref<"all" | RecruitmentStatus>("all");

const STATUS_FILTERS: Array<{ value: "all" | RecruitmentStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Accepting" },
  { value: "contact", label: "Contact" },
  { value: "closed", label: "Not accepting" },
];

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
  return clansStore.clans.filter((clan) => {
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
      clan.leader.toLowerCase().includes(query)
    );
  });
});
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

      <!-- Controls -->
      <div class="directory-controls">
        <label class="search-field">
          <span class="visually-hidden">Search clans by name, tag, or leader</span>
          <Search :size="16" class="search-icon" aria-hidden="true" />
          <input
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Search name, tag, or leader..."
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
              <th scope="col">Clan</th>
              <th scope="col">Tag</th>
              <th scope="col">Leader</th>
              <th scope="col">Members</th>
              <th scope="col">Status</th>
              <th scope="col">Family</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="clan in filteredClans" :key="clan.id">
              <td>
                <div class="clan-cell-name">{{ clan.name }}</div>
                <div class="clan-cell-cat">{{ clan.category }}</div>
              </td>
              <td class="mono">{{ clan.tag }}</td>
              <td>{{ clan.leader }}</td>
              <td class="mono">{{ clan.members }}/50</td>
              <td><StatusPill :status="clan.status" /></td>
              <td>
                <a v-if="clan.hasFamily" href="#family-clans" class="family-link">View family</a>
                <span v-else class="cell-muted">—</span>
              </td>
            </tr>
            <tr v-if="filteredClans.length === 0">
              <td colspan="6" class="empty-state">No clans match the current filters.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Cards -->
      <div class="mobile-cards">
        <article v-for="clan in filteredClans" :key="clan.id" class="clan-card">
          <div class="clan-card-top">
            <div>
              <h2>{{ clan.name }}</h2>
              <span class="mono clan-card-tag">{{ clan.tag }}</span>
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
          <p class="clan-card-notes">{{ clan.notes }}</p>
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
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="family in clansStore.familyClans" :key="family.id">
                <td>{{ family.homeClan }}</td>
                <td class="clan-cell-name">{{ family.name }}</td>
                <td class="mono">{{ family.tag }}</td>
                <td class="mono">{{ family.members }}/50</td>
                <td>{{ family.contact }}</td>
                <td class="cell-muted">{{ family.notes }}</td>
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
  margin-bottom: var(--space-8);
}

.page-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
  color: var(--text-strong);
}

.directory-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.search-field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 280px;
  max-width: 420px;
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

.search-input:focus {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-color: var(--brand-pressed);
}

.status-chips {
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

.clan-cell-name {
  font-weight: 600;
  color: var(--text-strong);
}

.clan-cell-cat,
.cell-muted {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.family-link {
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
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

.clan-card-top h2 {
  font-size: 1.125rem;
}

.clan-card-tag {
  font-size: 0.75rem;
  color: var(--text-muted);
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

.clan-card-notes {
  font-size: 0.875rem;
  color: var(--text-muted);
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

  .desktop-table {
    display: none;
  }

  .mobile-cards {
    display: flex;
  }
}
</style>
