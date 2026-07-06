import { ref, onUnmounted, type Ref } from 'vue'
import type { EmblaCarouselType } from 'embla-carousel'

export function useFilmScroll(
  emblaApi: Ref<EmblaCarouselType | undefined>,
  onScrollProgress?: (progress: number) => void,
) {
  const currentSlide = ref(0)
  const scrollProgress = ref(0)

  function onScroll() {
    if (!emblaApi.value) return
    scrollProgress.value = emblaApi.value.scrollProgress()
    onScrollProgress?.(scrollProgress.value)
  }

  function onSelect() {
    if (!emblaApi.value) return
    currentSlide.value = emblaApi.value.selectedScrollSnap()
  }

  function setup() {
    if (!emblaApi.value) return
    emblaApi.value.on('scroll', onScroll)
    emblaApi.value.on('select', onSelect)
    onSelect()
  }

  function scrollToCategory(type: string, tickets: { type: string }[]) {
    if (!emblaApi.value) return
    if (type === 'all') {
      emblaApi.value.scrollTo(0)
      return
    }
    const idx = tickets.findIndex((t) => t.type === type)
    if (idx !== -1) {
      emblaApi.value.scrollTo(idx)
    }
  }

  function cleanup() {
    if (!emblaApi.value) return
    emblaApi.value.off('scroll', onScroll)
    emblaApi.value.off('select', onSelect)
  }

  onUnmounted(cleanup)

  return { currentSlide, scrollProgress, setup, scrollToCategory, cleanup }
}
