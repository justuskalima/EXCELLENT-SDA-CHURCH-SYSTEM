
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   MEMBERS PORTAL MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki mtumiaji aliyeingia na idhini yake
export async function verifyMember() {
  const { data: authData, error: authError } =
    await supabaseClient.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Tafadhali ingia kwanza.");
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", authData.user.id)
    .single();

  if (error) throw error;

  if (!["member", "elder", "deacon", "admin"].includes(profile.role)) {
    throw new Error("Akaunti yako bado haijaidhinishwa.");
  }

  const { data: member, error: memberError } =
    await supabaseClient
      .from("members")
      .select("status")
      .eq("user_id", authData.user.id)
      .maybeSingle();

  if (memberError) throw memberError;

  if (!member || member.status !== "active") {
    throw new Error("Akaunti yako inasubiri idhini ya kanisa.");
  }

  return profile;
}

// Kuona matangazo
export async function getMemberAnnouncements() {
  await verifyMember();

  const { data, error } = await supabaseClient
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuona ujumbe alioletewa
export async function getReceivedMessages() {
  await verifyMember();

  const { data: authData } =
    await supabaseClient.auth.getUser();

  const { data, error } = await supabaseClient
    .from("messages")
    .select("*")
    .eq("receiver_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kujibu ujumbe wa mzee
export async function replyToElder(senderId, message) {
  await verifyMember();

  if (!senderId || !message?.trim()) {
    throw new Error("Andika ujumbe wako kwanza.");
  }

  const { data: authData } =
    await supabaseClient.auth.getUser();

  const { data, error } = await supabaseClient
    .from("messages")
    .insert({
      sender_id: authData.user.id,
      receiver_id: senderId,
      message: message.trim()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kuona historia ya ujumbe
export async function getMessageHistory() {
  await verifyMember();

  const { data: authData } =
    await supabaseClient.auth.getUser();

  const userId = authData.user.id;

  const { data, error } = await supabaseClient
    .from("messages")
    .select("*")
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: true });

  if (error) throw error;

  return data;
}

// Kuona taarifa za akaunti
export async function getMemberAccount() {
  const profile = await verifyMember();
  return profile;
}
