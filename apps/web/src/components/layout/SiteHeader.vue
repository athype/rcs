<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { ExternalLink } from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import { RCS_DISCORD_URL } from "@/constants/links";

interface NavItem {
  label: string;
  to: string;
}

const NAV_ITEMS: Array<NavItem> = [
  { label: "Home", to: "/" },
  { label: "Clans", to: "/clans" },
  { label: "Wiki", to: "/wiki" },
  { label: "Rules", to: "/wiki/rules" },
];

const DISCORD_URL = RCS_DISCORD_URL;
const MOBILE_BREAKPOINT_QUERY = "(min-width: 901px)";

const route = useRoute();
const headerRef = ref<HTMLElement | null>(null);
const hamburgerRef = ref<HTMLButtonElement | null>(null);
const mobileNavRef = ref<HTMLElement | null>(null);

const showSticky = ref(false);
const mobileMenuOpen = ref(false);

let observer: IntersectionObserver | null = null;
let scrollHandler: (() => void) | null = null;
let mediaQueryList: MediaQueryList | null = null;
let mediaQueryListener: ((event: MediaQueryListEvent) => void) | null = null;
let previousBodyOverflow = "";

function isNavItemActive(to: string): boolean {
  if (to === "/") {
    return route.path === "/";
  }
  if (to === "/wiki") {
    return (
      route.path === "/wiki" || (route.path.startsWith("/wiki/") && route.path !== "/wiki/rules")
    );
  }
  return route.path === to || route.path.startsWith(`${to}/`);
}

function lockBodyScroll() {
  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
}

function unlockBodyScroll() {
  document.body.style.overflow = previousBodyOverflow;
}

async function openMobileMenu() {
  if (mobileMenuOpen.value) {
    return;
  }
  mobileMenuOpen.value = true;
  lockBodyScroll();
  await nextTick();
  const firstInteractive = mobileNavRef.value?.querySelector<HTMLElement>("a, button");
  firstInteractive?.focus();
}

function closeMobileMenu(restoreFocus = false) {
  if (!mobileMenuOpen.value) {
    return;
  }
  mobileMenuOpen.value = false;
  unlockBodyScroll();
  if (restoreFocus) {
    hamburgerRef.value?.focus();
  }
}

function toggleMobileMenu() {
  if (mobileMenuOpen.value) {
    closeMobileMenu(true);
  } else {
    void openMobileMenu();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && mobileMenuOpen.value) {
    closeMobileMenu(true);
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMobileMenu(false);
  },
);

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);

  if (typeof window.matchMedia === "function") {
    mediaQueryList = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    mediaQueryListener = (event: MediaQueryListEvent) => {
      if (event.matches && mobileMenuOpen.value) {
        closeMobileMenu(false);
      }
    };
    mediaQueryList.addEventListener("change", mediaQueryListener);
  }

  const headerEl = headerRef.value;
  if (headerEl && typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        showSticky.value = !entry.isIntersecting;
      },
      { threshold: 0 },
    );
    observer.observe(headerEl);
  } else if (headerEl) {
    scrollHandler = () => {
      const rect = headerEl.getBoundingClientRect();
      showSticky.value = rect.bottom <= 0;
    };
    window.addEventListener("scroll", scrollHandler, { passive: true });
    scrollHandler();
  }
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  if (mediaQueryList && mediaQueryListener) {
    mediaQueryList.removeEventListener("change", mediaQueryListener);
  }
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (scrollHandler) {
    window.removeEventListener("scroll", scrollHandler);
    scrollHandler = null;
  }
  if (mobileMenuOpen.value) {
    unlockBodyScroll();
  }
});
</script>

<template>
  <header ref="headerRef" class="site-header">
    <div class="site-header-grid">
      <div class="site-header-left">
        <RouterLink to="/" class="brand-link">
          <RcsShield :size="48" class="brand-shield-desktop" />
          <RcsShield :size="24" class="brand-shield-mobile" />
          <span class="brand-wordmark">RCS CLANS</span>
        </RouterLink>
      </div>

      <div class="site-header-right">
        <nav class="desktop-nav" aria-label="Primary">
          <RouterLink
            v-for="item in NAV_ITEMS"
            :key="item.to"
            :to="item.to"
            class="nav-link"
            :class="{ 'is-active': isNavItemActive(item.to) }"
          >
            <span class="nav-text-stack">
              <span class="nav-text nav-text-top">{{ item.label }}</span>
              <span class="nav-text nav-text-bottom" aria-hidden="true">{{ item.label }}</span>
            </span>
          </RouterLink>
          <a
            :href="DISCORD_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary btn-md discord-cta"
          >
            <span>Join Discord</span>
            <ExternalLink :size="14" aria-hidden="true" />
          </a>
        </nav>

        <div class="header-desc">
          <span class="mono-label">Reddit Clan System</span>
          <p>Official league ledger and verified clan directory for the Reddit Clan System.</p>
        </div>

        <button
          ref="hamburgerRef"
          type="button"
          class="hamburger"
          :class="{ open: mobileMenuOpen }"
          aria-label="Toggle navigation menu"
          :aria-expanded="mobileMenuOpen"
          aria-controls="mobile-nav-drawer"
          @click="toggleMobileMenu"
        >
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>
      </div>
    </div>
  </header>

  <!-- Scroll-triggered sticky desktop header -->
  <Transition name="sticky-fade">
    <div v-if="showSticky" class="sticky-header" aria-label="Sticky navigation">
      <div class="sticky-header-inner">
        <RouterLink to="/" class="sticky-brand-link">
          <RcsShield :size="24" />
          <span class="sticky-wordmark">RCS CLANS</span>
        </RouterLink>
        <nav class="sticky-nav" aria-label="Sticky primary">
          <RouterLink
            v-for="item in NAV_ITEMS"
            :key="item.to"
            :to="item.to"
            class="nav-link nav-link--compact"
            :class="{ 'is-active': isNavItemActive(item.to) }"
          >
            <span class="nav-text-stack">
              <span class="nav-text nav-text-top">{{ item.label }}</span>
              <span class="nav-text nav-text-bottom" aria-hidden="true">{{ item.label }}</span>
            </span>
          </RouterLink>
          <a
            :href="DISCORD_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary btn-sm discord-cta"
          >
            <span>Join Discord</span>
            <ExternalLink :size="13" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </div>
  </Transition>

  <!-- Mobile full-screen navigation drawer -->
  <Transition name="mobile-menu-slide">
    <div
      v-if="mobileMenuOpen"
      id="mobile-nav-drawer"
      class="mobile-menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      @click.self="closeMobileMenu(true)"
    >
      <div class="mobile-menu-content">
        <div class="mobile-menu-eyebrow">
          <span class="mono-label">Reddit Clan System</span>
        </div>
        <nav ref="mobileNavRef" class="mobile-nav" aria-label="Mobile primary">
          <RouterLink
            v-for="(item, idx) in NAV_ITEMS"
            :key="item.to"
            :to="item.to"
            class="mobile-nav-link"
            :class="{ 'is-active': isNavItemActive(item.to) }"
            :style="{ '--stagger-delay': `${idx * 60}ms` }"
            @click="closeMobileMenu(false)"
          >
            <span class="mobile-nav-index mono">{{ String(idx + 1).padStart(2, "0") }}</span>
            <span class="mobile-nav-text">{{ item.label }}</span>
            <span class="mobile-underline" aria-hidden="true"></span>
          </RouterLink>

          <a
            :href="DISCORD_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary btn-lg mobile-discord-cta"
            :style="{ '--stagger-delay': `${NAV_ITEMS.length * 60}ms` }"
            @click="closeMobileMenu(false)"
          >
            <span>Join Discord</span>
            <ExternalLink :size="16" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* Desktop split hero header */
.site-header {
  width: 100%;
  background: var(--bg-deep);
  border-bottom: 1px solid var(--border-default);
  position: relative;
}

.site-header-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  width: 100%;
  max-width: var(--container-admin);
  margin: 0 auto;
  min-height: 220px;
}

.site-header-left {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8) var(--space-6);
  background: var(--bg-deep);
  border-right: 1px solid var(--border-default);
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  text-decoration: none;
  color: var(--text-strong);
}

.brand-shield-mobile {
  display: none;
}

.brand-wordmark {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3.4vw, 2.75rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--text-strong);
  user-select: none;
}

.site-header-right {
  display: grid;
  grid-template-rows: auto 1fr;
  background: var(--surface-1);
}

.desktop-nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  padding: var(--space-4) var(--space-8);
  border-bottom: 1px solid var(--border-subtle);
  min-height: var(--header-height);
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 var(--space-1);
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out);
}

.nav-link::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 6px;
  height: 2px;
  background: var(--brand);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--duration-fast) var(--ease-out);
}

.nav-link:hover,
.nav-link:focus-visible {
  color: var(--text-strong);
}

.nav-link.is-active {
  color: var(--text-strong);
}

.nav-link.is-active::after {
  transform: scaleX(1);
}

.nav-link--compact {
  min-height: 40px;
  font-size: 0.875rem;
}

.nav-link--compact::after {
  bottom: 4px;
}

/* Rolling vertical text stack (ported from zendynasty-webapp) */
.nav-text-stack {
  position: relative;
  display: inline-grid;
  overflow: hidden;
  line-height: 1.4;
}

.nav-text {
  grid-area: 1 / 1;
  white-space: nowrap;
  transition:
    transform var(--duration-medium) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.nav-text-top {
  opacity: 1;
  transform: translateY(0);
}

.nav-text-bottom {
  opacity: 0;
  transform: translateY(100%);
  pointer-events: none;
  color: var(--text-strong);
}

.nav-link:hover .nav-text-top,
.nav-link:focus-visible .nav-text-top {
  opacity: 0;
  transform: translateY(-100%);
}

.nav-link:hover .nav-text-bottom,
.nav-link:focus-visible .nav-text-bottom {
  opacity: 1;
  transform: translateY(0);
}

.discord-cta {
  margin-left: var(--space-2);
}

.header-desc {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-6) var(--space-8);
}

.header-desc p {
  font-size: 1rem;
  color: var(--text-body);
  max-width: 46ch;
}

.hamburger {
  display: none;
}

/* Sticky desktop header */
.sticky-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: var(--header-height);
  z-index: 1200;
  background: var(--surface-1);
  border-bottom: 1px solid var(--border-default);
  box-shadow: var(--shadow-elevated);
}

.sticky-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--container-public);
  height: 100%;
  margin: 0 auto;
  padding-inline: var(--space-6);
}

.sticky-brand-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  text-decoration: none;
  color: var(--text-strong);
}

.sticky-wordmark {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  white-space: nowrap;
}

.sticky-nav {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.sticky-fade-enter-active,
.sticky-fade-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-out),
    transform var(--duration-medium) var(--ease-out);
}

.sticky-fade-enter-from,
.sticky-fade-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}

/* Mobile drawer transitions */
.mobile-menu-slide-enter-active,
.mobile-menu-slide-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-out),
    transform var(--duration-medium) var(--ease-out);
}

.mobile-menu-slide-enter-from,
.mobile-menu-slide-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* Tablet breakpoint */
@media (max-width: 1120px) {
  .site-header-grid {
    grid-template-columns: minmax(0, 1fr);
    min-height: auto;
  }

  .site-header-left {
    justify-content: flex-start;
    padding: var(--space-6);
    border-right: none;
    border-bottom: 1px solid var(--border-subtle);
  }

  .desktop-nav {
    justify-content: flex-start;
    padding: var(--space-3) var(--space-6);
  }

  .header-desc {
    padding: var(--space-4) var(--space-6);
  }
}

/* Mobile breakpoint */
@media (max-width: 900px) {
  .site-header {
    position: sticky;
    top: 0;
    z-index: 1301;
    height: var(--header-height);
    background: var(--surface-1);
    border-bottom: 1px solid var(--border-default);
  }

  .site-header-grid {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    padding-inline: var(--space-4);
  }

  .site-header-left {
    padding: 0;
    background: transparent;
    border: none;
  }

  .brand-link {
    gap: var(--space-2);
    min-height: 44px;
  }

  .brand-shield-desktop {
    display: none;
  }

  .brand-shield-mobile {
    display: block;
  }

  .brand-wordmark {
    font-size: 1.0625rem;
    letter-spacing: -0.01em;
  }

  .site-header-right {
    display: flex;
    align-items: center;
    background: transparent;
  }

  .desktop-nav,
  .header-desc,
  .sticky-header {
    display: none;
  }

  .hamburger {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-control);
    cursor: pointer;
    z-index: 1302;
    transition: background-color var(--duration-fast) var(--ease-out);
  }

  .hamburger:hover {
    background: var(--surface-hover);
  }

  .hamburger span {
    position: absolute;
    left: 10px;
    width: 24px;
    height: 2px;
    background: var(--text-strong);
    border-radius: 1px;
    transition:
      transform var(--duration-medium) var(--ease-out),
      opacity var(--duration-fast) var(--ease-out);
  }

  .hamburger span:nth-child(1) {
    top: 14px;
  }

  .hamburger span:nth-child(2) {
    top: 21px;
  }

  .hamburger span:nth-child(3) {
    top: 28px;
  }

  .hamburger.open span:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }

  .hamburger.open span:nth-child(2) {
    opacity: 0;
  }

  .hamburger.open span:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }

  .mobile-menu-overlay {
    position: fixed;
    inset: 0;
    z-index: 1300;
    background: var(--overlay-backdrop);
    display: flex;
    flex-direction: column;
  }

  .mobile-menu-content {
    width: 100%;
    min-height: 100%;
    padding: calc(var(--header-height) + var(--space-8)) var(--space-6) var(--space-8);
    background: var(--bg-deep);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    overflow-y: auto;
  }

  .mobile-nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .mobile-nav-link {
    position: relative;
    display: flex;
    align-items: baseline;
    gap: var(--space-4);
    min-height: 56px;
    padding: var(--space-3) 0;
    color: var(--text-muted);
    text-decoration: none;
    border-bottom: 1px solid var(--border-subtle);
    transition:
      color var(--duration-fast) var(--ease-out),
      opacity var(--duration-medium) var(--ease-out),
      transform var(--duration-medium) var(--ease-out);
    transition-delay: var(--stagger-delay, 0ms);
  }

  .mobile-nav-link.is-active,
  .mobile-nav-link:hover,
  .mobile-nav-link:focus-visible {
    color: var(--text-strong);
  }

  .mobile-nav-index {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .mobile-nav-text {
    font-family: var(--font-display);
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }

  .mobile-underline {
    position: absolute;
    left: 0;
    bottom: -1px;
    width: 0;
    height: 2px;
    background: var(--brand);
    transition: width var(--duration-medium) var(--ease-out);
  }

  .mobile-nav-link.is-active .mobile-underline,
  .mobile-nav-link:hover .mobile-underline,
  .mobile-nav-link:focus-visible .mobile-underline {
    width: 100%;
  }

  .mobile-discord-cta {
    margin-top: var(--space-6);
    width: 100%;
  }

  .mobile-menu-slide-enter-from .mobile-nav-link,
  .mobile-menu-slide-leave-to .mobile-nav-link {
    opacity: 0;
    transform: translateX(-16px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-text-bottom {
    display: none;
  }

  .nav-link:hover .nav-text-top,
  .nav-link:focus-visible .nav-text-top {
    opacity: 1;
    transform: none;
  }
}
</style>
