export type SubscriptionCycle = 'monthly' | 'annual' | 'weekly'
export type SubscriptionStatus = 'active' | 'paused' | 'trial'

export interface Subscription {
  id: string
  user_id: string
  name: string
  price: number
  currency: string
  cycle: SubscriptionCycle
  category: string | null
  status: SubscriptionStatus
  renewal_date: string | null
  color_bg: string | null
  color_text: string | null
  created_at: string
}

export interface Import {
  id: string
  user_id: string
  filename: string | null
  subs_detected: number
  imported_at: string
}

// Payload para crear una suscripción (sin campos generados por la DB)
export type CreateSubscriptionPayload = Omit<Subscription, 'id' | 'user_id' | 'created_at'>

// Payload para actualizar (todos los campos opcionales excepto id)
export type UpdateSubscriptionPayload = Partial<Omit<Subscription, 'id' | 'user_id' | 'created_at'>>
