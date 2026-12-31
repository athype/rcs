<script setup lang="ts">
import { RouterView } from "vue-router";
import { useSeo } from "@/seo/useSeo";

useSeo();
</script>

<template>
  <RouterView />
</template>
