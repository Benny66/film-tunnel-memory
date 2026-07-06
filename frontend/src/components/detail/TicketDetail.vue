<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import gsap from 'gsap'
import type { Ticket } from '@/stores/tickets'
import { TICKET_TYPES, type TicketTypeKey } from '@/composables/useTicketTypes'
import AudioPlayer from '@/components/shared/AudioPlayer.vue'

const props = defineProps<{
  ticket: Ticket
  originRect?: DOMRect
}>()

const emit = defineEmits<{
  close: []
}>()

const overlayRef = ref<HTMLElement>()
const photoRef = ref<HTMLElement>()
const infoRef = ref<HTMLElement>()
const containerRef = ref<HTMLElement>()

const typeInfo = TICKET_TYPES[props.ticket.type as TicketTypeKey]
const formattedDate = props.ticket.date.replace(/-/g, '.')

let touchStartY = 0
let touchCurrentY = 0
let isDragging = false

onMounted(async () => {
  await nextTick()
  openAnimation()
  // Non-passive touchmove so we can call preventDefault to block background scroll
  if (containerRef.value) {
    containerRef.value.addEventListener('touchmove', onTouchMove as EventListener, { passive: false })
  }
})

function openAnimation() {
  if (!overlayRef.value || !photoRef.value || !infoRef.value) return

  // FLIP: Position photo at card's bounding rect, then animate to center
  if (props.originRect && photoRef.value) {
    const photoEl = photoRef.value.querySelector('img') || photoRef.value
    const targetRect = photoEl.getBoundingClientRect()
    const dx = props.originRect.left - targetRect.left
    const dy = props.originRect.top - targetRect.top
    const scaleX = props.originRect.width / targetRect.width
    const scaleY = props.originRect.height / targetRect.height

    gsap.set(overlayRef.value, { opacity: 0 })
    gsap.set(photoRef.value, {
      x: dx, y: dy, scaleX, scaleY, opacity: 0.8,
    })
    gsap.set(infoRef.value.children, { opacity: 0, y: 20 })
  } else {
    gsap.set(overlayRef.value, { opacity: 0 })
    gsap.set(photoRef.value, { opacity: 0, scale: 0.8, y: 40 })
    gsap.set(infoRef.value.children, { opacity: 0, y: 20 })
  }

  const tl = gsap.timeline()

  // Phase 1: 0-200ms — overlay + photo from card position to center
  tl.to(overlayRef.value, { opacity: 1, duration: 0.2 }, 0)
  tl.to(photoRef.value, {
    x: 0, y: 0, scaleX: 1, scaleY: 1, scale: 1, opacity: 1,
    duration: 0.35, ease: 'power2.out',
  }, 0)

  // Phase 2: 200-400ms — info text stagger in
  tl.to(infoRef.value.children, {
    opacity: 1, y: 0,
    duration: 0.25, stagger: 0.05, ease: 'power2.out',
  }, 0.2)
}

function closeAnimation() {
  if (!overlayRef.value || !photoRef.value || !infoRef.value) return

  const tl = gsap.timeline({ onComplete: () => emit('close') })

  // Phase 1: 0-150ms — info fades out
  tl.to(infoRef.value.children, {
    opacity: 0, y: 10,
    duration: 0.15, stagger: 0.03,
  }, 0)

  // Phase 2: 150-450ms — photo scales back (300ms)
  tl.to(photoRef.value, {
    opacity: 0, scale: 0.9,
    duration: 0.3, ease: 'power2.in',
  }, 0.15)

  // Phase 3: 250-450ms — overlay fades (200ms)
  tl.to(overlayRef.value, { opacity: 0, duration: 0.2 }, 0.25)
}

function onTouchStart(e: TouchEvent) {
  touchStartY = e.touches[0].clientY
  // Only allow swipe-to-dismiss when scrolled to top
  isDragging = containerRef.value ? containerRef.value.scrollTop <= 0 : true
}

function onTouchMove(e: TouchEvent) {
  if (!isDragging || !containerRef.value) return
  touchCurrentY = e.touches[0].clientY
  const dy = touchCurrentY - touchStartY
  // Only intercept downward swipe
  if (dy > 0) {
    e.preventDefault()
    gsap.set(containerRef.value, { y: dy })
  }
}

function onTouchEnd() {
  if (!containerRef.value || !isDragging) return
  isDragging = false
  const dy = touchCurrentY - touchStartY
  if (dy > 100) {
    closeAnimation()
  } else {
    gsap.to(containerRef.value, { y: 0, duration: 0.3, ease: 'power2.out' })
  }
}

function onTouchCancel() {
  isDragging = false
  if (containerRef.value) {
    gsap.to(containerRef.value, { y: 0, duration: 0.3, ease: 'power2.out' })
  }
}
</script>

<template>
  <div ref="overlayRef" class="detail-overlay" @click.self="closeAnimation">
    <div
      ref="containerRef"
      class="detail-container"
      @touchstart.passive="onTouchStart"
      @touchend="onTouchEnd"
      @touchcancel="onTouchCancel"
    >
      <button class="close-btn" @click="closeAnimation">← 返回</button>

      <div ref="photoRef" class="detail-photo">
        <img :src="ticket.image_url" :alt="ticket.name" />
      </div>

      <div ref="infoRef" class="detail-info">
        <div class="info-row">
          <span class="type-badge">{{ typeInfo?.icon }} {{ typeInfo?.label }}</span>
        </div>
        <h2 class="detail-name">{{ ticket.name }}</h2>
        <p class="detail-date">📅 {{ formattedDate }}</p>
        <p v-if="ticket.story" class="detail-story">{{ ticket.story }}</p>
        <div v-if="ticket.audio_url" class="detail-audio">
          <AudioPlayer :src="ticket.audio_url" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(0, 0, 0, 0.85);
  -webkit-backdrop-filter: blur(8px) brightness(0.4);
  backdrop-filter: blur(8px) brightness(0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.detail-container {
  width: 100%;
  max-width: 400px;
  padding: 24px;
  padding-top: calc(24px + env(safe-area-inset-top));
  padding-bottom: calc(24px + env(safe-area-inset-bottom));
  /* GSAP handles layer promotion during animation */
}

.close-btn {
  background: none;
  border: none;
  color: #c4a35a;
  font-size: 16px;
  cursor: pointer;
  margin-bottom: 16px;
  padding: 10px 0;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
}

.detail-photo {
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

.detail-photo img {
  width: 100%;
  display: block;
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(196, 163, 90, 0.15);
  border: 1px solid rgba(196, 163, 90, 0.3);
  border-radius: 12px;
  color: #c4a35a;
  font-size: 13px;
}

.detail-name {
  font-size: 24px;
  color: #e8e0d0;
  margin: 0;
}

.detail-date {
  font-size: 15px;
  color: #888;
  margin: 0;
}

.detail-story {
  font-size: 15px;
  color: #bbb;
  line-height: 1.6;
  margin: 0;
}

.detail-audio {
  margin-top: 8px;
}
</style>
