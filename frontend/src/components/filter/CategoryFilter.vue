<script setup lang="ts">
import { ref } from 'vue'
import { TICKET_TYPES, type TicketTypeKey } from '@/composables/useTicketTypes'

const categories = [
  { key: 'all', icon: '🎞️', label: '全部' },
  ...Object.entries(TICKET_TYPES).map(([key, val]) => ({
    key,
    icon: val.icon,
    label: val.label,
  })),
]

const active = ref('all')

const emit = defineEmits<{
  filter: [type: string]
}>()

function select(key: string) {
  active.value = key
  emit('filter', key)
}
</script>

<template>
  <div class="category-filter">
    <button
      v-for="cat in categories"
      :key="cat.key"
      class="filter-btn"
      :class="{ active: active === cat.key }"
      @click="select(cat.key)"
    >
      <span class="filter-icon">{{ cat.icon }}</span>
      <span class="filter-label">{{ cat.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.category-filter {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  position: relative;
  z-index: 35;
}

.category-filter::-webkit-scrollbar {
  display: none;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  min-height: 44px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 20px;
  color: #888;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
  flex-shrink: 0;
}

.filter-btn.active {
  background: #c4a35a;
  border-color: #c4a35a;
  color: #0a0a0a;
}

.filter-icon {
  font-size: 14px;
}

.filter-label {
  font-size: 13px;
}
</style>
