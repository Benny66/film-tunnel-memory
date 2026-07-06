<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '@/stores/tickets'
import { useAuthStore } from '@/stores/auth'
import { TICKET_TYPES, type TicketTypeKey } from '@/composables/useTicketTypes'
import type { Ticket } from '@/stores/tickets'
import TicketForm from '@/components/add/TicketForm.vue'
import type { TicketFormData } from '@/components/add/TicketForm.vue'

const router = useRouter()
const store = useTicketStore()
const auth = useAuthStore()

const editingTicket = ref<Ticket | null>(null)
const deletingTicket = ref<Ticket | null>(null)

const stats = computed(() => store.statsByType)
const total = computed(() => store.totalCount)

const typeEntries = Object.entries(TICKET_TYPES) as [TicketTypeKey, typeof TICKET_TYPES[TicketTypeKey]][]

onMounted(() => {
  store.loadFromCache()
  store.fetchTickets()
})

function goBack() {
  router.push({ name: 'Home' })
}

function handleLogout() {
  auth.logout()
  router.push({ name: 'Login' })
}

function startEdit(ticket: Ticket) {
  editingTicket.value = ticket
}

function handleEditSubmit(data: TicketFormData) {
  if (!editingTicket.value) return
  store.updateTicket(editingTicket.value.id, {
    name: data.name,
    type: data.type,
    date: data.date,
    story: data.story || null,
    image_url: editingTicket.value.image_url,
    audio_url: editingTicket.value.audio_url,
  })
  editingTicket.value = null
}

function startDelete(ticket: Ticket) {
  deletingTicket.value = ticket
}

async function confirmDelete() {
  if (!deletingTicket.value) return
  try {
    await store.deleteTicket(deletingTicket.value.id)
    deletingTicket.value = null
  } catch (e) {
    alert('删除失败，请重试')
  }
}

function cancelDelete() {
  deletingTicket.value = null
}
</script>

<template>
  <div class="profile-page">
    <header class="profile-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1 class="profile-title">个人中心</h1>
      <button class="logout-btn" @click="handleLogout">退出</button>
    </header>

    <section class="stats-section">
      <div class="stat-total">
        <span class="stat-number">{{ total }}</span>
        <span class="stat-label">张票根</span>
      </div>
      <div class="stat-grid">
        <div v-for="[key, info] in typeEntries" :key="key" class="stat-card">
          <span class="stat-icon">{{ info.icon }}</span>
          <span class="stat-count">{{ stats[key] || 0 }}</span>
          <span class="stat-type">{{ info.label }}</span>
        </div>
      </div>
    </section>

    <section class="list-section">
      <h2 class="section-title">全部票根</h2>
      <div class="ticket-list">
        <div v-for="ticket in store.tickets" :key="ticket.id" class="ticket-row">
          <img :src="ticket.image_url" class="ticket-thumb" :alt="ticket.name" />
          <div class="ticket-meta">
            <span class="ticket-name">{{ ticket.name }}</span>
            <span class="ticket-date">{{ ticket.date.replace(/-/g, '.') }}</span>
            <span class="ticket-type-badge">{{ TICKET_TYPES[ticket.type as TicketTypeKey]?.icon }}</span>
          </div>
          <div class="ticket-actions">
            <button class="action-btn edit-btn" @click="startEdit(ticket)">编辑</button>
            <button class="action-btn delete-btn" @click="startDelete(ticket)">删除</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Edit Modal -->
    <Teleport to="body">
      <div v-if="editingTicket" class="modal-overlay" @click.self="editingTicket = null">
        <div class="modal-content">
          <h3 class="modal-title">编辑票根</h3>
          <TicketForm
            :initial-data="{
              name: editingTicket.name,
              type: editingTicket.type as TicketTypeKey,
              date: editingTicket.date,
              story: editingTicket.story || '',
            }"
            @submit="handleEditSubmit"
          />
        </div>
      </div>
    </Teleport>

    <!-- Delete Confirmation Dialog -->
    <Teleport to="body">
      <div v-if="deletingTicket" class="modal-overlay" @click.self="cancelDelete">
        <div class="dialog-box">
          <h3 class="dialog-title">确认删除</h3>
          <p class="dialog-text">确定要删除「{{ deletingTicket.name }}」吗？此操作不可恢复。</p>
          <div class="dialog-actions">
            <button class="dialog-btn cancel" @click="cancelDelete">取消</button>
            <button class="dialog-btn confirm" @click="confirmDelete">确认删除</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.profile-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: #0a0a0a;
  padding-bottom: 40px;
}

.profile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  padding-top: calc(16px + env(safe-area-inset-top));
  border-bottom: 1px solid #1a1a1a;
}

.back-btn,
.logout-btn {
  background: none;
  border: none;
  color: #c4a35a;
  font-size: 15px;
  cursor: pointer;
  padding: 10px;
  min-height: 44px;
  display: flex;
  align-items: center;
}

.profile-title {
  color: #e8e0d0;
  font-size: 18px;
  margin: 0;
}

.stats-section {
  padding: 24px 16px;
}

.stat-total {
  text-align: center;
  margin-bottom: 20px;
}

.stat-number {
  font-size: 48px;
  font-weight: 700;
  color: #c4a35a;
  display: block;
}

.stat-label {
  font-size: 14px;
  color: #888;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

@media (max-width: 380px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.stat-card {
  background: #1a1a1a;
  border-radius: 8px;
  padding: 12px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-icon {
  font-size: 20px;
}

.stat-count {
  font-size: 20px;
  font-weight: 600;
  color: #e8e0d0;
}

.stat-type {
  font-size: 12px;
  color: #666;
}

.list-section {
  padding: 0 16px;
}

.section-title {
  color: #888;
  font-size: 14px;
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ticket-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #111;
  border-radius: 8px;
}

.ticket-thumb {
  width: 48px;
  height: 64px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}

.ticket-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ticket-name {
  color: #e8e0d0;
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ticket-date {
  color: #666;
  font-size: 13px;
}

.ticket-type-badge {
  font-size: 14px;
}

.ticket-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.action-btn {
  padding: 10px 16px;
  min-height: 44px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

.edit-btn {
  background: #333;
  color: #aaa;
}

.delete-btn {
  background: #331111;
  color: #e74c3c;
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-content {
  background: #111;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-title {
  color: #e8e0d0;
  font-size: 18px;
  margin: 0 0 20px;
}

/* Dialog styles */
.dialog-box {
  background: #111;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 320px;
  text-align: center;
}

.dialog-title {
  color: #e8e0d0;
  font-size: 18px;
  margin: 0 0 12px;
}

.dialog-text {
  color: #888;
  font-size: 14px;
  margin: 0 0 24px;
  line-height: 1.5;
}

.dialog-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.dialog-btn {
  padding: 12px 24px;
  min-height: 44px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
}

.dialog-btn.cancel {
  background: #333;
  color: #888;
}

.dialog-btn.confirm {
  background: #e74c3c;
  color: white;
}

/* Short screen modal adjustments */
@media (max-height: 500px) {
  .modal-overlay {
    align-items: flex-start;
    padding-top: 8px;
  }
  .modal-content {
    max-height: 85vh;
  }
  .dialog-box {
    max-width: 90vw;
  }
}
</style>
