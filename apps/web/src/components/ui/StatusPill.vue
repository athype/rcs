<script setup lang="ts">
import { computed } from "vue";
import { Check, MessageSquare, Minus } from "lucide-vue-next";
import type { RecruitmentStatus } from "@/stores/clans";

const props = defineProps<{
  status: RecruitmentStatus;
  label?: string;
}>();

const STATUS_META: Record<RecruitmentStatus, { label: string; icon: typeof Check }> = {
  open: { label: "Accepting applications", icon: Check },
  contact: { label: "Contact the clan", icon: MessageSquare },
  closed: { label: "Not accepting", icon: Minus },
};

const resolvedLabel = computed(() => props.label ?? STATUS_META[props.status].label);
const resolvedIcon = computed(() => STATUS_META[props.status].icon);
</script>

<template>
  <span class="status-pill" :class="`status-pill--${status}`">
    <component :is="resolvedIcon" class="status-icon" :size="14" aria-hidden="true" />
    <span class="status-label">{{ resolvedLabel }}</span>
  </span>
</template>

<style scoped>
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

.status-icon {
  flex-shrink: 0;
}

.status-pill--open {
  color: var(--status-open);
}

.status-pill--contact {
  color: var(--status-contact);
}

.status-pill--closed {
  color: var(--status-closed);
}
</style>
