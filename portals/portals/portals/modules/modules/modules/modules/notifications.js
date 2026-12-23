
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   NOTIFICATIONS MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Kupata taarifa za mtumiaji aliyeingia
async function getCurrentUser() {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error("Tafadhali ingia kwanza.");

  return data.user;
}

// Kusoma taarifa zote za mtumiaji
export async function getNotifications() {
  const user = await getCurrentUser();

  const { data, error } = await supabaseClient
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuhesabu taarifa ambazo hazijasomwa
export async function getUnreadCount() {
  const user = await getCurrentUser();

  const { count, error } = await supabaseClient
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) throw error;

  return count || 0;
}

// Kuweka taarifa kuwa imesomwa
export async function markNotificationAsRead(notificationId) {
  const user = await getCurrentUser();

  if (!notificationId) {
    throw new Error("Taarifa haijachaguliwa.");
  }

  const { data, error } = await supabaseClient
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kuweka taarifa zote kuwa zimesomwa
export async function markAllNotificationsAsRead() {
  const user = await getCurrentUser();

  const { error } = await supabaseClient
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) throw error;

  return true;
}
