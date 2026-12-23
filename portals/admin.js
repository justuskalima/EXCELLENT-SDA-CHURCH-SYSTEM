
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   ADMIN PORTAL MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki kama mtumiaji ni Admin
export async function verifyAdmin() {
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

  if (profile.role !== "admin") {
    throw new Error("Huna ruhusa ya kufungua Admin Portal.");
  }

  return profile;
}

// Pata orodha ya watumiaji
export async function getSystemMembers() {
  await verifyAdmin();

  const { data, error } = await supabaseClient
    .from("members")
    .select("id, user_id, full_name, phone, email, status, requested_role, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Pata idadi ya watumiaji
export async function getSystemOverview() {
  const members = await getSystemMembers();

  return {
    totalMembers: members.length,
    pending: members.filter(
      member => member.status === "pending"
    ).length,
    active: members.filter(
      member => member.status === "active"
    ).length,
    members
  };
}

// Tafuta mtumiaji
export async function searchSystemMembers(searchText) {
  const members = await getSystemMembers();

  const search = (searchText || "").trim().toLowerCase();

  if (!search) return members;

  return members.filter(member =>
    (member.full_name || "").toLowerCase().includes(search) ||
    (member.phone || "").includes(search) ||
    (member.email || "").toLowerCase().includes(search)
  );
}
