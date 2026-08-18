const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function upsertUser(discordId, cfHandle) {
  const { data, error } = await supabase
    .from("users")
    .upsert({ discord_id: discordId, cf_handle: cfHandle })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function getAllUsers() {
  const { data } = await supabase.from("users").select("*");
  return data ?? [];
}

async function getUser(discordId) {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("discord_id", discordId)
    .single();
  return data;
}

async function markReminderSent(contestId, type) {
  const { error } = await supabase
    .from("reminders")
    .insert({ contest_id: contestId, type });
  if (error && error.code !== "23505") throw error;
}

async function isReminderSent(contestId, type) {
  const { data } = await supabase
    .from("reminders")
    .select("contest_id")
    .eq("contest_id", contestId)
    .eq("type", type)
    .maybeSingle();
  return !!data;
}

async function deleteUser(discordId) {
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("discord_id", discordId);
  if (error) throw error;
}

module.exports = { upsertUser, getUser, getAllUsers, deleteUser, markReminderSent, isReminderSent };
