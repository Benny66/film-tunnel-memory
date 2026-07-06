import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api'

export interface Ticket {
  id: string
  name: string
  type: 'transit' | 'cinema' | 'performance' | 'travel'
  date: string
  story: string | null
  image_url: string
  audio_url: string | null
  created_at: string
  updated_at: string
}

const CACHE_KEY = 'film-tunnel-tickets'

export const useTicketStore = defineStore('tickets', () => {
  const tickets = ref<Ticket[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const ticketsByType = computed(() => {
    return (type: string) => tickets.value.filter((t) => t.type === type)
  })

  const totalCount = computed(() => tickets.value.length)

  const statsByType = computed(() => {
    const stats: Record<string, number> = {
      transit: 0,
      cinema: 0,
      performance: 0,
      travel: 0,
    }
    tickets.value.forEach((t) => {
      stats[t.type] = (stats[t.type] || 0) + 1
    })
    return stats
  })

  function loadFromCache() {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        tickets.value = JSON.parse(cached)
      }
    } catch {}
  }

  function saveToCache() {
    localStorage.setItem(CACHE_KEY, JSON.stringify(tickets.value))
  }

  async function fetchTickets() {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get('/tickets')
      tickets.value = data.tickets
      saveToCache()
    } catch (e: any) {
      error.value = e.response?.data?.detail || '加载失败'
    } finally {
      loading.value = false
    }
  }

  async function createTicket(ticket: Omit<Ticket, 'id' | 'created_at' | 'updated_at'>) {
    const optimistic: Ticket = {
      ...ticket,
      id: `temp-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    tickets.value.push(optimistic)
    tickets.value.sort((a, b) => a.date.localeCompare(b.date))
    saveToCache()

    try {
      const { data } = await api.post('/tickets', ticket)
      const idx = tickets.value.findIndex((t) => t.id === optimistic.id)
      if (idx !== -1) tickets.value[idx] = data
      saveToCache()
      return data
    } catch (e: any) {
      tickets.value = tickets.value.filter((t) => t.id !== optimistic.id)
      saveToCache()
      throw e
    }
  }

  async function updateTicket(id: string, updates: Partial<Ticket>) {
    const idx = tickets.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    const original = { ...tickets.value[idx] }
    tickets.value[idx] = { ...tickets.value[idx], ...updates, updated_at: new Date().toISOString() }
    saveToCache()

    try {
      const { data } = await api.put(`/tickets/${id}`, updates)
      tickets.value[idx] = data
      saveToCache()
      return data
    } catch (e: any) {
      tickets.value[idx] = original
      saveToCache()
      throw e
    }
  }

  async function deleteTicket(id: string) {
    const idx = tickets.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    const removed = tickets.value[idx]
    tickets.value.splice(idx, 1)
    saveToCache()

    try {
      await api.delete(`/tickets/${id}`)
    } catch (e: any) {
      tickets.value.splice(idx, 0, removed)
      saveToCache()
      throw e
    }
  }

  return {
    tickets, loading, error,
    ticketsByType, totalCount, statsByType,
    loadFromCache, fetchTickets, createTicket, updateTicket, deleteTicket,
  }
})
