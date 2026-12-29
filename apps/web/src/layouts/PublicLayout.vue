<script setup lang="ts">
import { RouterView } from "vue-router";
import SiteHeader from "@/components/layout/SiteHeader.vue";
import SiteFooter from "@/components/layout/SiteFooter.vue";
</script>

<template>
  <div class="public-layout">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <SiteHeader />
    <main id="main-content" class="public-main" tabindex="-1">
      <RouterView />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
}

.public-main {
  flex: 1 0 auto;
  outline: none;
}
</style>
