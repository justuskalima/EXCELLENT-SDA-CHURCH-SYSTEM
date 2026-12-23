
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   REGISTRATION APPROVALS MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki Mzee wa Kanisa aliyeidhinishwa
async function verifyElder() {
  const { data: authData, error: authError } =
    await supabaseClient.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Tafadhali ingia kwanza.");
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("id, role")
    .eq("id", authData.user.id)
    .single();

  if (error) throw error;

  if (profile.role !== "elder" && profile.role !== "admin") {
    throw new Error("Huna ruhusa ya kusimamia usajili.");
  }

  return profile;
}

// Kuona maombi yanayosubiri
export async function getRegistrationRequests() {
  await verifyElder();

  const { data, error } = await supabaseClient
    .from("members")
    .select("id, user_id, full_name, phone, email, requested_role, status, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuidhinisha usajili kupitia database function salama
export async function approveRegistration(memberId) {
  await verifyElder();

  if (!memberId) {
    throw new Error("Chagua ombi la usajili.");
  }

  const { data, error } = await supabaseClient.rpc(
    "elder_approve_registration",
    { p_member_id: memberId }
  );

  if (error) throw error;

  return data;
}

// Kukataa usajili kupitia database function salama
export async function rejectRegistration(memberId) {
  await verifyElder();

  if (!memberId) {
    throw new Error("Chagua ombi la usajili.");
  }

  const { data, error } = await supabaseClient.rpc(
    "elder_reject_registration",
    { p_member_id: memberId }
  );

  if (error) throw error;

  return data;
}
