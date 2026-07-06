<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Ticket } from '@/stores/tickets'
import { TICKET_TYPES, type TicketTypeKey } from '@/composables/useTicketTypes'

const props = defineProps<{
  ticket: Ticket
  shouldLoad?: boolean
}>()

const emit = defineEmits<{
  click: [ticket: Ticket, rect: DOMRect]
}>()

const typeInfo = TICKET_TYPES[props.ticket.type as TicketTypeKey]
const formattedDate = props.ticket.date.replace(/-/g, '.')
const imageSrc = ref(props.shouldLoad !== false ? props.ticket.image_url : '')

watch(() => props.shouldLoad, (v) => {
  if (v && !imageSrc.value) {
    imageSrc.value = props.ticket.image_url
  }
}, { immediate: true })

function handleClick(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  emit('click', props.ticket, rect)
}
</script>

<template>
  <div class="film-card" @click="handleClick">
    <div class="photo-wrapper">
      <img
        v-if="imageSrc"
        :src="imageSrc"
        :alt="ticket.name"
        class="ticket-photo"
      />
      <div v-else class="photo-placeholder" />
      <div class="vignette" />
    </div>
    <div class="ticket-info">
      <span class="type-icon">{{ typeInfo?.icon }}</span>
      <span class="ticket-name">{{ ticket.name }}</span>
      <span class="ticket-date">{{ formattedDate }}</span>
    </div>
    <div class="torn-edge" />
  </div>
</template>

<style scoped>
.film-card {
  flex: 0 0 auto;
  width: 75vw;
  max-width: 320px;
  background: #f5f0e8;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.4),
    inset 0 0 40px rgba(0, 0, 0, 0.1);
  position: relative;
}

@media (max-width: 380px) {
  .film-card {
    width: 65vw;
  }
}

.photo-wrapper {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
}

.ticket-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.photo-placeholder {
  width: 100%;
  height: 100%;
  background: #1a1a1a;
}

.vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at center,
    transparent 50%,
    rgba(0, 0, 0, 0.3) 100%
  );
  pointer-events: none;
}

.ticket-info {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.type-icon {
  font-size: 14px;
}

.ticket-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ticket-date {
  font-size: 13px;
  color: #666;
}

.torn-edge {
  height: 12px;
  background: #f5f0e8;
  position: relative;
}

.torn-edge::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 12px;
  background:
    radial-gradient(circle at 10px 0, transparent 8px, #f5f0e8 8px) 0 0 / 20px 12px repeat-x;
}
</style>
