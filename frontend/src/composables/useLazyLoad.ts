import { onMounted, onUnmounted, type Ref } from 'vue'

export function useLazyLoad(
  containerRef: Ref<HTMLElement | undefined>,
  itemSelector: string,
  range: number = 3,
) {
  let observer: IntersectionObserver | null = null
  const visibleIndices = new Set<number>()

  function updateVisibility(currentIndex: number) {
    if (!containerRef.value) return
    const items = containerRef.value.querySelectorAll(itemSelector)
    items.forEach((item, i) => {
      const img = item.querySelector('img[data-src]') as HTMLImageElement | null
      if (!img) return
      const inRange = Math.abs(i - currentIndex) <= range
      if (inRange && img.dataset.src) {
        img.src = img.dataset.src
        img.removeAttribute('data-src')
      }
    })
  }

  return { updateVisibility }
}
