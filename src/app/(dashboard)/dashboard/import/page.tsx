'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSubscriptionAction } from '../actions'
import { formatPrice, formatCycleLabel } from '@/lib/utils/format'
import type { DetectedSubscription } from '@/app/api/analyze-cartola/route'

// ─── Estados de la página ────────────────────────────────────────────────────
type PageState =
  | { step: 'idle' }
  | { step: 'analyzing' }
  | { step: 'results'; subscriptions: DetectedSubscription[]; warning?: string }
  | { step: 'saving' }
  | { step: 'error'; message: string }

// ─── Helpers ────────────────────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Quitar el prefijo "data:application/pdf;base64,"
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────
function DropZone({
  onFile,
  disabled,
}: {
  onFile: (file: File) => void
  disabled: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      const file = e.dataTransfer.files[0]
      if (file?.type === 'application/pdf') onFile(file)
    },
    [onFile, disabled]
  )

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`
        relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
        ${isDragging ? 'border-gray-900 bg-gray-50' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
        }}
      />
      <div className="text-4xl mb-3">📄</div>
      <p className="text-sm font-medium text-gray-900">
        Arrastra tu cartola PDF aquí
      </p>
      <p className="text-xs text-gray-500 mt-1">
        o haz clic para seleccionar un archivo
      </p>
      <p className="text-xs text-gray-400 mt-3">Solo archivos PDF</p>
    </div>
  )
}

function AnalyzingState() {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
        <span className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin block" />
      </div>
      <p className="text-sm font-medium text-gray-900">Analizando cartola...</p>
      <p className="text-xs text-gray-500 mt-1">Claude está detectando suscripciones recurrentes</p>
    </div>
  )
}

function ResultRow({
  sub,
  checked,
  onChange,
}: {
  sub: DetectedSubscription
  checked: boolean
  onChange: (v: boolean) => void
}) {
  const initials = sub.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <label className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded border-gray-300 text-gray-900 accent-gray-900 cursor-pointer flex-shrink-0"
      />
      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold bg-gray-100 text-gray-600 flex-shrink-0">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{sub.name}</p>
        <p className="text-xs text-gray-500">{sub.category}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-semibold text-gray-900 tabular-nums">
          {formatPrice(sub.price, sub.currency)}
        </p>
        <p className="text-xs text-gray-400">{formatCycleLabel(sub.cycle)}</p>
      </div>
    </label>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function ImportPage() {
  const router = useRouter()
  const [state, setState] = useState<PageState>({ step: 'idle' })
  const [selected, setSelected] = useState<Set<number>>(new Set())

  async function handleFile(file: File) {
    setState({ step: 'analyzing' })
    try {
      const base64 = await fileToBase64(file)
      const res = await fetch('/api/analyze-cartola', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdf: base64, filename: file.name }),
      })
      const data = await res.json()

      if (!res.ok) {
        setState({ step: 'error', message: data.error ?? 'Error al analizar el PDF' })
        return
      }

      const subs: DetectedSubscription[] = data.subscriptions ?? []
      setSelected(new Set(subs.map((_, i) => i)))
      setState({
        step: 'results',
        subscriptions: subs,
        warning: data.error,
      })
    } catch {
      setState({ step: 'error', message: 'Error de red. Intenta nuevamente.' })
    }
  }

  async function handleSave() {
    if (state.step !== 'results') return
    const toSave = state.subscriptions.filter((_, i) => selected.has(i))
    if (toSave.length === 0) return

    setState({ step: 'saving' })
    for (const sub of toSave) {
      await createSubscriptionAction({
        name: sub.name,
        price: sub.price,
        currency: sub.currency,
        cycle: sub.cycle,
        category: sub.category || null,
        status: 'active',
        renewal_date: sub.dates?.[0] ?? null,
      })
    }
    router.push('/dashboard')
  }

  function toggleAll(subs: DetectedSubscription[]) {
    setSelected((prev) =>
      prev.size === subs.length ? new Set() : new Set(subs.map((_, i) => i))
    )
  }

  return (
    <div className="max-w-lg">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          ← Volver
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-lg font-semibold text-gray-900">Importar cartola</h1>
      </div>

      <div className="space-y-4">
        {/* Drop zone o loader */}
        {state.step === 'idle' && (
          <DropZone onFile={handleFile} disabled={false} />
        )}
        {state.step === 'analyzing' && <AnalyzingState />}
        {state.step === 'saving' && <AnalyzingState />}

        {/* Error */}
        {state.step === 'error' && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
              <span className="text-lg leading-none">⚠</span>
              <p className="text-sm">{state.message}</p>
            </div>
            <button
              onClick={() => setState({ step: 'idle' })}
              className="h-9 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Intentar con otro archivo
            </button>
          </div>
        )}

        {/* Resultados */}
        {state.step === 'results' && (
          <div className="space-y-4">
            {state.warning && (
              <div className="flex items-start gap-3 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                <span className="text-base leading-none">⚠</span>
                <p className="text-sm">{state.warning}</p>
              </div>
            )}

            {state.subscriptions.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3">
                <div className="text-3xl">🔍</div>
                <h3 className="text-sm font-medium text-gray-900">
                  No se detectaron suscripciones
                </h3>
                <p className="text-sm text-gray-500">
                  No encontramos cobros recurrentes de servicios digitales en este documento.
                </p>
                <button
                  onClick={() => setState({ step: 'idle' })}
                  className="mt-2 h-9 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Probar con otro archivo
                </button>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                {/* Cabecera con toggle-all */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.size === state.subscriptions.length}
                      onChange={() => toggleAll(state.subscriptions)}
                      className="w-4 h-4 rounded border-gray-300 accent-gray-900 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-gray-600">
                      {selected.size} de {state.subscriptions.length} seleccionadas
                    </span>
                  </label>
                  <button
                    onClick={() => setState({ step: 'idle' })}
                    className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    Cambiar archivo
                  </button>
                </div>

                {/* Lista */}
                <ul className="divide-y divide-gray-100">
                  {state.subscriptions.map((sub, i) => (
                    <li key={i}>
                      <ResultRow
                        sub={sub}
                        checked={selected.has(i)}
                        onChange={(v) =>
                          setSelected((prev) => {
                            const next = new Set(prev)
                            if (v) {
                              next.add(i)
                            } else {
                              next.delete(i)
                            }
                            return next
                          })
                        }
                      />
                    </li>
                  ))}
                </ul>

                {/* Footer */}
                <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    Revisá los precios antes de guardar
                  </p>
                  <button
                    onClick={handleSave}
                    disabled={selected.size === 0}
                    className="h-9 px-4 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Agregar {selected.size > 0 ? `${selected.size} ` : ''}seleccionadas
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info */}
        {state.step === 'idle' && (
          <p className="text-xs text-center text-gray-400">
            Tu cartola se analiza con IA y no se almacena en nuestros servidores.
          </p>
        )}
      </div>
    </div>
  )
}
