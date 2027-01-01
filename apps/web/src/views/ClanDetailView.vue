<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { ArrowLeft, Check, Copy, ExternalLink } from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import StatusPill from "@/components/ui/StatusPill.vue";
import { buildInGameClanUrl, useClansStore } from "@/stores/clans";
import type { ClanSummary, FamilyClan } from "@/stores/clans";
import { findDiscordLink } from "@/utils/clanExport";

const route = useRoute();
const clansStore = useClansStore();

const clan = ref<ClanSummary | null>(null);
const familyClans = ref<Array<FamilyClan>>([]);
const loading = ref(true);
const notFound = ref(false);
const copiedTag = ref<string | null>(null);

let copyTimer: ReturnType<typeof setTimeout> | null = null;

const slug = computed(() => {
  const param = route.params.slug;
  return typeof param === "string" ? param : "";
});

const discordLink = computed(() => (clan.value ? findDiscordLink(clan.value.socials) : null));

const formattedLastSync = computed(() => {
  const ts = clan.value?.lastCocSyncAt;
  if (!ts) {
    return "Not yet synced";
  }
  return ts.slice(0, 16).replace("T", " ");
});

function formatWarFrequency(value: string | null): string {
  switch (value) {
    case "always":
      return "Always";
    case "moreThanOncePerWeek":
      return "2+ / week";
    case "oncePerWeek":
      return "1 / week";
    case "lessThanOncePerWeek":
      return "Rarely";
    case "never":
      return "Never";
    default:
      return "—";
  }
}

const hasLiveCocProfile = computed(() => {
  const current = clan.value;
  if (!current) {
    return false;
  }
  return (
    current.warWins !== null ||
    current.capitalLeague !== null ||
    current.requiredTownHallLevel !== null ||
    current.requiredTrophies !== null ||
    current.warFrequency !== null ||
    current.description !== null
  );
});

const warRecordLabel = computed(() => {
  const current = clan.value;
  if (!current) {
    return "—";
  }
  if (current.isWarLogPublic === false && current.warLosses === null) {
    return `${current.warWins ?? 0} wins`;
  }
  if (current.warWins === null && current.warLosses === null && current.warTies === null) {
    return "—";
  }
  return `${current.warWins ?? 0}W – ${current.warLosses ?? 0}L – ${current.warTies ?? 0}T`;
});

const warRecordSubtext = computed(() => {
  const current = clan.value;
  if (!current) {
    return "";
  }
  if (current.isWarLogPublic === false && current.warLosses === null) {
    return "Private war log";
  }
  return current.isWarLogPublic ? "Public war log" : "";
});

const requirementsLabel = computed(() => {
  const current = clan.value;
  if (!current) {
    return "—";
  }
  const parts: Array<string> = [];
  if (current.requiredTownHallLevel !== null && current.requiredTownHallLevel > 0) {
    parts.push(`TH ${current.requiredTownHallLevel}+`);
  }
  if (current.requiredTrophies !== null && current.requiredTrophies > 0) {
    parts.push(`${current.requiredTrophies.toLocaleString("en-US")} trophies`);
  }
  return parts.length > 0 ? parts.join(" · ") : "None listed";
});

async function loadClan(targetSlug: string) {
  loading.value = true;
  notFound.value = false;
  try {
    const result = await clansStore.fetchClanBySlug(targetSlug);
    if (!result) {
      clan.value = null;
      familyClans.value = [];
      notFound.value = true;
      return;
    }
    clan.value = result.clan;
    familyClans.value = result.familyClans;
    document.title = `${result.clan.name} — RCS Clans`;
  } finally {
    loading.value = false;
  }
}

watch(
  slug,
  (nextSlug) => {
    if (nextSlug) {
      void loadClan(nextSlug);
    }
  },
  { immediate: true },
);

async function copyTag(tag: string) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(tag);
    }
    copiedTag.value = tag;
    if (copyTimer) {
      clearTimeout(copyTimer);
    }
    copyTimer = setTimeout(() => {
      if (copiedTag.value === tag) {
        copiedTag.value = null;
      }
    }, 1800);
  } catch {
    copiedTag.value = null;
  }
}
</script>

<template>
  <div class="clan-detail-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/clans" class="breadcrumb-link">
          <ArrowLeft :size="15" aria-hidden="true" />
          <span>Back to clan directory</span>
        </RouterLink>
      </nav>

      <div v-if="loading" class="state-panel">
        <p class="muted-copy">Loading clan details...</p>
      </div>

      <div v-else-if="notFound || !clan" class="state-panel">
        <h1>Clan not found</h1>
        <p class="muted-copy">
          We could not find a verified Reddit Clan System entry matching this URL.
        </p>
        <RouterLink to="/clans" class="btn btn-primary btn-md">Browse verified clans</RouterLink>
      </div>

      <div v-else class="detail-stack">
        <!-- Hero -->
        <header class="detail-hero">
          <div class="detail-identity">
            <img
              v-if="clan.badgeUrl"
              :src="clan.badgeUrl"
              :alt="`${clan.name} clan badge`"
              class="clan-badge-lg"
            />
            <RcsShield v-else :size="48" />

            <div class="detail-titles">
              <div class="detail-top-row">
                <span class="mono-label">{{ clan.category }}</span>
                <StatusPill :status="clan.status" />
              </div>
              <h1>{{ clan.name }}</h1>
              <div class="tag-row">
                <span class="mono clan-tag">{{ clan.tag }}</span>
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
            </div>
          </div>

          <div class="detail-actions">
            <a
              :href="buildInGameClanUrl(clan.tag)"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary btn-md"
            >
              <span>Open in Clash of Clans</span>
              <ExternalLink :size="15" aria-hidden="true" />
            </a>
            <a
              v-if="discordLink"
              :href="discordLink.href"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-md"
            >
              <span>Join clan Discord</span>
              <ExternalLink :size="15" aria-hidden="true" />
            </a>
          </div>
        </header>

        <!-- Stats strip -->
        <section class="stats-grid" aria-label="Clan statistics">
          <div class="stat-card">
            <span class="mono-label">Members</span>
            <span class="mono stat-value">{{ clan.members }}/50</span>
          </div>
          <div class="stat-card">
            <span class="mono-label">Leader</span>
            <span class="stat-value">{{ clan.leader }}</span>
          </div>
          <div class="stat-card">
            <span class="mono-label">Clan level</span>
            <span class="mono stat-value">{{
              clan.clanLevel !== null ? clan.clanLevel : "—"
            }}</span>
          </div>
          <div class="stat-card">
            <span class="mono-label">CWL league</span>
            <span class="stat-value">{{ clan.warLeague ?? "—" }}</span>
          </div>
          <div class="stat-card">
            <span class="mono-label">Last CoC sync</span>
            <span class="mono stat-value stat-value--sm">{{ formattedLastSync }}</span>
          </div>
        </section>

        <!-- Live Clash of Clans stats -->
        <section
          v-if="hasLiveCocProfile"
          class="live-coc-section"
          aria-label="Live Clash of Clans statistics"
        >
          <div class="section-head">
            <span class="mono-label">Clash of Clans API</span>
            <h2>Live Clash of Clans stats</h2>
          </div>
          <div class="coc-stats-grid">
            <div class="stat-card">
              <span class="mono-label">War record</span>
              <span class="mono stat-value">{{ warRecordLabel }}</span>
              <span v-if="warRecordSubtext" class="stat-subtext">{{ warRecordSubtext }}</span>
            </div>
            <div class="stat-card">
              <span class="mono-label">War win streak</span>
              <span class="mono stat-value">{{
                clan.warWinStreak !== null ? clan.warWinStreak : "—"
              }}</span>
              <span v-if="clan.warFrequency" class="stat-subtext">
                Wars: {{ formatWarFrequency(clan.warFrequency) }}
              </span>
            </div>
            <div class="stat-card">
              <span class="mono-label">Capital league</span>
              <span class="stat-value">{{ clan.capitalLeague ?? "—" }}</span>
            </div>
            <div class="stat-card">
              <span class="mono-label">In-game requirements</span>
              <span class="stat-value stat-value--sm">{{ requirementsLabel }}</span>
            </div>
          </div>
        </section>

        <!-- Notes & application reminder -->
        <div class="detail-grid">
          <section class="info-card">
            <span class="mono-label">Requirements &amp; notes</span>
            <h2>About {{ clan.name }}</h2>
            <p class="notes-copy">{{ clan.notes || "No additional notes listed." }}</p>

            <div v-if="clan.description" class="ingame-description">
              <span class="mono-label">In-game clan description</span>
              <p class="notes-copy">{{ clan.description }}</p>
            </div>

            <div v-if="clan.socials.length > 0" class="socials-block">
              <span class="mono-label">Links</span>
              <div class="socials-list">
                <a
                  v-for="social in clan.socials"
                  :key="social.href"
                  :href="social.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-secondary btn-sm"
                >
                  <span>{{ social.label }}</span>
                  <ExternalLink :size="13" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          <aside class="apply-callout">
            <span class="mono-label">How to apply</span>
            <h3>Before requesting in-game</h3>
            <p class="muted-copy">
              Include the official Reddit Clan System password in your join request, or apply via
              the clan's Discord server if required above.
            </p>
            <RouterLink to="/wiki/rules#clan-rules" class="inline-link">
              Read the RCS rules &amp; password
            </RouterLink>
          </aside>
        </div>

        <!-- Affiliated family clans -->
        <section v-if="familyClans.length > 0" class="family-block">
          <div class="section-head">
            <span class="mono-label">Sister &amp; feeder rosters</span>
            <h2>Official family clans</h2>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <caption class="visually-hidden">
                Official family clans for
                {{ clan.name }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Clan Name</th>
                  <th scope="col">Tag</th>
                  <th scope="col">Members</th>
                  <th scope="col">Contact</th>
                  <th scope="col">Discord</th>
                  <th scope="col">Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="family in familyClans" :key="family.id">
                  <td class="cell-strong">
                    <div class="family-name-cell">
                      <img
                        v-if="family.badgeUrl"
                        :src="family.badgeUrl"
                        :alt="`${family.name} badge`"
                        class="clan-badge-xs"
                      />
                      <span>{{ family.name }}</span>
                    </div>
                    <div
                      v-if="family.clanLevel !== null || family.warLeague"
                      class="family-meta-line cell-muted mono"
                    >
                      <span v-if="family.clanLevel !== null">Lv {{ family.clanLevel }}</span>
                      <span v-if="family.clanLevel !== null && family.warLeague"> · </span>
                      <span v-if="family.warLeague">{{ family.warLeague }}</span>
                    </div>
                  </td>
                  <td class="mono">
                    <a
                      :href="buildInGameClanUrl(family.tag)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-link"
                    >
                      {{ family.tag }}
                    </a>
                  </td>
                  <td class="mono">{{ family.members }}/50</td>
                  <td>{{ family.contact }}</td>
                  <td>
                    <a
                      v-if="family.discordUrl"
                      :href="family.discordUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="discord-inline-link"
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
  </div>
</template>

<style scoped>
.clan-detail-page {
  padding-block: var(--space-8) var(--space-20);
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

.breadcrumb {
  margin-bottom: var(--space-6);
}

.breadcrumb-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  color: var(--link);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
}

.breadcrumb-link:hover {
  color: var(--text-strong);
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-8);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-panel);
}

.detail-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.detail-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-6);
  padding: var(--space-8);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-panel);
}

.detail-identity {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.clan-badge-lg {
  width: 64px;
  height: 64px;
  object-fit: contain;
  flex-shrink: 0;
}

.detail-titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.detail-top-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.tag-row {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.clan-tag {
  font-size: 0.9375rem;
  color: var(--text-muted);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  color: var(--text-muted);
  cursor: pointer;
}

.icon-btn:hover {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-4);
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-strong);
}

.stat-value--sm {
  font-size: 0.875rem;
  margin-top: 4px;
}

.stat-subtext {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.live-coc-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.coc-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
}

.ingame-description {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-top: var(--space-2);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.family-name-cell {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.clan-badge-xs {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}

.family-meta-line {
  margin-top: 2px;
  font-size: 0.75rem;
  font-weight: 400;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

.info-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.notes-copy {
  color: var(--text-body);
}

.socials-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-top: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.socials-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.apply-callout {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-left: 2px solid var(--brand);
  border-radius: var(--radius-card);
}

.muted-copy {
  font-size: 0.9375rem;
  color: var(--text-muted);
}

.inline-link,
.discord-inline-link {
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.discord-inline-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.inline-link:hover,
.discord-inline-link:hover {
  color: var(--brand-hover);
}

.family-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.section-head {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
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
}

.data-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
}

.data-table tbody tr:last-child td {
  border-bottom: none;
}

.cell-strong {
  font-weight: 600;
  color: var(--text-strong);
}

.cell-muted {
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .coc-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .detail-hero {
    padding: var(--space-6);
  }

  .detail-identity {
    flex-direction: column;
    align-items: flex-start;
  }

  .stats-grid,
  .coc-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
