<script setup lang="ts">
import { onMounted } from "vue";
import { RouterLink } from "vue-router";
import { ArrowRight, ExternalLink, ShieldCheck } from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import StatusPill from "@/components/ui/StatusPill.vue";
import { useClansStore } from "@/stores/clans";
import { RCS_DISCORD_URL } from "@/constants/links";

const clansStore = useClansStore();
const DISCORD_URL = RCS_DISCORD_URL;

onMounted(() => {
  void clansStore.fetchDirectory();
});

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Check the rules",
    description: "Review FairPlay expectations, leadership requirements, and verification policy.",
  },
  {
    step: "02",
    title: "Find or verify a clan",
    description:
      "Browse verified clans by category and recruitment status, or prepare an application.",
  },
  {
    step: "03",
    title: "Join the Discord",
    description: "Connect with clan leaders, moderators, and fellow Reddit Clan System members.",
  },
];

const WIKI_RESOURCES = [
  {
    label: "Rules & FairPlay",
    to: "/wiki/rules",
    desc: "System rules, password, and Clan Leader Agreement.",
  },
  {
    label: "Prospective clans",
    to: "/wiki/prospective-clans",
    desc: "How new clans apply and verify.",
  },
  {
    label: "Promoted leaders",
    to: "/wiki/promoted-leaders",
    desc: "Leader roster and transition rules.",
  },
  {
    label: "Other information",
    to: "/wiki/rules#other-information",
    desc: "Reporting issues, official verification checks, and recruitment threads.",
  },
];
</script>

<template>
  <div class="home-page">
    <!-- Hero -->
    <section class="hero-section">
      <div class="hero-shield-watermark" aria-hidden="true">
        <RcsShield :size="48" class="watermark-svg" />
      </div>
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="mono-label">Reddit Clan System</span>
          <h1 class="hero-title">The official league ledger for RCS Clans.</h1>
          <p class="hero-intro">
            Verified Clash of Clans communities, recruitment statuses, official family rosters, and
            league rules maintained by the Reddit Clan System.
          </p>
          <div class="hero-actions">
            <RouterLink to="/clans" class="btn btn-primary btn-lg">
              <span>Browse verified clans</span>
              <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
            <RouterLink to="/wiki/rules" class="btn btn-secondary btn-lg"> How to join </RouterLink>
          </div>
        </div>

        <aside class="board-card" aria-label="Live clan board preview">
          <div class="board-card-header">
            <span class="mono-label">Directory snapshot</span>
            <span class="mono board-meta">{{ clansStore.openCount }} accepting</span>
          </div>
          <ul class="board-list">
            <li v-for="clan in clansStore.clans.slice(0, 4)" :key="clan.id" class="board-row">
              <RouterLink :to="`/clans/${clan.slug}`" class="board-clan-link">
                <img
                  v-if="clan.badgeUrl"
                  :src="clan.badgeUrl"
                  :alt="`${clan.name} badge`"
                  class="board-clan-badge"
                />
                <div class="board-clan-info">
                  <span class="board-clan-name">{{ clan.name }}</span>
                  <span class="mono board-clan-tag">{{ clan.tag }}</span>
                </div>
              </RouterLink>
              <StatusPill
                :status="clan.status"
                :label="
                  clan.status === 'open' ? 'Open' : clan.status === 'contact' ? 'Contact' : 'Closed'
                "
              />
            </li>
          </ul>
          <div class="board-card-footer">
            <RouterLink to="/clans" class="board-view-all">
              <span>Open full directory</span>
              <ArrowRight :size="14" aria-hidden="true" />
            </RouterLink>
          </div>
        </aside>
      </div>
    </section>

    <!-- Stats Strip -->
    <section class="stats-strip" aria-label="System statistics">
      <div class="container stats-grid">
        <div class="stat-item">
          <span class="mono-label">Verified clans</span>
          <span class="mono stat-value">{{ clansStore.verifiedCount }}</span>
        </div>
        <div class="stat-item">
          <span class="mono-label">Categories</span>
          <span class="mono stat-value">{{ clansStore.categoryCount }}</span>
        </div>
        <div class="stat-item">
          <span class="mono-label">Family clans</span>
          <span class="mono stat-value">{{ clansStore.familyClanCount }}</span>
        </div>
        <div class="stat-item">
          <span class="mono-label">Last updated</span>
          <span class="mono stat-value">{{ clansStore.lastUpdated }}</span>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="mono-label">Getting started</span>
          <h2>How it works</h2>
        </div>
        <div class="steps-grid">
          <article v-for="item in HOW_IT_WORKS" :key="item.step" class="surface-card step-card">
            <span class="mono step-num">{{ item.step }}</span>
            <h3>{{ item.title }}</h3>
            <p class="card-copy">{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Clan categories -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="mono-label">Directory structure</span>
          <h2>Clan categories</h2>
        </div>
        <div class="categories-grid">
          <RouterLink
            v-for="cat in clansStore.categories"
            :key="cat.name"
            :to="{ path: '/clans', query: { category: cat.name } }"
            class="surface-card category-card"
          >
            <div class="category-top">
              <h3>{{ cat.name }}</h3>
              <span class="mono category-count">{{ clansStore.countByCategory[cat.name] }}</span>
            </div>
            <p class="card-copy">{{ cat.description }}</p>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Rules & FairPlay panel -->
    <section class="section">
      <div class="container">
        <div class="rules-panel">
          <div class="rules-panel-head">
            <ShieldCheck :size="24" class="rules-icon" aria-hidden="true" />
            <div>
              <span class="mono-label">Standards</span>
              <h2>Rules &amp; FairPlay</h2>
            </div>
          </div>
          <ul class="rules-list">
            <li>
              Verified clans must uphold FairPlay policy and avoid third-party cheating tools.
            </li>
            <li>Leadership transitions and feeder changes must be recorded with RCS moderators.</li>
            <li>All members and clans are expected to maintain respectful community conduct.</li>
          </ul>
          <RouterLink to="/wiki/rules" class="btn btn-secondary btn-md">
            <span>Read the full rules</span>
            <ArrowRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Wiki resources -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="mono-label">Reference</span>
          <h2>Wiki resources</h2>
        </div>
        <div class="wiki-grid">
          <RouterLink
            v-for="res in WIKI_RESOURCES"
            :key="res.to"
            :to="res.to"
            class="surface-card wiki-card"
          >
            <div class="wiki-card-top">
              <h3>{{ res.label }}</h3>
              <ArrowRight :size="16" class="wiki-arrow" aria-hidden="true" />
            </div>
            <p class="card-copy">{{ res.desc }}</p>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Discord CTA band -->
    <section class="section section-cta">
      <div class="container">
        <div class="discord-band">
          <div class="discord-band-copy">
            <span class="mono-label">Community hub</span>
            <h2>Ready to connect with the Reddit Clan System?</h2>
            <p class="card-copy">
              Meet verified clan leaders, ask recruitment questions, and stay current on league
              events.
            </p>
          </div>
          <a
            :href="DISCORD_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary btn-lg"
          >
            <span>Join Discord</span>
            <ExternalLink :size="16" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-section {
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, var(--bg-deep) 0%, var(--bg-page) 100%);
  border-bottom: 1px solid var(--border-subtle);
  padding-block: var(--space-16);
}

.hero-shield-watermark {
  position: absolute;
  right: -60px;
  top: 50%;
  transform: translateY(-50%) scale(8);
  opacity: 0.04;
  pointer-events: none;
}

.hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: var(--space-12);
  align-items: center;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.hero-title {
  font-size: clamp(2.5rem, 5.4vw, 4rem);
  line-height: 1.03;
  letter-spacing: -0.03em;
}

.hero-intro {
  max-width: 46ch;
  color: var(--text-muted);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.board-card {
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-panel);
  overflow: hidden;
}

.board-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
  border-bottom: 1px solid var(--border-subtle);
}

.board-meta {
  font-size: 0.75rem;
  color: var(--status-open);
}

.board-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.board-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
}

.board-clan-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  text-decoration: none;
  color: inherit;
}

.board-clan-link:hover .board-clan-name {
  color: var(--link);
}

.board-clan-badge {
  width: 28px;
  height: 28px;
  object-fit: contain;
  flex-shrink: 0;
}

.board-clan-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.board-clan-name {
  font-weight: 600;
  color: var(--text-strong);
  font-size: 0.9375rem;
}

.board-clan-tag {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.board-card-footer {
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
}

.board-view-all {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--link);
  text-decoration: none;
}

.board-view-all:hover {
  color: var(--text-strong);
}

/* Stats Strip */
.stats-strip {
  background: var(--surface-1);
  border-bottom: 1px solid var(--border-subtle);
  padding-block: var(--space-6);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-6);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-strong);
}

/* Sections */
.section {
  padding-block: var(--space-16);
}

.section-cta {
  padding-top: var(--space-8);
  padding-bottom: var(--space-20);
}

.section-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-8);
}

.surface-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
  text-decoration: none;
  color: inherit;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

a.surface-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.card-copy {
  font-size: 0.9375rem;
  color: var(--text-muted);
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-6);
}

.step-num {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-muted);
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-6);
}

.category-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.category-count {
  font-size: 0.875rem;
  color: var(--text-muted);
  padding: 2px 8px;
  border-radius: var(--radius-control);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
}

.rules-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-6);
  padding: var(--space-8);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-left: 2px solid var(--brand);
  border-radius: var(--radius-panel);
}

.rules-panel-head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.rules-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.rules-list {
  margin: 0;
  padding-left: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 68ch;
  color: var(--text-body);
}

.wiki-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
}

.wiki-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.wiki-arrow {
  color: var(--text-muted);
}

.discord-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  padding: var(--space-8);
  background: var(--surface-3);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-panel);
}

.discord-band-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

@media (max-width: 1024px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }

  .categories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .section {
    padding-block: var(--space-12);
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .steps-grid,
  .categories-grid,
  .wiki-grid {
    grid-template-columns: 1fr;
  }

  .discord-band {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
