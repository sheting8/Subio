'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSubscriptionAction } from '../actions'
import type { SubscriptionCycle, SubscriptionStatus } from '@/types'

const inputClass =
  'w-full h-10 px-3 bg-white text-gray-900 text-sm placeholder:text-gray-400 border border-gray-300 rounded-md outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10'

const selectClass =
  'w-full h-10 px-3 bg-white text-gray-900 text-sm border border-gray-300 rounded-md outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 cursor-pointer'

export default function AddSubscriptionPage() {
  const router = useRouter()

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [cycle, setCycle] = useState<SubscriptionCycle>('monthly')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<SubscriptionStatus>('active')
  const [renewalDate, setRenewalDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const parsedPrice = parseFloat(price)
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('El precio debe ser un número válido.')
      return
    }

    setLoading(true)
    const result = await createSubscriptionAction({
      name: name.trim(),
      price: parsedPrice,
      currency,
      cycle,
      category: category.trim() || null,
      status,
      renewal_date: renewalDate || null,
    })

    if (result?.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="max-w-lg">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          ← Volver
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-lg font-semibold text-gray-900">Agregar suscripción</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nombre */}
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Ej: Netflix, Spotify, ChatGPT..."
            />
          </div>

          {/* Precio y moneda */}
          <div className="grid grid-cols-[1fr_100px] gap-3">
            <div className="space-y-1.5">
              <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                Precio <span className="text-red-500">*</span>
              </label>
              <input
                id="price"
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputClass}
                placeholder="9.99"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                Moneda
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={selectClass}
              >
                <option value="USD">USD</option>
                <option value="CLP">CLP</option>
              </select>
            </div>
          </div>

          {/* Ciclo y estado */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cycle" className="block text-sm font-medium text-gray-700">
                Ciclo
              </label>
              <select
                id="cycle"
                value={cycle}
                onChange={(e) => setCycle(e.target.value as SubscriptionCycle)}
                className={selectClass}
              >
                <option value="monthly">Mensual</option>
                <option value="annual">Anual</option>
                <option value="weekly">Semanal</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                Estado
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
                className={selectClass}
              >
                <option value="active">Activo</option>
                <option value="trial">Prueba</option>
                <option value="paused">Pausado</option>
              </select>
            </div>
          </div>

          {/* Categoría */}
          <div className="space-y-1.5">
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
              Categoría <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
              placeholder="Ej: Entretenimiento, Productividad..."
            />
          </div>

          {/* Fecha de renovación */}
          <div className="space-y-1.5">
            <label htmlFor="renewal_date" className="block text-sm font-medium text-gray-700">
              Próxima renovación <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              id="renewal_date"
              type="date"
              value={renewalDate}
              onChange={(e) => setRenewalDate(e.target.value)}
              className={inputClass}
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Guardando...' : 'Guardar suscripción'}
            </button>
            <Link
              href="/dashboard"
              className="h-10 px-5 text-sm font-medium text-gray-600 hover:text-gray-900 flex items-center transition-colors"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
