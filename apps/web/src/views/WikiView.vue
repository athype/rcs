<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronDown } from "lucide-vue-next";

interface WikiEntry {
  slug: string;
  title: string;
  lastRevised: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
  callout?: { type: "rule" | "warning"; text: string };
}

const WIKI_PAGES: Array<WikiEntry> = [
  {
    slug: "rules",
    title: "Rules & FairPlay",
    lastRevised: "2026-12-29",
    summary: "Core expectations for every verified clan and member inside the Reddit Clan System.",
    sections: [
      {
        heading: "FairPlay policy",
        body: "All verified clans and family rosters must adhere to Supercell Terms of Service. Automation, modding, or account sharing compromises league standing.",
      },
      {
        heading: "Leadership standards",
        body: "Clan leaders maintain accurate directory records, respond to moderator checks, and report feeder clan updates promptly.",
      },
    ],
    callout: {
      type: "rule",
      text: "This is scaffold copy. Replace with the canonical Reddit Clan System wiki markdown when wiring data sync.",
    },
  },
  {
    slug: "prospective-clans",
    title: "Prospective clans",
    lastRevised: "2026-12-29",
    summary: "Eligibility checklist and verification workflow for clans applying to join the RCS.",
    sections: [
      {
        heading: "Minimum requirements",
        body: "Consistent war activity, active Reddit/Discord leadership, and an established roster history are reviewed during intake.",
      },
    ],
  },
  {
    slug: "promoted-leaders",
    title: "Promoted leaders",
    lastRevised: "2026-12-29",
    summary: "How leadership handoffs and verified leader promotions are recorded.",
    sections: [
      {
        heading: "Transition tracking",
        body: "Notify moderators before transferring clan leadership so wiki records and Discord permissions stay synchronized.",
      },
    ],
  },
  {
    slug: "unban",
    title: "Unban",
    lastRevised: "2026-12-29",
    summary: "Appeal procedure and moderator review criteria for community bans.",
    sections: [
      {
        heading: "Submitting an appeal",
        body: "Appeals are submitted through the official moderation channel with relevant context and account tags.",
      },
    ],
    callout: {
      type: "warning",
      text: "Severe FairPlay violations require documented cooling-off periods before reconsideration.",
    },
  },
  {
    slug: "other-associations",
    title: "Other associations",
    lastRevised: "2026-12-29",
    summary: "Partner leagues, event organizers, and affiliated Clash of Clans communities.",
    sections: [
      {
        heading: "Partner directory",
        body: "Placeholder listing for allied war leagues and inter-clan tournament series.",
      },
    ],
  },
];

const route = useRoute();
const mobileNavOpen = ref(false);

const currentSlug = computed(() => {
  const param = route.params.page;
  return typeof param === "string" && param.length > 0 ? param : "rules";
});

const currentIndex = computed(() => {
  const idx = WIKI_PAGES.findIndex((page) => page.slug === currentSlug.value);
  return idx >= 0 ? idx : 0;
});

const activePage = computed<WikiEntry>(() => WIKI_PAGES[currentIndex.value] ?? WIKI_PAGES[0]!);
const prevPage = computed(() =>
  currentIndex.value > 0 ? WIKI_PAGES[currentIndex.value - 1] : null,
);
const nextPage = computed(() =>
  currentIndex.value < WIKI_PAGES.length - 1 ? WIKI_PAGES[currentIndex.value + 1] : null,
);
</script>

<template>
  <div class="wiki-page">
    <div class="container wiki-grid">
      <!-- Mobile collapsible nav -->
      <div class="mobile-wiki-nav">
        <button
          type="button"
          class="mobile-wiki-toggle"
          :aria-expanded="mobileNavOpen"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          <span>On this page</span>
          <ChevronDown :size="16" :class="{ rotated: mobileNavOpen }" aria-hidden="true" />
        </button>
        <nav v-if="mobileNavOpen" class="mobile-wiki-links" aria-label="Wiki pages">
          <RouterLink
            v-for="page in WIKI_PAGES"
            :key="page.slug"
            :to="`/wiki/${page.slug}`"
            class="wiki-nav-link"
            :class="{ 'is-active': page.slug === activePage.slug }"
            @click="mobileNavOpen = false"
          >
            {{ page.title }}
          </RouterLink>
        </nav>
      </div>

      <!-- Desktop sticky nav -->
      <aside class="wiki-sidebar">
        <span class="mono-label">Wiki pages</span>
        <nav class="wiki-nav" aria-label="Wiki pages">
          <RouterLink
            v-for="page in WIKI_PAGES"
            :key="page.slug"
            :to="`/wiki/${page.slug}`"
            class="wiki-nav-link"
            :class="{ 'is-active': page.slug === activePage.slug }"
          >
            {{ page.title }}
          </RouterLink>
        </nav>
      </aside>

      <!-- Article body -->
      <article class="wiki-article">
        <header class="wiki-header">
          <span class="mono-label">Reddit Clan System Wiki</span>
          <h1>{{ activePage.title }}</h1>
          <p class="wiki-summary">{{ activePage.summary }}</p>
        </header>

        <div
          v-if="activePage.callout"
          class="wiki-callout"
          :class="`wiki-callout--${activePage.callout.type}`"
        >
          <AlertTriangle
            v-if="activePage.callout.type === 'warning'"
            :size="18"
            class="callout-icon"
            aria-hidden="true"
          />
          <p>{{ activePage.callout.text }}</p>
        </div>

        <section v-for="section in activePage.sections" :key="section.heading" class="wiki-section">
          <h2>{{ section.heading }}</h2>
          <p>{{ section.body }}</p>
        </section>

        <footer class="wiki-footer">
          <span class="mono-label">Last revised {{ activePage.lastRevised }}</span>
          <div class="wiki-pagination">
            <RouterLink
              v-if="prevPage"
              :to="`/wiki/${prevPage.slug}`"
              class="btn btn-secondary btn-sm"
            >
              <ArrowLeft :size="14" aria-hidden="true" />
              <span>{{ prevPage.title }}</span>
            </RouterLink>
            <span v-else></span>
            <RouterLink
              v-if="nextPage"
              :to="`/wiki/${nextPage.slug}`"
              class="btn btn-secondary btn-sm"
            >
              <span>{{ nextPage.title }}</span>
              <ArrowRight :size="14" aria-hidden="true" />
            </RouterLink>
          </div>
        </footer>
      </article>
    </div>
  </div>
</template>

<style scoped>
.wiki-page {
  padding-block: var(--space-12) var(--space-20);
}

.wiki-grid {
  display: grid;
  grid-template-columns: 220px minmax(0, 68ch);
  gap: var(--space-12);
  align-items: start;
}

.mobile-wiki-nav {
  display: none;
}

.wiki-sidebar {
  position: sticky;
  top: calc(var(--header-height) + var(--space-6));
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.wiki-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.wiki-nav-link {
  display: flex;
  align-items: center;
  min-height: 40px;
  padding: 0 var(--space-3);
  border-left: 2px solid transparent;
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
  color: var(--text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wiki-nav-link:hover {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.wiki-nav-link.is-active {
  background: var(--surface-1);
  border-left-color: var(--brand);
  color: var(--text-strong);
}

.wiki-article {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.wiki-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.wiki-summary {
  color: var(--text-muted);
  font-size: 1.0625rem;
}

.wiki-callout {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-subtle);
  border-left-width: 2px;
  border-radius: var(--radius-control);
}

.wiki-callout--rule {
  border-left-color: var(--brand);
}

.wiki-callout--warning {
  border-left-color: var(--status-contact);
  color: var(--status-contact);
}

.callout-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.wiki-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.wiki-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--border-subtle);
}

.wiki-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

@media (max-width: 1024px) {
  .wiki-grid {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  .wiki-sidebar {
    display: none;
  }

  .mobile-wiki-nav {
    display: flex;
    flex-direction: column;
    background: var(--surface-1);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-card);
  }

  .mobile-wiki-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    padding: 0 var(--space-4);
    background: transparent;
    border: none;
    color: var(--text-strong);
    font-family: var(--font-sans);
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
  }

  .rotated {
    transform: rotate(180deg);
  }

  .mobile-wiki-links {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--border-subtle);
    padding: var(--space-2);
  }
}
</style>
