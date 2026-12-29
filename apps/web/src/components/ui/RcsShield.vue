<script setup lang="ts">
import { useId } from "vue";

withDefaults(
  defineProps<{
    size?: 24 | 32 | 48;
  }>(),
  {
    size: 32,
  },
);

const clipId = `rcs-shield-clip-${useId()}`;
</script>

<template>
  <svg
    class="rcs-shield"
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    <path
      class="shield-outer"
      d="M24 3L6 9.5v13.8c0 10.6 7.5 18.7 18 21.7 10.5-3 18-11.1 18-21.7V9.5L24 3Z"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <clipPath :id="clipId">
      <path
        d="M24 6.5L9.5 11.8v11.5c0 8.8 6.1 15.6 14.5 18.1 8.4-2.5 14.5-9.3 14.5-18.1V11.8L24 6.5Z"
      />
    </clipPath>
    <g :clip-path="`url(#${clipId})`">
      <rect class="shield-light" x="8" y="6" width="32" height="36" />
      <rect class="shield-brand" x="8" y="6" width="8" height="9" />
      <rect class="shield-brand" x="24" y="6" width="8" height="9" />
      <rect class="shield-brand" x="16" y="15" width="8" height="9" />
      <rect class="shield-brand" x="32" y="15" width="8" height="9" />
      <rect class="shield-brand" x="8" y="24" width="8" height="9" />
      <rect class="shield-brand" x="24" y="24" width="8" height="9" />
      <rect class="shield-brand" x="16" y="33" width="8" height="9" />
      <rect class="shield-brand" x="32" y="33" width="8" height="9" />
    </g>
  </svg>
</template>

<style scoped>
.rcs-shield {
  display: block;
  flex-shrink: 0;
}

.shield-outer {
  fill: var(--bg-deep);
  stroke: var(--text-strong);
}

.shield-light {
  fill: var(--text-strong);
}

.shield-brand {
  fill: var(--brand);
}
</style>
