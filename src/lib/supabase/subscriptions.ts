import { createClient } from './server'
import type { CreateSubscriptionPayload, Subscription, UpdateSubscriptionPayload } from '@/types'

export async function getSubscriptions(): Promise<Subscription[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data as Subscription[]) ?? []
}

export async function createSubscription(
  userId: string,
  payload: CreateSubscriptionPayload
): Promise<Subscription> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('subscriptions')
    .insert({ ...payload, user_id: userId })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Subscription
}

export async function updateSubscription(
  id: string,
  payload: UpdateSubscriptionPayload
): Promise<Subscription> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('subscriptions')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Subscription
}

export async function deleteSubscription(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('subscriptions').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
