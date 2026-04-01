import { NextResponse } from 'next/server'
import type { ContentBlockParam } from '@anthropic-ai/sdk/resources/messages/messages'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { CARTOLA_SYSTEM_PROMPT } from '@/lib/anthropic/prompts'

export interface DetectedSubscription {
  name: string
  price: number
  currency: string
  cycle: 'monthly' | 'annual' | 'weekly'
  category: string
  dates: string[]
}

interface AnthropicResponse {
  subscriptions: DetectedSubscription[]
  error?: string
}

export async function POST(request: Request) {
  // 1. Autenticación
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  // 2. Parsear body
  let pdf: string
  let filename: string
  try {
    const body = await request.json()
    pdf = body.pdf
    filename = body.filename ?? 'cartola.pdf'
    if (!pdf || typeof pdf !== 'string') throw new Error('pdf requerido')
  } catch {
    return NextResponse.json({ error: 'Body inválido. Se esperaba { pdf: string, filename: string }' }, { status: 400 })
  }

  // 3. Llamar a Claude con el PDF como documento
  let parsed: AnthropicResponse
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: CARTOLA_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: pdf,
              },
            },
            {
              type: 'text',
              text: 'Analiza este documento y detecta las suscripciones digitales recurrentes.',
            },
          ] satisfies ContentBlockParam[],
        },
      ],
    })

    const textBlock = message.content.find((b) => b.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('Respuesta vacía de Claude')
    }

    const cleaned = textBlock.text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()

    parsed = JSON.parse(cleaned) as AnthropicResponse
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Error al analizar el PDF'
    return NextResponse.json({ error: msg }, { status: 500 })
  }

  // 4. Registrar el import en la DB
  await supabase.from('imports').insert({
    user_id: user.id,
    filename,
    subs_detected: parsed.subscriptions?.length ?? 0,
  })

  return NextResponse.json(parsed)
}
