import type { SubscriptionCycle, SubscriptionStatus } from '@/types'

export function formatPrice(price: number, currency: string): string {
  if (currency === 'CLP') {
    return `$${Math.round(price).toLocaleString('es-CL')}`
  }
  return `$${Number(price).toFixed(2)}`
}

export function formatCycle(cycle: SubscriptionCycle): string {
  const map: Record<SubscriptionCycle, string> = {
    monthly: '/mes',
    annual: '/año',
    weekly: '/sem',
  }
  return map[cycle]
}

export function formatCycleLabel(cycle: SubscriptionCycle): string {
  const map: Record<SubscriptionCycle, string> = {
    monthly: 'Mensual',
    annual: 'Anual',
    weekly: 'Semanal',
  }
  return map[cycle]
}

export function formatStatus(status: SubscriptionStatus): string {
  const map: Record<SubscriptionStatus, string> = {
    active: 'Activo',
    paused: 'Pausado',
    trial: 'Prueba',
  }
  return map[status]
}

export function formatRenewalDate(date: string | null): string {
  if (!date) return '—'
  return new Date(date + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
  })
}

/** Convierte cualquier suscripción activa a su equivalente mensual (misma moneda) */
export function toMonthlyAmount(price: number, cycle: SubscriptionCycle): number {
  if (cycle === 'monthly') return price
  if (cycle === 'annual') return price / 12
  if (cycle === 'weekly') return price * 4.33
  return price
}

/** Convierte cualquier suscripción activa a su equivalente anual */
export function toAnnualAmount(price: number, cycle: SubscriptionCycle): number {
  if (cycle === 'monthly') return price * 12
  if (cycle === 'annual') return price
  if (cycle === 'weekly') return price * 52
  return price
}
