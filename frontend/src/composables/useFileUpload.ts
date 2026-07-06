import { ref } from 'vue'
import api from '@/api'

export function useFileUpload() {
  const uploading = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)

  async function uploadFile(blob: Blob, ext: string = 'jpg'): Promise<string> {
    uploading.value = true
    progress.value = 0
    error.value = null

    try {
      // 1. Get upload token from backend
      const { data: tokenData } = await api.get('/upload/token', { params: { ext } })
      const { token, domain, key } = tokenData

      // 2. Upload directly to Qiniu via PUT (simple upload)
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('PUT', `https://upload.qiniu.com/${key}`)
        xhr.setRequestHeader('Authorization', `UpToken ${token}`)
        xhr.setRequestHeader('Content-Type', `image/${ext}`)

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            progress.value = Math.round((e.loaded / e.total) * 100)
          }
        }

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve()
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`))
          }
        }

        xhr.onerror = () => reject(new Error('Network error during upload'))
        xhr.send(blob)
      })

      // 3. Construct full URL
      const url = `https://${domain}/${key}`
      progress.value = 100
      return url
    } catch (e: any) {
      error.value = e.message || '上传失败'
      throw e
    } finally {
      uploading.value = false
    }
  }

  return { uploading, progress, error, uploadFile }
}
