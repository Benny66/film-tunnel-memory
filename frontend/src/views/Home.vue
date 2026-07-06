<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '@/stores/tickets'
import type { Ticket } from '@/stores/tickets'
import FilmStrip from '@/components/film/FilmStrip.vue'
import FilmGrain from '@/components/film/FilmGrain.vue'
import CategoryFilter from '@/components/filter/CategoryFilter.vue'
import TicketDetail from '@/components/detail/TicketDetail.vue'
import AddTicketPanel from '@/components/add/AddTicketPanel.vue'

const router = useRouter()
const store = useTicketStore()
const filmStripRef = ref<InstanceType<typeof FilmStrip>>()
const selectedTicket = ref<Ticket | null>(null)
const selectedRect = ref<DOMRect | undefined>(undefined)
const activeFilter = ref('all')
const showAddPanel = ref(false)

const filteredTickets = computed(() => {
  if (activeFilter.value === 'all') return store.tickets
  return store.tickets.filter((t) => t.type === activeFilter.value)
})

onMounted(() => {
  store.loadFromCache()
  store.fetchTickets()
})

function handleFilter(type: string) {
  activeFilter.value = type
  if (filmStripRef.value) {
    filmStripRef.value.scrollToCategory(type, store.tickets)
  }
}

function handleSelectTicket(ticket: Ticket, rect: DOMRect) {
  selectedTicket.value = ticket
  selectedRect.value = rect
}

function closeDetail() {
  selectedTicket.value = null
  selectedRect.value = undefined
}

function goProfile() {
  router.push({ name: 'Profile' })
}
</script>

<template>
  <div class="home">
    <header class="home-header">
      <h1 class="title">🎞️</h1>
      <button class="profile-btn" @click="goProfile">👤</button>
    </header>

    <CategoryFilter @filter="handleFilter" />

    <div class="film-container">
      <FilmStrip
        ref="filmStripRef"
        :tickets="filteredTickets"
        @select-ticket="handleSelectTicket"
      />
    </div>

    <button class="add-btn" @click="showAddPanel = true">＋</button>

    <TicketDetail
      v-if="selectedTicket"
      :ticket="selectedTicket"
      :origin-rect="selectedRect"
      @close="closeDetail"
    />

    <AddTicketPanel :visible="showAddPanel" @close="showAddPanel = false" />

    <FilmGrain />
  </div>
</template>

<style scoped>
.home {
  position: relative;
  height: 100vh;
  height: 100dvh;
  background: #0a0a0a;
  overflow: hidden;
}

.home-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  padding-top: calc(12px + env(safe-area-inset-top));
}

.title {
  font-size: 20px;
  color: #e8e0d0;
  margin: 0;
}

.profile-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 12px;
  min-width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.film-container {
  position: absolute;
  inset: 0;
  padding-top: calc(48px + env(safe-area-inset-top));
}

.add-btn {
  position: fixed;
  bottom: calc(40px + env(safe-area-inset-bottom));
  right: 24px;
  z-index: 55;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #c4a35a;
  color: #0a0a0a;
  border: none;
  font-size: 28px;
  font-weight: 300;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(196, 163, 90, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
