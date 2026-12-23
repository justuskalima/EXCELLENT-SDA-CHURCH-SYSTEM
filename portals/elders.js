
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   ELDERS PORTAL MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki ruhusa ya Mzee wa Kanisa
export async function verifyElder() {
  const { data: authData, error: authError } =
    await supabaseClient.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Tafadhali ingia kwanza.");
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", authData.user.id)
    .single();

  if (error) throw error;

  if (profile.role !== "elder" && profile.role !== "admin") {
    throw new Error("Huna ruhusa ya kufungua Elders Portal.");
  }

  return profile;
}

// Orodha ya maombi ya usajili
export async function getPendingRegistrations() {
  await verifyElder();

  const { data, error } = await supabaseClient
    .from("members")
    .select("id, user_id, full_name, phone, email, status, requested_role, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuidhinisha usajili
export async function approveRegistration(memberId) {
  await verifyElder();

  if (!memberId) {
    throw new Error("Maombi ya usajili hayajachaguliwa.");
  }

  // Hatua hii inahitaji RPC salama ya database.
  const { data, error } = await supabaseClient.rpc(
    "elder_approve_registration",
    { p_member_id: memberId }
  );

  if (error) throw error;

  return data;
}

// Kukataa usajili
export async function rejectRegistration(memberId) {
  await verifyElder();

  if (!memberId) {
    throw new Error("Maombi ya usajili hayajachaguliwa.");
  }

  // Hatua hii inahitaji RPC salama ya database.
  const { data, error } = await supabaseClient.rpc(
    "elder_reject_registration",
    { p_member_id: memberId }
  );

  if (error) throw error;

  return data;
}

// Kutuma tangazo
export async function sendAnnouncement(title, message) {
  await verifyElder();

  if (!title?.trim() || !message?.trim()) {
    throw new Error("Jaza kichwa na ujumbe wa tangazo.");
  }

  const { data: authData } =
    await supabaseClient.auth.getUser();

  const { data, error } = await supabaseClient
    .from("announcements")
    .insert({
      title: title.trim(),
      message: message.trim(),
      created_by: authData.user.id
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kutuma ujumbe kwa muumini
export async function sendMemberMessage(memberUserId, message) {
  await verifyElder();

  if (!memberUserId || !message?.trim()) {
    throw new Error("Chagua muumini na andika ujumbe.");
  }

  const { data: authData } =
    await supabaseClient.auth.getUser();

  const { data, error } = await supabaseClient
    .from("messages")
    .insert({
      sender_id: authData.user.id,
      receiver_id: memberUserId,
      message: message.trim()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}
