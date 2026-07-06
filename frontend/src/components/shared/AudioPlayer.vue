<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  src: string
}>()

const audio = ref<HTMLAudioElement>()
const playing = ref(false)
const currentTime = ref(0)
const duration = ref(0)

function togglePlay() {
  if (!audio.value) return
  if (playing.value) {
    audio.value.pause()
  } else {
    audio.value.play()
  }
}

function onTimeUpdate() {
  if (!audio.value) return
  currentTime.value = audio.value.currentTime
}

function onLoadedMetadata() {
  if (!audio.value) return
  duration.value = audio.value.duration
}

function onEnded() {
  playing.value = false
  currentTime.value = 0
}

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

function seek(e: MouseEvent) {
  const bar = e.currentTarget as HTMLElement
  const rect = bar.getBoundingClientRect()
  const pct = (e.clientX - rect.left) / rect.width
  if (audio.value) {
    audio.value.currentTime = pct * duration.value
  }
}

onUnmounted(() => {
  if (audio.value) {
    audio.value.pause()
  }
})
</script>

<template>
  <div class="audio-player">
    <audio
      ref="audio"
      :src="src"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      @play="playing = true"
      @pause="playing = false"
      @ended="onEnded"
    />
    <button class="play-btn" @click="togglePlay">
      {{ playing ? '⏸' : '▶' }}
    </button>
    <div class="progress-bar" @click="seek">
      <div class="progress-fill" :style="{ width: duration ? (currentTime / duration * 100) + '%' : '0%' }" />
    </div>
    <span class="time">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
  </div>
</template>

<style scoped>
.audio-player {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.play-btn {
  background: #c4a35a;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: #333;
  border-radius: 2px;
  cursor: pointer;
  position: relative;
  /* 44px touch target per iOS HIG */
  padding: 20px 0;
  margin: -20px 0;
  background-clip: content-box;
}

.progress-fill {
  height: 100%;
  background: #c4a35a;
  border-radius: 2px;
  transition: width 0.1s;
}

.time {
  font-size: 12px;
  color: #888;
  white-space: nowrap;
}
</style>
