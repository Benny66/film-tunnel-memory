<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue'
import gsap from 'gsap'

const props = defineProps<{
  progressRef?: Ref<number>
}>()

const bgRef = ref<HTMLElement>()
let containerWidth = 0

onMounted(() => {
  containerWidth = window.innerWidth
})

defineExpose({
  update(progress: number) {
    if (!bgRef.value) return
    gsap.set(bgRef.value, { x: -progress * containerWidth * 0.3 })
  },
})
</script>

<template>
  <div ref="bgRef" class="parallax-bg" />
</template>

<style scoped>
.parallax-bg {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, #1a1a1a 0%, #0a0a0a 100%);
  /* GSAP handles layer promotion during animation */
}
</style>
