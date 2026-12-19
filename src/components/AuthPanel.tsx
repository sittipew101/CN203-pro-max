"use client";

import { useAccount } from "@/components/account/useAccount";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/account";
import { supabaseEnabled } from "@/lib/supabase";
import { syncProgress } from "@/lib/sync";
import { progressActions, useProgress } from "@/components/lesson/useProgress";

/** ใช้ที่เก็บเดียวกับ useAccount จะได้ไม่มีตัวฟังสถานะล็อกอินซ้อนกันหลายตัว */
export function useSession() {
  const { db, session } = useAccount();
  return { db, session };
}

/** ล็อกอินด้วย Google แล้วกลับมาที่นี่ ย้ายความคืบหน้าในเครื่องขึ้นบัญชีเอง แล้วพาไปหน้าที่ตั้งใจเปิด */
export function AuthPanel() {
  const { db, session } = useSession();
  const { ready, progress } = useProgress();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [msg, setMsg] = useState("");
  const uid = session?.user.id;

  useEffect(() => {
    if (!db || !uid || !ready) return;
    let live = true;
    // ส่งเฉพาะที่ฐานข้อมูลยังไม่มี กดซ้ำหรือเข้าซ้ำก็ไม่เพิ่มแถวซ้ำ
    syncProgress(db, progress)
      .then(() => { progressActions.refresh(); if (live) router.replace(next); })
      .catch(() => live && setMsg("ย้ายความคืบหน้าขึ้นบัญชีไม่สำเร็จ ลองรีเฟรชหน้านี้"));
    return () => { live = false; };
  }, [db, uid, ready, progress, router, next]);

  const google = (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" /></svg>
  );
  const big = "btn-primary h-15 w-[340px] text-lg";
  if (!supabaseEnabled || !db)
    return (
      <div className="flex flex-col items-center">
        <button type="button" disabled className={big}>{google}เข้าสู่ระบบด้วย Google</button>
        <p className="mt-3 text-ink-soft">ระบบบัญชียังไม่ได้ตั้งค่า</p>
      </div>
    );
  if (session === undefined) return <p className="text-ink-soft" role="status">กำลังเช็คการเข้าสู่ระบบ</p>;
  if (session) return <p className="text-ink-soft" role="status">{msg || "เข้าสู่ระบบแล้ว กำลังพาไปหน้าที่เปิดไว้"}</p>;
  return (
    <button type="button" className={big} onClick={() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/login?next=${encodeURIComponent(next)}` } })}>{google}เข้าสู่ระบบด้วย Google</button>
  );
}
