
/* =====================================
   EXCELLENT SDA CHURCH SYSTEM
   SUPABASE CONFIGURATION
   ===================================== */

import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL =
  "https://vdshmttfvyegkpmsjyac.supabase.co";

const SUPABASE_KEY =
  "sb_publishable__ESiJgUTcVyLWLbX3v8tPA_oOOOzmnv";

export const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
