<script setup lang="ts">
import { ref } from 'vue'
import { TICKET_TYPES, type TicketTypeKey } from '@/composables/useTicketTypes'

export interface TicketFormData {
  name: string
  type: TicketTypeKey
  date: string
  story: string
}

const props = defineProps<{
  initialData?: Partial<TicketFormData>
}>()

const emit = defineEmits<{
  submit: [data: TicketFormData]
}>()

const name = ref(props.initialData?.name || '')
const type = ref<TicketTypeKey | ''>((props.initialData?.type as TicketTypeKey) || '')
const date = ref(props.initialData?.date || new Date().toISOString().split('T')[0])
const story = ref(props.initialData?.story || '')
const errors = ref<Record<string, string>>({})

const typeOptions = Object.entries(TICKET_TYPES).map(([key, val]) => ({
  key: key as TicketTypeKey,
  icon: val.icon,
  label: val.label,
}))

function validate() {
  errors.value = {}
  if (!name.value.trim()) errors.value.name = '请输入票根名称'
  if (!type.value) errors.value.type = '请选择类型'
  if (!date.value) errors.value.date = '请选择日期'
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', {
    name: name.value.trim(),
    type: type.value as TicketTypeKey,
    date: date.value,
    story: story.value.trim(),
  })
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="ticket-form">
    <div class="form-group">
      <label class="form-label">📝 票根名称 <span class="required">*</span></label>
      <input
        v-model="name"
        type="text"
        class="form-input"
        :class="{ error: errors.name }"
        placeholder="如：霸王别姬"
      />
      <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
    </div>

    <div class="form-group">
      <label class="form-label">🏷️ 类型 <span class="required">*</span></label>
      <div class="type-chips">
        <button
          v-for="opt in typeOptions"
          :key="opt.key"
          type="button"
          class="type-chip"
          :class="{ active: type === opt.key, error: errors.type }"
          @click="type = opt.key"
        >
          {{ opt.icon }} {{ opt.label }}
        </button>
      </div>
      <span v-if="errors.type" class="error-text">{{ errors.type }}</span>
    </div>

    <div class="form-group">
      <label class="form-label">📅 时间 <span class="required">*</span></label>
      <input
        v-model="date"
        type="date"
        class="form-input"
        :class="{ error: errors.date }"
      />
      <span v-if="errors.date" class="error-text">{{ errors.date }}</span>
    </div>

    <div class="form-group">
      <label class="form-label">💬 故事（选填）</label>
      <textarea
        v-model="story"
        class="form-textarea"
        placeholder="记录这段回忆..."
        maxlength="500"
        rows="4"
      />
      <span class="char-count">{{ story.length }}/500</span>
    </div>

    <button type="submit" class="submit-btn">
      保存到时间线
    </button>
  </form>
</template>

<style scoped>
.ticket-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 14px;
  color: #aaa;
}

.required {
  color: #e74c3c;
}

.form-input {
  padding: 12px 14px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #e8e0d0;
  font-size: 16px;
  outline: none;
}

.form-input:focus {
  border-color: #c4a35a;
}

.form-input.error {
  border-color: #e74c3c;
}

.form-textarea {
  padding: 12px 14px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #e8e0d0;
  font-size: 16px;
  outline: none;
  resize: vertical;
}

.form-textarea:focus {
  border-color: #c4a35a;
}

.type-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.type-chip {
  padding: 12px 16px;
  min-height: 44px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 20px;
  color: #888;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
}

.type-chip.active {
  background: rgba(196, 163, 90, 0.15);
  border-color: #c4a35a;
  color: #c4a35a;
}

.type-chip.error {
  border-color: #e74c3c;
}

.char-count {
  font-size: 12px;
  color: #666;
  text-align: right;
}

.error-text {
  font-size: 12px;
  color: #e74c3c;
}

.submit-btn {
  padding: 16px;
  background: #c4a35a;
  color: #0a0a0a;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
}
</style>
