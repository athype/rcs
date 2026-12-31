<script setup lang="ts">
import { RouterLink } from "vue-router";
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
</script>

<template>
  <div class="not-found-page">
    <div class="container not-found-inner">
      <span class="mono-label">Error 404</span>
      <h1>Page not found</h1>
      <p class="not-found-copy">
        The page you requested does not exist, or it may have moved. Check the verified clan
        directory or head back to the home page.
      </p>
      <div class="not-found-actions">
        <RouterLink to="/" class="btn btn-primary btn-lg">
          <ArrowLeft :size="16" aria-hidden="true" />
          <span>Back to home</span>
        </RouterLink>
        <RouterLink to="/clans" class="btn btn-secondary btn-lg">
          <span>Browse verified clans</span>
          <ArrowRight :size="16" aria-hidden="true" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found-page {
  display: flex;
  align-items: center;
  min-height: 60vh;
  padding-block: var(--space-16);
}

.not-found-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.not-found-copy {
  max-width: 52ch;
  color: var(--text-muted);
}

.not-found-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-2);
}
</style>
