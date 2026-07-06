import { ref } from 'vue'

export const TICKET_TYPES = {
  transit: { icon: '🚇', label: '交通' },
  cinema: { icon: '🎬', label: '影院' },
  performance: { icon: '🎭', label: '演出' },
  travel: { icon: '✈️', label: '旅行' },
} as const

export type TicketTypeKey = keyof typeof TICKET_TYPES
