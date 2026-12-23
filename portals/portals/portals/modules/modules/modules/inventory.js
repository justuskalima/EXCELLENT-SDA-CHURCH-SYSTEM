
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   CHURCH INVENTORY MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki ruhusa ya Shemasi
async function verifyDeacon() {
  const { data: authData, error: authError } =
    await supabaseClient.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Tafadhali ingia kwanza.");
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (error) throw error;

  if (!["deacon", "admin"].includes(profile.role)) {
    throw new Error("Huna ruhusa ya kusimamia vifaa.");
  }
}

// Kuona orodha ya vifaa
export async function getChurchEquipment() {
  await verifyDeacon();

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kuongeza kifaa
export async function addChurchEquipment(equipment) {
  await verifyDeacon();

  if (!equipment.name || !equipment.quantity) {
    throw new Error("Jaza jina la kifaa na idadi yake.");
  }

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .insert([{
      name: equipment.name,
      quantity: Number(equipment.quantity),
      condition: equipment.condition || "Nzuri",
      notes: equipment.notes || ""
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kusasisha taarifa za kifaa
export async function updateChurchEquipment(id, changes) {
  await verifyDeacon();

  if (!id) throw new Error("Kifaa hakijachaguliwa.");

  const allowed = {};

  if (changes.name !== undefined) allowed.name = changes.name;
  if (changes.quantity !== undefined) {
    allowed.quantity = Number(changes.quantity);
  }
  if (changes.condition !== undefined) {
    allowed.condition = changes.condition;
  }
  if (changes.notes !== undefined) allowed.notes = changes.notes;

  const { data, error } = await supabaseClient
    .from("church_equipment")
    .update(allowed)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}
