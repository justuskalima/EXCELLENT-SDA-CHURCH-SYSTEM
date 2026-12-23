
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   ACCOUNT MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// GET CURRENT USER
export async function getCurrentUser() {
  const { data, error } =
    await supabaseClient.auth.getUser();

  if (error) throw error;

  return data.user;
}

// GET USER PROFILE
export async function getUserProfile(userId) {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data;
}

// UPDATE ALLOWED PROFILE DETAILS
export async function updateUserProfile({
  userId,
  fullName
}) {
  if (!fullName || !fullName.trim()) {
    throw new Error("Jina halipaswi kuwa tupu.");
  }

  const { data, error } = await supabaseClient
    .from("profiles")
    .update({
      full_name: fullName.trim()
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// CHANGE PASSWORD
export async function changeUserPassword(newPassword) {
  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password mpya iwe na angalau herufi 8.");
  }

  const { data, error } =
    await supabaseClient.auth.updateUser({
      password: newPassword
    });

  if (error) throw error;

  return data;
}
