'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const inputClass =
  'w-full h-10 px-3 bg-white text-gray-900 text-sm placeholder:text-gray-400 border border-gray-300 rounded-md outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('Correo o contraseña incorrectos.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="w-full max-w-[360px]">
      {/* Logo */}
      <div className="mb-7 text-center">
        <div className="inline-flex items-center justify-center w-9 h-9 bg-gray-900 rounded-lg mb-4">
          <span className="text-white text-sm font-bold">S</span>
        </div>
        <h1 className="text-[22px] font-semibold tracking-tight text-gray-900">
          Bienvenido de vuelta
        </h1>
        <p className="mt-1 text-sm text-gray-500">Ingresa a tu cuenta de Subtrack</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-7">
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="tu@correo.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>

      {/* Footer */}
      <p className="mt-5 text-center text-sm text-gray-500">
        ¿No tienes cuenta?{' '}
        <Link href="/signup" className="text-gray-900 font-medium hover:underline underline-offset-4">
          Regístrate gratis
        </Link>
      </p>
    </div>
  )
}
