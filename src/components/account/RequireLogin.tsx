"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseEnabled } from "@/lib/supabase";
import { useAccount } from "./useAccount";

// ไม่มีค่า Supabase ใน .env.local: ตอน dev เปิดดูได้เลย ตอน production ต้องตั้งค่าก่อน
const devBypass = !supabaseEnabled && process.env.NODE_ENV === "development";

/** หน้าที่ต้องล็อกอิน: ยังไม่ล็อกอินพาไป /login แล้วกลับมาหน้าเดิม */
export function RequireLogin({ children }: { children: React.ReactNode }) {
  const { session } = useAccount();
  const router = useRouter();
  const out = supabaseEnabled && session === null;
  useEffect(() => {
    if (out) router.replace(`/login?next=${encodeURIComponent(location.pathname + location.search + location.hash)}`);
  }, [out, router]);

  if (devBypass) return children;
  if (!supabaseEnabled) return <p className="card p-5 text-ink-soft">ระบบเข้าสู่ระบบยังไม่ได้ตั้งค่า</p>;
  if (!session) return <p role="status" className="text-ink-soft">{out ? "ต้องเข้าสู่ระบบก่อน กำลังพาไปหน้าเข้าสู่ระบบ" : "กำลังเช็คการเข้าสู่ระบบ"}</p>;
  return children;
}
