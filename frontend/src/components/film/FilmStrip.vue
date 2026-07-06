<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import emblaCarouselVue from 'embla-carousel-vue'
import type { Ticket } from '@/stores/tickets'
import { useFilmScroll } from '@/composables/useFilmScroll'
import FilmCard from './FilmCard.vue'
import FilmParallax from './FilmParallax.vue'
import FilmSprocket from './FilmSprocket.vue'

const props = defineProps<{
  tickets: Ticket[]
}>()

const emit = defineEmits<{
  selectTicket: [ticket: Ticket, rect: DOMRect]
}>()

const [emblaRef, emblaApi] = emblaCarouselVue({
  axis: 'x',
  align: 'center',
  dragFree: true,
  loop: false,
  containScroll: 'trimSnaps',
  skipSnaps: false,
})

const parallaxRef = ref<InstanceType<typeof FilmParallax>>()
const sprocketRef = ref<InstanceType<typeof FilmSprocket>>()

const { currentSlide, setup, scrollToCategory } = useFilmScroll(
  emblaApi,
  (progress) => {
    parallaxRef.value?.update(progress)
    sprocketRef.value?.update(progress)
  },
)

const LAZY_RANGE = 3

function shouldLoad(index: number): boolean {
  return Math.abs(index - currentSlide.value) <= LAZY_RANGE
}

onMounted(() => {
  setup()
})

watch(() => props.tickets.length, () => {
  setTimeout(() => emblaApi.value?.reInit(), 50)
})

function handleCardClick(ticket: Ticket, rect: DOMRect) {
  emit('selectTicket', ticket, rect)
}

defineExpose({ scrollToCategory })
</script>

<template>
  <div class="film-strip-viewport">
    <FilmParallax ref="parallaxRef" />
    <FilmSprocket ref="sprocketRef" />
    <div ref="emblaRef" class="embla">
      <div class="embla__container">
        <div
          v-for="(ticket, index) in tickets"
          :key="ticket.id"
          class="embla__slide"
        >
          <FilmCard :ticket="ticket" :should-load="shouldLoad(index)" @click="handleCardClick" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.film-strip-viewport {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.embla {
  position: relative;
  z-index: 30;
  overflow: hidden;
  height: 100%;
}

.embla__container {
  display: flex;
  height: 100%;
  align-items: center;
  gap: 24px;
  padding: 40px 20vw;
}

@media (max-width: 380px) {
  .embla__container {
    padding: 40px 10vw;
  }
}

.embla__slide {
  flex: 0 0 auto;
}
</style>
