'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createSubscription, deleteSubscription } from '@/lib/supabase/subscriptions'
import { getColorByIndex } from '@/lib/utils/colors'
import type { SubscriptionCycle, SubscriptionStatus } from '@/types'

export type CreateSubscriptionInput = {
  name: string
  price: number
  currency: string
  cycle: SubscriptionCycle
  category: string | null
  status: SubscriptionStatus
  renewal_date: string | null
}

export async function createSubscriptionAction(
  input: CreateSubscriptionInput
): Promise<{ error: string } | void> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'No autenticado' }

  const { count } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  const color = getColorByIndex(count ?? 0)

  try {
    await createSubscription(user.id, {
      ...input,
      color_bg: color.bg,
      color_text: color.text,
    })
    revalidatePath('/dashboard')
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Error al guardar' }
  }
}

export async function deleteSubscriptionAction(id: string): Promise<void> {
  await deleteSubscription(id)
  revalidatePath('/dashboard')
}
