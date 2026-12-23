
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   LOGIN MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

// Kuingia kwenye akaunti
export async function loginUser(email, password) {
  if (!email || !password) {
    throw new Error("Tafadhali jaza Email na Password.");
  }

  const { data, error } = await supabaseClient.auth
    .signInWithPassword({
      email: email.trim(),
      password
    });

  if (error) throw error;

  return data;
}

// Kutoka kwenye akaunti
export async function logoutUser() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) throw error;

  return true;
}

// Kusahau password
export async function resetUserPassword(email) {
  if (!email) {
    throw new Error("Ingiza Email yako kwanza.");
  }

  const { error } = await supabaseClient.auth
    .resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });

  if (error) throw error;

  return true;
}
