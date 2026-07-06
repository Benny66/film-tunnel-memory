<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'

const props = defineProps<{
  imageSrc: string
}>()

const emit = defineEmits<{
  cropped: [blob: Blob]
  cancel: []
}>()

const cropperRef = ref()

function confirm() {
  if (!cropperRef.value) return
  const { canvas } = cropperRef.value.getResult()
  if (!canvas) return

  // Limit output width to 1200px per spec
  const maxWidth = 1200
  let outputCanvas = canvas
  if (canvas.width > maxWidth) {
    const ratio = maxWidth / canvas.width
    outputCanvas = document.createElement('canvas')
    outputCanvas.width = maxWidth
    outputCanvas.height = Math.round(canvas.height * ratio)
    const ctx = outputCanvas.getContext('2d')!
    ctx.drawImage(canvas, 0, 0, outputCanvas.width, outputCanvas.height)
  }

  outputCanvas.toBlob(
    (blob: Blob | null) => {
      if (blob) emit('cropped', blob)
    },
    'image/jpeg',
    0.8
  )
}
</script>

<template>
  <div class="cropper-wrapper">
    <div class="cropper-header">
      <button class="cancel-btn" @click="emit('cancel')">取消</button>
      <span class="cropper-title">裁切票根</span>
      <button class="confirm-btn" @click="confirm">确认 ✓</button>
    </div>
    <div class="cropper-container">
      <Cropper
        ref="cropperRef"
        :src="imageSrc"
        :stencil-props="{
          aspectRatio: 3 / 4,
        }"
        :auto-zoom="true"
        :default-boundaries="'fill'"
        :resize-image="{
          adjustStencil: false,
        }"
      />
    </div>
    <p class="cropper-hint">双指缩放 · 拖动调整位置</p>
  </div>
</template>

<style scoped>
.cropper-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.cropper-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
}

.cancel-btn,
.confirm-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 10px 12px;
  min-height: 44px;
  display: flex;
  align-items: center;
}

.cancel-btn {
  color: #888;
}

.confirm-btn {
  color: #c4a35a;
}

.cropper-title {
  color: #e8e0d0;
  font-size: 16px;
}

.cropper-container {
  flex: 1;
  min-height: 0;
  border-radius: 8px;
  overflow: hidden;
}

.cropper-hint {
  text-align: center;
  color: #666;
  font-size: 13px;
  margin: 12px 0 0;
}
</style>
