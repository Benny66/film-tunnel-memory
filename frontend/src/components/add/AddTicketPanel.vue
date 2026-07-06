<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import gsap from 'gsap'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const panelRef = ref<HTMLElement>()

watch(() => props.visible, (v) => {
  if (v) {
    nextTick(() => open())
  }
})

function open() {
  if (!panelRef.value) return
  gsap.fromTo(panelRef.value,
    { y: '100%' },
    { y: '0%', duration: 0.4, ease: 'power2.out' }
  )
}

function close() {
  if (!panelRef.value) return
  gsap.to(panelRef.value, {
    y: '100%',
    duration: 0.3,
    ease: 'power2.in',
    onComplete: () => emit('close'),
  })
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="panel-backdrop" @click.self="close">
      <div ref="panelRef" class="add-panel">
        <div class="panel-header">
          <button class="back-btn" @click="close">← 返回</button>
          <h2 class="panel-title">添加票根</h2>
          <div style="width: 48px" />
        </div>
        <div class="panel-body">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.panel-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(0, 0, 0, 0.5);
}

.add-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 90vh;
  height: 90dvh;
  background: #111;
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
  /* GSAP handles layer promotion during animation */
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #222;
  flex-shrink: 0;
}

.back-btn {
  background: none;
  border: none;
  color: #c4a35a;
  font-size: 16px;
  cursor: pointer;
  width: 48px;
}

.panel-title {
  color: #e8e0d0;
  font-size: 18px;
  margin: 0;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 20px 16px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));
}
</style>
