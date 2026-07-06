<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api'

const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    const { data } = await api.post('/login', {
      username: username.value,
      password: password.value,
    })
    auth.setToken(data.token)
    router.push({ name: 'Home' })
  } catch (e: any) {
    error.value = e.response?.data?.detail || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="login-title">🎞️ 胶片时光隧道</h1>
      <p class="login-subtitle">记录我们的每一刻</p>
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-field">
          <input
            v-model="username"
            type="text"
            placeholder="用户名"
            autocomplete="username"
          />
        </div>
        <div class="form-field">
          <input
            v-model="password"
            type="password"
            placeholder="密码"
            autocomplete="current-password"
          />
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
        <button type="submit" :disabled="loading" class="login-btn">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0a0a0a;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 360px;
  text-align: center;
}

.login-title {
  font-size: 28px;
  color: #e8e0d0;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #888;
  margin-bottom: 40px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-field input {
  width: 100%;
  padding: 14px 16px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #e8e0d0;
  font-size: 16px;
  outline: none;
  box-sizing: border-box;
}

.form-field input:focus {
  border-color: #c4a35a;
}

.error-msg {
  color: #e74c3c;
  font-size: 14px;
  margin: 0;
}

.login-btn {
  padding: 14px;
  background: #c4a35a;
  color: #0a0a0a;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
