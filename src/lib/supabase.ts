import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** ไม่มีค่าใน .env.local = ระบบบัญชียังปิด เว็บทำงานด้วย localStorage ตามเดิม */
export const supabaseEnabled = Boolean(url && key);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  return (client ??= createClient(url!, key!));
}
