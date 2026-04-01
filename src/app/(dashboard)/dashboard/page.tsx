import Link from 'next/link'
import { getSubscriptions } from '@/lib/supabase/subscriptions'
import { toMonthlyAmount, toAnnualAmount } from '@/lib/utils/format'
import SubscriptionList from '@/components/subs/subscription-list'
import type { Subscription } from '@/types'

function computeStats(subscriptions: Subscription[]) {
  const active = subscriptions.filter((s) => s.status === 'active')

  const monthlyTotal = active.reduce(
    (sum, s) => sum + toMonthlyAmount(Number(s.price), s.cycle),
    0
  )
  const annualTotal = active.reduce(
    (sum, s) => sum + toAnnualAmount(Number(s.price), s.cycle),
    0
  )

  return { monthlyTotal, annualTotal, activeCount: active.length }
}

export default async function DashboardPage() {
  const subscriptions = await getSubscriptions()
  const { monthlyTotal, annualTotal, activeCount } = computeStats(subscriptions)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Mis suscripciones</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {subscriptions.length === 0
              ? 'No tienes suscripciones registradas'
              : `${subscriptions.length} suscripción${subscriptions.length !== 1 ? 'es' : ''} en total`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/import"
            className="h-9 px-3.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
          >
            <span className="text-base leading-none">↑</span>
            Importar cartola
          </Link>
          <Link
            href="/dashboard/add"
            className="h-9 px-3.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black transition-colors flex items-center gap-1.5"
          >
            <span className="text-base leading-none">+</span>
            Agregar
          </Link>
        </div>
      </div>

      {/* Stats */}
      {subscriptions.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Gasto mensual
            </p>
            <p className="mt-1.5 text-2xl font-semibold text-gray-900 tabular-nums">
              ${monthlyTotal.toFixed(2)}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Gasto anual
            </p>
            <p className="mt-1.5 text-2xl font-semibold text-gray-900 tabular-nums">
              ${annualTotal.toFixed(2)}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Activas
            </p>
            <p className="mt-1.5 text-2xl font-semibold text-gray-900 tabular-nums">
              {activeCount}
            </p>
          </div>
        </div>
      )}

      {/* Lista o estado vacío */}
      {subscriptions.length === 0 ? (
        <div className="bg-white border border-gray-200 border-dashed rounded-xl py-16 text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="text-sm font-medium text-gray-900">Sin suscripciones</h3>
          <p className="text-sm text-gray-500 mt-1 mb-5">
            Agrega tu primera suscripción o importa una cartola bancaria.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/dashboard/import"
              className="h-9 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center"
            >
              Importar cartola
            </Link>
            <Link
              href="/dashboard/add"
              className="h-9 px-4 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black transition-colors inline-flex items-center"
            >
              Agregar manualmente
            </Link>
          </div>
        </div>
      ) : (
        <SubscriptionList subscriptions={subscriptions} />
      )}
    </div>
  )
}
