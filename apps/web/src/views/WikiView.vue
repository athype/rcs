<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronDown, ExternalLink } from "lucide-vue-next";
import StatusPill from "@/components/ui/StatusPill.vue";
import { RCS_WIKI_BASE_URL } from "@/constants/links";
import { WIKI_PAGES } from "@/data/wikiPages";
import type { WikiPage } from "@/data/wikiPages";
import { useWikiStore } from "@/stores/wiki";
import { renderWikiMarkdown } from "@/utils/wikiMarkdown";

interface SidebarPageItem {
  slug: string;
  title: string;
  eyebrow: string;
  sourceUrl: string;
}

const route = useRoute();
const wikiStore = useWikiStore();
const mobileNavOpen = ref(false);

onMounted(() => {
  void wikiStore.fetchPages();
});

const allPages = computed<Array<SidebarPageItem>>(() => {
  if (wikiStore.loaded && wikiStore.pages.length > 0) {
    return wikiStore.pages.map((page) => {
      const staticMatch = WIKI_PAGES.find((item) => item.slug === page.slug);
      return {
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow || staticMatch?.eyebrow || "r/RedditClanSystem Wiki",
        sourceUrl: staticMatch?.sourceUrl ?? `${RCS_WIKI_BASE_URL}/${page.redditSlug}/`,
      };
    });
  }
  return WIKI_PAGES.map((page) => ({
    slug: page.slug,
    title: page.title,
    eyebrow: page.eyebrow,
    sourceUrl: page.sourceUrl,
  }));
});

const currentSlug = computed(() => {
  const param = route.params.page;
  return typeof param === "string" && param.length > 0 ? param : "rules";
});

const currentIndex = computed(() => {
  const idx = allPages.value.findIndex((page) => page.slug === currentSlug.value);
  return idx >= 0 ? idx : 0;
});

const activeMeta = computed<SidebarPageItem>(
  () =>
    allPages.value[currentIndex.value] ?? {
      slug: WIKI_PAGES[0]!.slug,
      title: WIKI_PAGES[0]!.title,
      eyebrow: WIKI_PAGES[0]!.eyebrow,
      sourceUrl: WIKI_PAGES[0]!.sourceUrl,
    },
);

const dbActivePage = computed(
  () => wikiStore.pages.find((page) => page.slug === activeMeta.value.slug) ?? null,
);

const staticActivePage = computed<WikiPage | null>(
  () => WIKI_PAGES.find((page) => page.slug === activeMeta.value.slug) ?? null,
);

const renderedLiveMarkdown = computed(() =>
  dbActivePage.value ? renderWikiMarkdown(dbActivePage.value.markdown) : null,
);

const tocSections = computed(() => {
  if (renderedLiveMarkdown.value && renderedLiveMarkdown.value.headings.length > 0) {
    return renderedLiveMarkdown.value.headings;
  }
  return (staticActivePage.value?.sections ?? []).map((sec) => ({
    id: sec.id,
    heading: sec.heading,
    level: sec.level,
  }));
});

const prevPage = computed(() =>
  currentIndex.value > 0 ? allPages.value[currentIndex.value - 1] : null,
);
const nextPage = computed(() =>
  currentIndex.value < allPages.value.length - 1 ? allPages.value[currentIndex.value + 1] : null,
);

const displayedLastRevised = computed(() =>
  dbActivePage.value
    ? dbActivePage.value.lastRevisedAt.slice(0, 10)
    : (staticActivePage.value?.lastRevised ?? ""),
);
const displayedRevisedBy = computed(
  () => dbActivePage.value?.revisedBy ?? staticActivePage.value?.revisedBy ?? "",
);

const STATUS_LEGEND = [
  {
    status: "open" as const,
    label: "Accepting",
    description: "Currently accepting new member applications",
  },
  {
    status: "contact" as const,
    label: "Contact",
    description: "Contact the clan with inquiries regarding new member applications",
  },
  {
    status: "closed" as const,
    label: "Not accepting",
    description: "Not actively accepting new member applications, contact directly with inquiries",
  },
];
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
                v-for="page in allPages"
                :key="page.slug"
                :to="`/wiki/${page.slug}`"
                class="wiki-nav-link"
                :class="{ 'is-active': page.slug === activeMeta.slug }"
                @click="mobileNavOpen = false"
              >
                {{ page.title }}
              </RouterLink>
            </nav>
          </div>
          <div v-if="tocSections.length > 0" class="sidebar-group">
            <span class="mono-label">On this page</span>
            <nav class="wiki-nav" aria-label="Page sections">
              <a
                v-for="section in tocSections"
                :key="section.id"
                :href="`#${section.id}`"
                class="wiki-nav-link wiki-anchor-link"
                :class="{ 'is-nested': section.level > 2 }"
                @click="mobileNavOpen = false"
              >
                {{ section.heading }}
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
              v-for="page in allPages"
              :key="page.slug"
              :to="`/wiki/${page.slug}`"
              class="wiki-nav-link"
              :class="{ 'is-active': page.slug === activeMeta.slug }"
            >
              {{ page.title }}
            </RouterLink>
          </nav>
        </div>

        <div v-if="tocSections.length > 0" class="sidebar-group sidebar-toc">
          <span class="mono-label">On this page</span>
          <nav class="wiki-nav" aria-label="Page sections">
            <a
              v-for="section in tocSections"
              :key="section.id"
              :href="`#${section.id}`"
              class="wiki-nav-link wiki-anchor-link"
              :class="{ 'is-nested': section.level > 2 }"
            >
              {{ section.heading }}
            </a>
          </nav>
        </div>
      </aside>

      <!-- Article body -->
      <article class="wiki-article">
        <header class="wiki-header">
          <span class="mono-label">{{ activeMeta.eyebrow }}</span>
          <h1>{{ activeMeta.title }}</h1>
        </header>

        <!-- Live Markdown from PostgreSQL (/api/wiki) -->
        <template v-if="renderedLiveMarkdown">
          <!-- eslint-disable-next-line vue/no-v-html -- sanitized via DOMPurify in renderWikiMarkdown -->
          <div class="wiki-md" v-html="renderedLiveMarkdown.beforeTablesHtml"></div>

          <template v-if="renderedLiveMarkdown.afterTablesHtml !== null">
            <ul class="status-legend">
              <li v-for="entry in STATUS_LEGEND" :key="entry.status" class="status-legend-item">
                <StatusPill :status="entry.status" :label="entry.label" />
                <span>{{ entry.description }}</span>
              </li>
            </ul>

            <div class="directory-cta-panel">
              <div class="directory-cta-copy">
                <h3>Verified Clan Directory</h3>
                <p>
                  Browse Competitive War, Social, Clan Focused, War Farm, and Official Family Clans
                  in the interactive directory.
                </p>
              </div>
              <RouterLink to="/clans" class="btn btn-primary btn-md">
                <span>Open clan directory</span>
                <ArrowRight :size="15" aria-hidden="true" />
              </RouterLink>
            </div>

            <!-- eslint-disable-next-line vue/no-v-html -- sanitized via DOMPurify in renderWikiMarkdown -->
            <div class="wiki-md" v-html="renderedLiveMarkdown.afterTablesHtml"></div>
          </template>
        </template>

        <!-- Bundled structured fallback when API is offline -->
        <template v-else-if="staticActivePage">
          <div v-if="staticActivePage.introBlocks.length > 0" class="wiki-blocks">
            <template v-for="(block, idx) in staticActivePage.introBlocks" :key="`intro-${idx}`">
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
            v-for="section in staticActivePage.sections"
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
              :href="activeMeta.sourceUrl"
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

.wiki-section h2,
.wiki-section h3 {
  padding-top: var(--space-2);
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

/* Live rendered markdown styles */
.wiki-md {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  color: var(--text-body);
}

.wiki-md :deep(h1),
.wiki-md :deep(h2),
.wiki-md :deep(h3),
.wiki-md :deep(h4) {
  font-family: var(--font-display);
  color: var(--text-strong);
  margin: var(--space-4) 0 0;
}

.wiki-md :deep(h2) {
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  line-height: 1.15;
}

.wiki-md :deep(h3) {
  font-size: 1.25rem;
  line-height: 1.3;
}

.wiki-md :deep(p),
.wiki-md :deep(ul),
.wiki-md :deep(ol) {
  margin: 0;
  max-width: 68ch;
}

.wiki-md :deep(ul),
.wiki-md :deep(ol) {
  padding-left: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.wiki-md :deep(a) {
  color: var(--link);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
}

.wiki-md :deep(a:hover),
.wiki-md :deep(a:focus-visible) {
  color: var(--brand-hover);
}

.wiki-md :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.875em;
  padding: 2px 6px;
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
}

.wiki-md :deep(blockquote) {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  background: var(--surface-1);
  border-left: 2px solid var(--brand);
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
  color: var(--text-muted);
}

.wiki-md :deep(table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: var(--surface-1);
  border: 1px solid var(--border-default);
}

.wiki-md :deep(th),
.wiki-md :deep(td) {
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
}

.wiki-md :deep(th) {
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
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
  margin: 0;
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
