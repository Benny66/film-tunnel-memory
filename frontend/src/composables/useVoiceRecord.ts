import { ref, onUnmounted } from 'vue'

export function useVoiceRecord() {
  const isRecording = ref(false)
  const elapsed = ref(0)
  const audioBlob = ref<Blob | null>(null)
  const audioUrl = ref<string | null>(null)
  const duration = ref(0)

  let mediaRecorder: MediaRecorder | null = null
  let chunks: Blob[] = []
  let timer: ReturnType<typeof setInterval> | null = null
  let startTime = 0
  const MAX_DURATION = 60

  function isSupported(): boolean {
    return typeof MediaRecorder !== 'undefined'
  }

  function getMimeType(): string {
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      return 'audio/webm;codecs=opus'
    }
    if (MediaRecorder.isTypeSupported('audio/mp4')) {
      return 'audio/mp4'
    }
    if (MediaRecorder.isTypeSupported('audio/aac')) {
      return 'audio/aac'
    }
    // Safari fallback — prefer mp4 over webm
    return 'audio/mp4'
  }

  async function startRecording() {
    if (!isSupported()) {
      throw new Error('当前浏览器不支持录音功能，请使用最新版 Chrome 或 Safari')
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      const mimeType = getMimeType()
      mediaRecorder = new MediaRecorder(stream, { mimeType })
      chunks = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType })
        audioBlob.value = blob
        if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
        audioUrl.value = URL.createObjectURL(blob)
        duration.value = elapsed.value

        stream.getTracks().forEach((t) => t.stop())
      }

      mediaRecorder.start(100)
      isRecording.value = true
      elapsed.value = 0
      startTime = Date.now()

      timer = setInterval(() => {
        elapsed.value = Math.floor((Date.now() - startTime) / 1000)
        if (elapsed.value >= MAX_DURATION) {
          stopRecording()
        }
      }, 200)
    } catch (err) {
      console.error('Failed to start recording:', err)
      throw err
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop()
    }
    isRecording.value = false
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function clearRecording() {
    if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
    audioBlob.value = null
    audioUrl.value = null
    duration.value = 0
    elapsed.value = 0
  }

  onUnmounted(() => {
    stopRecording()
    clearRecording()
  })

  return {
    isRecording, elapsed, audioBlob, audioUrl, duration,
    isSupported, startRecording, stopRecording, clearRecording,
  }
}
