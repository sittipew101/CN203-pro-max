"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";
import { syncProgress } from "@/lib/sync";
import { progressActions, useProgress } from "@/components/lesson/useProgress";

const btn = "min-h-11 rounded-xl border-[1.5px] border-line px-4 font-semibold enabled:hover:bg-accent-soft disabled:opacity-60";

export function useSession() {
  const db = getSupabase();
  const [session, setSession] = useState<Session | null | undefined>(db ? undefined : null);
  useEffect(() => {
    if (!db) return;
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [db]);
  return { db, session };
}

export function AuthPanel() {
  const { db, session } = useSession();
  const { progress } = useProgress();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!supabaseEnabled || !db)
    return (
      <div className="card p-5">
        <button type="button" disabled className={btn}>เข้าสู่ระบบด้วย Google</button>
        <p className="mt-3 text-ink-soft">ยังไม่เปิดใช้งาน ตอนนี้ความคืบหน้าเก็บในเบราว์เซอร์เครื่องนี้ ทุกบทเรียนใช้ได้ตามปกติ</p>
      </div>
    );
  if (session === undefined) return <p className="text-ink-soft" role="status">กำลังเช็คการเข้าสู่ระบบ</p>;
  if (!session)
    return (
      <div className="card p-5">
        <button type="button" className={btn} onClick={() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/login` } })}>เข้าสู่ระบบด้วย Google</button>
        <p className="mt-3 text-ink-soft">เข้าแล้วความคืบหน้าในเครื่องนี้จะย้ายขึ้นบัญชีให้ ผู้ดูแลเว็บเห็นผลควิซของคุณ เพื่อนเห็นแค่จำนวนหัวข้อที่เรียนจบ ซึ่งซ่อนได้</p>
      </div>
    );
  const sync = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await syncProgress(db, progress);
      progressActions.refresh();
      setMsg(`ย้ายขึ้นบัญชีแล้ว ${r.pushedSections} หัวข้อ ${r.pushedAnswers} คำตอบ`);
    } catch { setMsg("ย้ายไม่สำเร็จ ลองใหม่อีกครั้ง"); }
    setBusy(false);
  };
  return (
    <div className="card space-y-3 p-5">
      <p>เข้าสู่ระบบแล้ว</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} className={btn} onClick={sync}>ซิงก์ความคืบหน้า</button>
        <button type="button" className={btn} onClick={() => db.auth.signOut()}>ออกจากระบบ</button>
      </div>
      {msg && <p role="status" className="text-ink-soft">{msg}</p>}
    </div>
  );
}
