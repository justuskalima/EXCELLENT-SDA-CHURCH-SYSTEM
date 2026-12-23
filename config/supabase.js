
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   SUPABASE CONFIGURATION
   ===================================== */

// Weka Project URL ya Supabase yako
const SUPABASE_URL = "https://vdshmttfvyegkpmsjyac.supabase.co/rest/v1/";

// Weka Publishable Key au anon key ya Supabase
const SUPABASE_KEY = "sb_publishable__ESiJgUTcVyLWLbX3v8tPA_oOOOzmnv";

// Hakikisha Supabase library imepakuliwa
if (!window.supabase) {
  throw new Error("Supabase library haijapatikana.");
}

// Unganisha na Supabase
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Ruhusu modules nyingine kutumia connection hii
export { supabaseClient };
