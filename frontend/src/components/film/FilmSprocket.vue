<script setup lang="ts">
import { ref, onMounted } from 'vue'
import gsap from 'gsap'

const topRef = ref<HTMLElement>()
const bottomRef = ref<HTMLElement>()
let containerWidth = 0

onMounted(() => {
  containerWidth = window.innerWidth
})

defineExpose({
  update(progress: number) {
    const x = -progress * containerWidth * 0.8
    if (topRef.value) gsap.set(topRef.value, { x })
    if (bottomRef.value) gsap.set(bottomRef.value, { x })
  },
})
</script>

<template>
  <div class="sprocket-container">
    <div ref="topRef" class="sprocket-strip sprocket-top" />
    <div ref="bottomRef" class="sprocket-strip sprocket-bottom" />
  </div>
</template>

<style scoped>
.sprocket-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 20;
}

.sprocket-strip {
  position: absolute;
  left: 0;
  width: 300vw;
  height: 28px;
  /* GSAP handles layer promotion during animation */
}

.sprocket-top {
  top: 0;
  background:
    repeating-linear-gradient(
      to right,
      transparent 0,
      transparent 8px,
      #1a1a1a 8px,
      #1a1a1a 28px,
      transparent 28px,
      transparent 48px
    );
  border-bottom: 2px solid #2a2a2a;
}

.sprocket-bottom {
  bottom: 0;
  background:
    repeating-linear-gradient(
      to right,
      transparent 0,
      transparent 8px,
      #1a1a1a 8px,
      #1a1a1a 28px,
      transparent 28px,
      transparent 48px
    );
  border-top: 2px solid #2a2a2a;
}
</style>
