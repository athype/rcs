<script setup lang="ts">
import { RouterLink } from "vue-router";
import { ExternalLink } from "lucide-vue-next";
import RcsShield from "@/components/ui/RcsShield.vue";
import { useClansStore } from "@/stores/clans";
import { RCS_DISCORD_URL } from "@/constants/links";

const clansStore = useClansStore();
const DISCORD_URL = RCS_DISCORD_URL;
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <div class="footer-brand-row">
          <RcsShield :size="24" />
          <span class="footer-wordmark">RCS CLANS</span>
        </div>
        <p class="footer-note">Community-run site for the Reddit Clan System.</p>
      </div>

      <nav class="footer-links" aria-label="Footer">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/clans">Clans</RouterLink>
        <RouterLink to="/wiki">Wiki</RouterLink>
        <RouterLink to="/wiki/rules">Rules</RouterLink>
        <RouterLink to="/admin/login">Admin</RouterLink>
        <a :href="DISCORD_URL" target="_blank" rel="noopener noreferrer" class="footer-external">
          <span>Discord</span>
          <ExternalLink :size="13" aria-hidden="true" />
        </a>
      </nav>

      <div class="footer-meta">
        <span class="mono-label">Last data refresh</span>
        <span class="mono footer-date">{{ clansStore.lastUpdated }}</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--bg-deep);
  border-top: 1px solid var(--border-subtle);
  padding-block: var(--space-12);
}

.footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 2fr) auto;
  gap: var(--space-8);
  align-items: start;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.footer-brand-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.footer-wordmark {
  font-family: var(--font-display);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  color: var(--text-strong);
}

.footer-note {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-6);
  align-items: center;
}

.footer-links a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  font-size: 0.875rem;
  color: var(--text-muted);
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out);
}

.footer-links a:hover,
.footer-links a:focus-visible {
  color: var(--text-strong);
}

.footer-meta {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  text-align: right;
}

.footer-date {
  font-size: 0.875rem;
  color: var(--text-strong);
}

@media (max-width: 900px) {
  .footer-inner {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  .footer-meta {
    text-align: left;
  }
}
</style>
