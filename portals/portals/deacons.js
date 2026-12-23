
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   DEACONS PORTAL MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki ruhusa ya Shemasi
export async function verifyDeacon() {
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

  if (profile.role !== "deacon" && profile.role !== "admin") {
    throw new Error("Huna ruhusa ya kufungua Deacons Portal.");
  }

  return profile;
}

// Orodha ya vifaa vya kanisa
export async function getChurchEquipment() {
  await verifyDeacon();

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuongeza kifaa kipya
export async function addChurchEquipment({
  name,
  quantity,
  condition,
  description
}) {
  await verifyDeacon();

  if (!name?.trim() || !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1) {
    throw new Error("Weka jina na idadi sahihi ya kifaa.");
  }

  const allowedConditions = [
    "good",
    "needs_repair",
    "damaged"
  ];

  if (!allowedConditions.includes(condition)) {
    throw new Error("Chagua hali sahihi ya kifaa.");
  }

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .insert({
      name: name.trim(),
      quantity: Number(quantity),
      condition,
      description: description?.trim() || ""
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kusasisha taarifa za kifaa
export async function updateChurchEquipment(
  equipmentId,
  updates
) {
  await verifyDeacon();

  const allowedFields = [
    "name",
    "quantity",
    "condition",
    "description"
  ];

  const safeUpdates = {};

  for (const field of allowedFields) {
    if (Object.hasOwn(updates, field)) {
      safeUpdates[field] = updates[field];
    }
  }

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("Hakuna taarifa mpya za kuhifadhi.");
  }

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .update(safeUpdates)
    .eq("id", equipmentId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kuona matangazo ya kanisa
export async function getChurchAnnouncements() {
  await verifyDeacon();

  const { data, error } = await supabaseClient
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}
