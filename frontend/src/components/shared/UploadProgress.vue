<script setup lang="ts">
defineProps<{
  imageProgress: number
  audioProgress?: number
  hasAudio: boolean
}>()
</script>

<template>
  <div class="upload-progress">
    <div class="progress-item">
      <span class="progress-label">📸 图片上传</span>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: imageProgress + '%' }" />
      </div>
      <span class="progress-pct">{{ imageProgress }}%</span>
    </div>
    <div v-if="hasAudio" class="progress-item">
      <span class="progress-label">🔊 音频上传</span>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: (audioProgress || 0) + '%' }" />
      </div>
      <span class="progress-pct">{{ audioProgress || 0 }}%</span>
    </div>
  </div>
</template>

<style scoped>
.upload-progress {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
}

.progress-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-label {
  font-size: 13px;
  color: #888;
  white-space: nowrap;
  min-width: 80px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #333;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #c4a35a;
  border-radius: 3px;
  transition: width 0.2s;
}

.progress-pct {
  font-size: 13px;
  color: #c4a35a;
  min-width: 36px;
  text-align: right;
}
</style>
