'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { deleteSubscriptionAction } from '@/app/(dashboard)/dashboard/actions'
import { formatPrice, formatCycle, formatStatus, formatRenewalDate } from '@/lib/utils/format'
import type { Subscription } from '@/types'

const statusStyles: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700',
  paused: 'bg-gray-100 text-gray-500',
  trial: 'bg-amber-50 text-amber-700',
}

function Initials({ name, bg, text }: { name: string; bg: string; text: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
      style={{ backgroundColor: bg, color: text }}
    >
      {initials}
    </div>
  )
}

function DeleteButton({ id }: { id: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    startTransition(async () => {
      await deleteSubscriptionAction(id)
      router.refresh()
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 transition-all"
      aria-label="Eliminar suscripción"
    >
      {isPending ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin block" />
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M1.75 3.5h10.5M5.25 3.5V2.333a.583.583 0 0 1 .583-.583h2.334a.583.583 0 0 1 .583.583V3.5M11.083 3.5l-.583 7.583a.583.583 0 0 1-.583.584H4.083a.583.583 0 0 1-.583-.584L2.917 3.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}

export default function SubscriptionList({
  subscriptions,
}: {
  subscriptions: Subscription[]
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <ul className="divide-y divide-gray-100">
        {subscriptions.map((sub) => (
          <li key={sub.id} className="group flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors">
            {/* Ícono con iniciales */}
            <Initials
              name={sub.name}
              bg={sub.color_bg ?? '#EEEDFE'}
              text={sub.color_text ?? '#3C3489'}
            />

            {/* Nombre + categoría */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{sub.name}</p>
              {sub.category && (
                <p className="text-xs text-gray-500 truncate">{sub.category}</p>
              )}
            </div>

            {/* Estado */}
            <span
              className={`hidden sm:inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${statusStyles[sub.status] ?? statusStyles.active}`}
            >
              {formatStatus(sub.status)}
            </span>

            {/* Renovación */}
            <span className="hidden md:block text-xs text-gray-400 w-16 text-right">
              {formatRenewalDate(sub.renewal_date)}
            </span>

            {/* Precio */}
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-semibold text-gray-900 tabular-nums">
                {formatPrice(Number(sub.price), sub.currency)}
              </p>
              <p className="text-xs text-gray-400">{formatCycle(sub.cycle)}</p>
            </div>

            {/* Eliminar */}
            <DeleteButton id={sub.id} />
          </li>
        ))}
      </ul>
    </div>
  )
}
