'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const inputClass =
  'w-full h-10 px-3 bg-white text-gray-900 text-sm placeholder:text-gray-400 border border-gray-300 rounded-md outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10'

export default function SignupPage() {
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="w-full max-w-[360px]">
        <div className="bg-white rounded-xl border border-gray-200 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-8 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full text-xl mb-1">
            ✉️
          </div>
          <h2 className="text-[18px] font-semibold text-gray-900">Revisa tu correo</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Te enviamos un enlace de confirmación a{' '}
            <span className="font-medium text-gray-700">{email}</span>.
            Haz clic en él para activar tu cuenta.
          </p>
        </div>
        <p className="mt-5 text-center text-sm text-gray-500">
          <Link href="/login" className="text-gray-900 font-medium hover:underline underline-offset-4">
            ← Volver al inicio de sesión
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[360px]">
      {/* Logo */}
      <div className="mb-7 text-center">
        <div className="inline-flex items-center justify-center w-9 h-9 bg-gray-900 rounded-lg mb-4">
          <span className="text-white text-sm font-bold">S</span>
        </div>
        <h1 className="text-[22px] font-semibold tracking-tight text-gray-900">
          Crea tu cuenta
        </h1>
        <p className="mt-1 text-sm text-gray-500">Controla tus suscripciones en un solo lugar</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-7">
        <form onSubmit={handleSignup} className="space-y-5">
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
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Mínimo 6 caracteres"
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
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>
      </div>

      {/* Footer */}
      <p className="mt-5 text-center text-sm text-gray-500">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-gray-900 font-medium hover:underline underline-offset-4">
          Inicia sesión
        </Link>
      </p>
    </div>
  )
}
