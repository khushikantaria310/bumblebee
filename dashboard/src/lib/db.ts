import { supabase } from "./supabase"
import type { DbUser, Reminder } from "./types"

export async function getAllUsers(): Promise<DbUser[]> {
  const { data, error } = await supabase.from("users").select("*")
  if (error) throw error
  return data ?? []
}

export async function getUser(discordId: string): Promise<DbUser | null> {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("discord_id", discordId)
    .single()
  return data
}

export async function upsertUser(
  discordId: string,
  cfHandle: string
): Promise<DbUser> {
  const { data, error } = await supabase
    .from("users")
    .upsert({ discord_id: discordId, cf_handle: cfHandle })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteUser(discordId: string): Promise<void> {
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("discord_id", discordId)
  if (error) throw error
}

export async function getUserCount(): Promise<number> {
  const { count, error } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
  if (error) throw error
  return count ?? 0
}

export async function markReminderSent(
  contestId: number,
  type: Reminder["type"]
): Promise<void> {
  const { error } = await supabase
    .from("reminders")
    .insert({ contest_id: contestId, type })
  if (error && error.code !== "23505") throw error
}

export async function isReminderSent(
  contestId: number,
  type: Reminder["type"]
): Promise<boolean> {
  const { data } = await supabase
    .from("reminders")
    .select("contest_id")
    .eq("contest_id", contestId)
    .eq("type", type)
    .maybeSingle()
  return !!data
}

export async function getAllReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase.from("reminders").select("*")
  if (error) throw error
  return data ?? []
}
