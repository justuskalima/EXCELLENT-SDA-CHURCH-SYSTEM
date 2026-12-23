
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   ANNOUNCEMENTS MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Hakiki Admin au Mzee wa Kanisa
async function verifyAnnouncementPermission() {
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

  if (!["admin", "elder"].includes(profile.role)) {
    throw new Error("Huna ruhusa ya kutuma matangazo.");
  }

  return profile;
}

// Kutuma tangazo
export async function createAnnouncement(title, message) {
  const profile = await verifyAnnouncementPermission();

  if (!title?.trim() || !message?.trim()) {
    throw new Error("Jaza kichwa na ujumbe wa tangazo.");
  }

  const { data, error } = await supabaseClient
    .from("announcements")
    .insert({
      title: title.trim(),
      message: message.trim(),
      created_by: profile.id
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Kuona matangazo yote yanayoruhusiwa
export async function getAnnouncements() {
  const { data, error } = await supabaseClient
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Kufuta tangazo
export async function deleteAnnouncement(announcementId) {
  await verifyAnnouncementPermission();

  if (!announcementId) {
    throw new Error("Chagua tangazo kwanza.");
  }

  const { error } = await supabaseClient
    .from("announcements")
    .delete()
    .eq("id", announcementId);

  if (error) throw error;

  return true;
}
