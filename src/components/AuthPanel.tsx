"use client";

import { useAccount } from "@/components/account/useAccount";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/account";
import { supabaseEnabled } from "@/lib/supabase";
import { syncProgress } from "@/lib/sync";
import { progressActions, useProgress } from "@/components/lesson/useProgress";

const btn = "btn-primary";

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

  if (!supabaseEnabled || !db)
    return (
      <div className="card p-5">
        <button type="button" disabled className={btn}>เข้าสู่ระบบด้วย Google</button>
        <p className="mt-3 text-ink-soft">ระบบบัญชียังไม่ได้ตั้งค่า</p>
      </div>
    );
  if (session === undefined) return <p className="text-ink-soft" role="status">กำลังเช็คการเข้าสู่ระบบ</p>;
  if (session) return <p className="text-ink-soft" role="status">{msg || "เข้าสู่ระบบแล้ว กำลังพาไปหน้าที่เปิดไว้"}</p>;
  return (
    <div className="card p-5">
      <button type="button" className={btn} onClick={() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/login?next=${encodeURIComponent(next)}` } })}>เข้าสู่ระบบด้วย Google</button>
      <p className="mt-3 text-ink-soft">ความคืบหน้าในเครื่องนี้จะย้ายขึ้นบัญชีให้เอง ผู้ดูแลเว็บเห็นผลควิซของคุณ เพื่อนเห็นแค่จำนวนหัวข้อที่เรียนจบ ซึ่งซ่อนได้ในหน้าตั้งค่า</p>
    </div>
  );
}
