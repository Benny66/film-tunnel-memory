<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  selected: [file: File]
}>()

const cameraInput = ref<HTMLInputElement>()
const galleryInput = ref<HTMLInputElement>()

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  if (file.size > MAX_SIZE) {
    alert('图片大小不能超过 10MB')
    input.value = ''
    return
  }

  emit('selected', file)
  input.value = ''
}
</script>

<template>
  <div class="photo-capture">
    <div class="capture-options">
      <button class="capture-btn" @click="cameraInput?.click()">
        <span class="capture-icon">📷</span>
        <span>拍照</span>
      </button>
      <button class="capture-btn" @click="galleryInput?.click()">
        <span class="capture-icon">🖼️</span>
        <span>相册</span>
      </button>
    </div>

    <input
      ref="cameraInput"
      type="file"
      accept="image/*"
      capture="environment"
      style="display: none"
      @change="onFileChange"
    />
    <input
      ref="galleryInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onFileChange"
    />
  </div>
</template>

<style scoped>
.capture-options {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.capture-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 32px;
  background: #1a1a1a;
  border: 2px dashed #333;
  border-radius: 12px;
  color: #888;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.capture-btn:hover {
  border-color: #c4a35a;
}

.capture-icon {
  font-size: 32px;
}
</style>
