
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   REGISTRATION MODULE
   ===================================== */

import { supabaseClient } from "../config/supabase.js";

export async function registerUser({
  fullName,
  phone,
  email,
  password,
  requestedRole
}) {
  // Hakiki taarifa
  if (!fullName || !phone || !email || !password || !requestedRole) {
    throw new Error("Tafadhali jaza sehemu zote.");
  }

  if (password.length < 8) {
    throw new Error("Password iwe na herufi au namba zisizopungua 8.");
  }

  const allowedRoles = ["member", "elder", "deacon"];

  if (!allowedRoles.includes(requestedRole)) {
    throw new Error("Aina ya usajili haijaruhusiwa.");
  }

  // Sajili mtumiaji Supabase Auth
  const { data, error } = await supabaseClient.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        phone: phone.trim(),
        requested_role: requestedRole
      }
    }
  });

  if (error) {
    throw error;
  }

  return {
    user: data.user,
    session: data.session,
    message: data.session
      ? "Usajili umepokelewa. Subiri idhini ya mzee wa kanisa."
      : "Angalia email yako kuthibitisha usajili."
  };
}
