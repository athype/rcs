<script setup lang="ts">
import { useRouter } from "vue-router";

const props = withDefaults(
  defineProps<{
    html: string;
    disableNavigation?: boolean;
  }>(),
  {
    disableNavigation: false,
  },
);

const router = useRouter();

function isElementTarget(target: EventTarget | null): target is Element {
  return target !== null && "closest" in target;
}

function handleClick(event: MouseEvent) {
  if (props.disableNavigation) {
    if (isElementTarget(event.target) && event.target.closest("a")) {
      event.preventDefault();
    }
    return;
  }
  if (event.defaultPrevented || event.button !== 0) {
    return;
  }
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  if (!isElementTarget(event.target)) {
    return;
  }
  const anchor = event.target.closest("a");
  if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
    return;
  }
  const href = anchor.getAttribute("href");
  if (!href || !href.startsWith("/") || href.startsWith("//")) {
    return;
  }
  if (anchor.origin !== window.location.origin) {
    return;
  }
  event.preventDefault();
  void router.push(href);
}
</script>

<template>
  <div class="wiki-markdown" @click="handleClick" v-html="html"></div>
</template>

<style scoped>
.wiki-markdown {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  color: var(--text-body);
}

.wiki-markdown :deep(h2) {
  padding-top: var(--space-2);
}

.wiki-markdown :deep(h3) {
  padding-top: var(--space-2);
  color: var(--text-strong);
}

.wiki-markdown :deep(h4) {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-strong);
}

.wiki-markdown :deep(p) {
  color: var(--text-body);
}

.wiki-markdown :deep(ul),
.wiki-markdown :deep(ol) {
  margin: 0;
  padding-left: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 68ch;
  color: var(--text-body);
}

.wiki-markdown :deep(li > p) {
  margin: 0;
}

.wiki-markdown :deep(a) {
  color: var(--link);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
}

.wiki-markdown :deep(a:hover),
.wiki-markdown :deep(a:focus-visible) {
  color: var(--brand-hover);
}

.wiki-markdown :deep(strong) {
  color: var(--text-strong);
}

.wiki-markdown :deep(code) {
  padding: 2px 6px;
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-control);
  font-family: var(--font-mono);
  font-size: 0.875em;
  color: var(--text-strong);
}

.wiki-markdown :deep(pre) {
  margin: 0;
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-card);
  overflow-x: auto;
}

.wiki-markdown :deep(pre code) {
  padding: 0;
  background: transparent;
  border: none;
}

.wiki-markdown :deep(blockquote) {
  margin: 0;
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-subtle);
  border-left: 2px solid var(--brand);
  border-radius: var(--radius-control);
}

.wiki-markdown :deep(blockquote p) {
  margin: 0;
}

.wiki-markdown :deep(table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.wiki-markdown :deep(th),
.wiki-markdown :deep(td) {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
}

.wiki-markdown :deep(th) {
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.wiki-markdown :deep(hr) {
  width: 100%;
  border: none;
  border-top: 1px solid var(--border-subtle);
}

.wiki-markdown :deep(.wiki-directory-cta) {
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

.wiki-markdown :deep(.wiki-directory-cta-copy) {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.wiki-markdown :deep(.wiki-directory-cta-copy h3) {
  font-size: 1.125rem;
}

.wiki-markdown :deep(.wiki-directory-cta-copy p) {
  font-size: 0.875rem;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .wiki-markdown :deep(.wiki-directory-cta) {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
