<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronDown, ExternalLink } from "lucide-vue-next";
import MarkdownContent from "@/components/wiki/MarkdownContent.vue";
import StatusPill from "@/components/ui/StatusPill.vue";
import { RCS_WIKI_BASE_URL } from "@/constants/links";
import { WIKI_PAGES } from "@/data/wikiPages";
import type { WikiPage } from "@/data/wikiPages";
import { renderWikiMarkdown } from "@/lib/wikiMarkdown";
import type { MarkdownHeading } from "@/lib/wikiMarkdown";
import { useWikiStore } from "@/stores/wiki";

const route = useRoute();
const wikiStore = useWikiStore();
const mobileNavOpen = ref(false);

onMounted(() => {
  void wikiStore.fetchPages();
});

const currentSlug = computed(() => {
  const param = route.params.page;
  return typeof param === "string" && param.length > 0 ? param : "rules";
});

const navPages = computed(() => {
  if (wikiStore.loaded && wikiStore.pages.length > 0) {
    return wikiStore.pages.map((page) => ({ slug: page.slug, title: page.title }));
  }
  return WIKI_PAGES.map((page) => ({ slug: page.slug, title: page.title }));
});

const currentIndex = computed(() => {
  const idx = navPages.value.findIndex((page) => page.slug === currentSlug.value);
  return idx >= 0 ? idx : 0;
});

const staticPageIndex = computed(() => {
  const idx = WIKI_PAGES.findIndex((page) => page.slug === currentSlug.value);
  return idx >= 0 ? idx : 0;
});
const activePage = computed<WikiPage>(() => WIKI_PAGES[staticPageIndex.value] ?? WIKI_PAGES[0]!);
const dbActivePage = computed(
  () => wikiStore.pages.find((page) => page.slug === currentSlug.value) ?? null,
);
const displayedTitle = computed(() => dbActivePage.value?.title ?? activePage.value.title);
const displayedEyebrow = computed(() => dbActivePage.value?.eyebrow ?? activePage.value.eyebrow);
const displayedLastRevised = computed(() =>
  dbActivePage.value ? dbActivePage.value.lastRevisedAt.slice(0, 10) : activePage.value.lastRevised,
);
const displayedRevisedBy = computed(
  () => dbActivePage.value?.revisedBy ?? activePage.value.revisedBy,
);
const displayedSourceUrl = computed(() =>
  dbActivePage.value
    ? `${RCS_WIKI_BASE_URL}/${dbActivePage.value.redditSlug}/`
    : activePage.value.sourceUrl,
);
const renderedMarkdown = computed(() => {
  const page = dbActivePage.value;
  if (!page) {
    return null;
  }
  const markdown = page.markdown.replace(/^\s*#\s+[^\n]+\n+/, "");
  return renderWikiMarkdown(markdown);
});
const displayedHeadings = computed<Array<MarkdownHeading>>(() => {
  if (renderedMarkdown.value) {
    return renderedMarkdown.value.headings;
  }
  return activePage.value.sections.map((section) => ({
    id: section.id,
    text: section.heading,
    level: section.level,
  }));
});
const prevPage = computed(() =>
  currentIndex.value > 0 ? (navPages.value[currentIndex.value - 1] ?? null) : null,
);
const nextPage = computed(() =>
  currentIndex.value < navPages.value.length - 1
    ? (navPages.value[currentIndex.value + 1] ?? null)
    : null,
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
        <div v-if="mobileNavOpen" class="mobile-wiki-panel">
          <div class="sidebar-group">
            <span class="mono-label">Wiki pages</span>
            <nav class="wiki-nav" aria-label="Wiki pages">
              <RouterLink
                v-for="page in navPages"
                :key="page.slug"
                :to="`/wiki/${page.slug}`"
                class="wiki-nav-link"
                :class="{ 'is-active': page.slug === currentSlug }"
                @click="mobileNavOpen = false"
              >
                {{ page.title }}
              </RouterLink>
            </nav>
          </div>
          <div v-if="displayedHeadings.length > 0" class="sidebar-group">
            <span class="mono-label">On this page</span>
            <nav class="wiki-nav" aria-label="Page sections">
              <a
                v-for="section in displayedHeadings"
                :key="section.id"
                :href="`#${section.id}`"
                class="wiki-nav-link wiki-anchor-link"
                :class="{ 'is-nested': section.level > 2 }"
                @click="mobileNavOpen = false"
              >
                {{ section.text }}
              </a>
            </nav>
          </div>
        </div>
      </div>

      <!-- Desktop sticky sidebar -->
      <aside class="wiki-sidebar">
        <div class="sidebar-group">
          <span class="mono-label">Wiki pages</span>
          <nav class="wiki-nav" aria-label="Wiki pages">
            <RouterLink
              v-for="page in navPages"
              :key="page.slug"
              :to="`/wiki/${page.slug}`"
              class="wiki-nav-link"
              :class="{ 'is-active': page.slug === currentSlug }"
            >
              {{ page.title }}
            </RouterLink>
          </nav>
        </div>

        <div v-if="displayedHeadings.length > 0" class="sidebar-group sidebar-toc">
          <span class="mono-label">On this page</span>
          <nav class="wiki-nav" aria-label="Page sections">
            <a
              v-for="section in displayedHeadings"
              :key="section.id"
              :href="`#${section.id}`"
              class="wiki-nav-link wiki-anchor-link"
              :class="{ 'is-nested': section.level > 2 }"
            >
              {{ section.text }}
            </a>
          </nav>
        </div>
      </aside>

      <!-- Article body -->
      <article class="wiki-article">
        <header class="wiki-header">
          <span class="mono-label">{{ displayedEyebrow }}</span>
          <h1>{{ displayedTitle }}</h1>
        </header>

        <MarkdownContent v-if="renderedMarkdown" :html="renderedMarkdown.html" />

        <template v-else>
          <div v-if="activePage.introBlocks.length > 0" class="wiki-blocks">
            <template v-for="(block, idx) in activePage.introBlocks" :key="`intro-${idx}`">
              <p v-if="block.type === 'paragraph'" class="wiki-paragraph">
                <template v-for="(seg, sIdx) in block.content" :key="sIdx">
                  <template v-if="typeof seg === 'string'">{{ seg }}</template>
                  <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                  <RouterLink v-else-if="seg.type === 'link'" :to="seg.to" class="wiki-inline-link">
                    {{ seg.text }}
                  </RouterLink>
                  <a
                    v-else
                    :href="seg.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="wiki-inline-link"
                  >
                    {{ seg.text }}
                  </a>
                </template>
              </p>

              <ul v-else-if="block.type === 'unordered-list'" class="wiki-list">
                <li v-for="(item, iIdx) in block.items" :key="iIdx">
                  <template v-for="(seg, sIdx) in item" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </li>
              </ul>

              <ol v-else-if="block.type === 'ordered-list'" class="wiki-list wiki-list--ordered">
                <li v-for="(item, iIdx) in block.items" :key="iIdx">
                  <template v-for="(seg, sIdx) in item" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </li>
              </ol>

              <div
                v-else-if="block.type === 'callout'"
                class="wiki-callout"
                :class="`wiki-callout--${block.variant}`"
              >
                <AlertTriangle
                  v-if="block.variant === 'warning'"
                  :size="18"
                  class="callout-icon"
                  aria-hidden="true"
                />
                <p>
                  <template v-for="(seg, sIdx) in block.content" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </p>
              </div>
            </template>
          </div>

          <section
            v-for="section in activePage.sections"
            :id="section.id"
            :key="section.id"
            class="wiki-section"
          >
            <h2 v-if="section.level === 2">{{ section.heading }}</h2>
            <h3 v-else-if="section.level === 3">{{ section.heading }}</h3>
            <h4 v-else>{{ section.heading }}</h4>

            <template v-for="(block, idx) in section.blocks" :key="`${section.id}-${idx}`">
              <p v-if="block.type === 'paragraph'" class="wiki-paragraph">
                <template v-for="(seg, sIdx) in block.content" :key="sIdx">
                  <template v-if="typeof seg === 'string'">{{ seg }}</template>
                  <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                  <RouterLink v-else-if="seg.type === 'link'" :to="seg.to" class="wiki-inline-link">
                    {{ seg.text }}
                  </RouterLink>
                  <a
                    v-else
                    :href="seg.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="wiki-inline-link"
                  >
                    {{ seg.text }}
                  </a>
                </template>
              </p>

              <ul v-else-if="block.type === 'unordered-list'" class="wiki-list">
                <li v-for="(item, iIdx) in block.items" :key="iIdx">
                  <template v-for="(seg, sIdx) in item" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </li>
              </ul>

              <ol v-else-if="block.type === 'ordered-list'" class="wiki-list wiki-list--ordered">
                <li v-for="(item, iIdx) in block.items" :key="iIdx">
                  <template v-for="(seg, sIdx) in item" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </li>
              </ol>

              <div
                v-else-if="block.type === 'callout'"
                class="wiki-callout"
                :class="`wiki-callout--${block.variant}`"
              >
                <AlertTriangle
                  v-if="block.variant === 'warning'"
                  :size="18"
                  class="callout-icon"
                  aria-hidden="true"
                />
                <p>
                  <template v-for="(seg, sIdx) in block.content" :key="sIdx">
                    <template v-if="typeof seg === 'string'">{{ seg }}</template>
                    <strong v-else-if="seg.type === 'strong'">{{ seg.text }}</strong>
                    <RouterLink
                      v-else-if="seg.type === 'link'"
                      :to="seg.to"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </RouterLink>
                    <a
                      v-else
                      :href="seg.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="wiki-inline-link"
                    >
                      {{ seg.text }}
                    </a>
                  </template>
                </p>
              </div>

              <ul v-else-if="block.type === 'status-legend'" class="status-legend">
                <li v-for="entry in block.items" :key="entry.status" class="status-legend-item">
                  <StatusPill :status="entry.status" :label="entry.label" />
                  <span>{{ entry.description }}</span>
                </li>
              </ul>

              <div v-else-if="block.type === 'directory-cta'" class="directory-cta-panel">
                <div class="directory-cta-copy">
                  <h3>{{ block.heading }}</h3>
                  <p>{{ block.description }}</p>
                </div>
                <RouterLink :to="block.to" class="btn btn-primary btn-md">
                  <span>{{ block.buttonLabel }}</span>
                  <ArrowRight :size="15" aria-hidden="true" />
                </RouterLink>
              </div>
            </template>
          </section>
        </template>

        <footer class="wiki-footer">
          <div class="wiki-revision-row">
            <span class="mono-label">
              Last revised {{ displayedLastRevised }} · by {{ displayedRevisedBy }}
            </span>
            <a
              :href="displayedSourceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="wiki-source-link"
            >
              <span>View on Reddit</span>
              <ExternalLink :size="13" aria-hidden="true" />
            </a>
          </div>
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
  gap: var(--space-6);
}

.sidebar-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sidebar-toc {
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-subtle);
}

.wiki-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wiki-nav-link {
  display: flex;
  align-items: center;
  min-height: 36px;
  padding: var(--space-1) var(--space-3);
  border-left: 2px solid transparent;
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
  color: var(--text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.35;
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

.wiki-anchor-link {
  font-size: 0.8125rem;
  font-weight: 400;
}

.wiki-anchor-link.is-nested {
  padding-left: var(--space-6);
}

.wiki-article {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.wiki-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
}

.wiki-blocks,
.wiki-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.wiki-section h2 {
  padding-top: var(--space-2);
}

.wiki-section h3 {
  padding-top: var(--space-2);
  color: var(--text-strong);
}

.wiki-section h4 {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-strong);
}

.wiki-paragraph {
  color: var(--text-body);
}

.wiki-inline-link {
  color: var(--link);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
  transition: color var(--duration-fast) var(--ease-out);
}

.wiki-inline-link:hover,
.wiki-inline-link:focus-visible {
  color: var(--brand-hover);
}

.wiki-list {
  margin: 0;
  padding-left: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 68ch;
  color: var(--text-body);
}

.wiki-list--ordered {
  gap: var(--space-3);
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

.status-legend {
  list-style: none;
  margin: var(--space-2) 0 0;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.status-legend-item {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
  font-size: 0.9375rem;
  color: var(--text-body);
}

.directory-cta-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  margin-top: var(--space-2);
  padding: var(--space-6);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
}

.directory-cta-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.directory-cta-copy p {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.wiki-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--border-subtle);
}

.wiki-revision-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.wiki-source-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wiki-source-link:hover,
.wiki-source-link:focus-visible {
  color: var(--brand-hover);
}

.wiki-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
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

  .mobile-wiki-panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    border-top: 1px solid var(--border-subtle);
    padding: var(--space-4);
  }
}

@media (max-width: 640px) {
  .directory-cta-panel {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
