<script setup lang="ts">
import { useVoiceRecord } from '@/composables/useVoiceRecord'
import AudioPlayer from '@/components/shared/AudioPlayer.vue'

const { isRecording, elapsed, audioUrl, audioBlob, duration, startRecording, stopRecording, clearRecording } = useVoiceRecord()

const emit = defineEmits<{
  recorded: [blob: Blob]
}>()

let isTouchActive = false

function formatElapsed(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}

function handlePointerDown(e: PointerEvent) {
  if (e.pointerType === 'mouse' && isTouchActive) return
  if (e.pointerType === 'touch') isTouchActive = true
  startRecording()
}

function handlePointerUp(e: PointerEvent) {
  if (e.pointerType === 'mouse' && isTouchActive) return
  stopRecording()
}

function handlePointerCancel() {
  isTouchActive = false
  if (isRecording.value) stopRecording()
}

function confirmRecording() {
  if (audioBlob.value) {
    emit('recorded', audioBlob.value)
  }
}
</script>

<template>
  <div class="voice-recorder">
    <div v-if="!audioUrl" class="record-area">
      <button
        class="record-btn"
        :class="{ recording: isRecording }"
        @pointerdown="handlePointerDown"
        @pointerup="handlePointerUp"
        @pointercancel="handlePointerCancel"
        @pointerleave="handlePointerUp"
      >
        <span class="record-icon">{{ isRecording ? '●' : '🎤' }}</span>
      </button>
      <p v-if="isRecording" class="record-status">
        录音中... {{ formatElapsed(elapsed) }} / 1:00
      </p>
      <p v-else class="record-hint">按住录音</p>
    </div>

    <div v-else class="preview-area">
      <AudioPlayer :src="audioUrl" />
      <div class="preview-actions">
        <button class="re-record-btn" @click="clearRecording">重录</button>
        <button class="confirm-btn" @click="confirmRecording">确认</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.voice-recorder {
  padding: 8px 0;
}

.record-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.record-btn {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #1a1a1a;
  border: 3px solid #c4a35a;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  touch-action: none;
}

.record-btn.recording {
  background: #e74c3c;
  border-color: #e74c3c;
  animation: pulse 1s infinite;
}

.record-icon {
  font-size: 24px;
}

.record-status {
  color: #e74c3c;
  font-size: 14px;
}

.record-hint {
  color: #666;
  font-size: 13px;
}

.preview-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.re-record-btn,
.confirm-btn {
  padding: 12px 20px;
  min-height: 44px;
  border-radius: 20px;
  border: none;
  font-size: 14px;
  cursor: pointer;
}

.re-record-btn {
  background: #333;
  color: #888;
}

.confirm-btn {
  background: #c4a35a;
  color: #0a0a0a;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
</style>
