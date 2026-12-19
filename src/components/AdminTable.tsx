"use client";

import { useEffect, useState } from "react";
import { topics } from "@/content/topics";
import { useSession } from "@/components/AuthPanel";
import { supabaseEnabled } from "@/lib/supabase";
import { summarizeStudents, type StudentRow } from "@/lib/sync";

const total = topics.reduce((n, t) => n + t.sections.length, 0);

export function AdminTable() {
  const { db, session } = useSession();
  const [rows, setRows] = useState<StudentRow[] | null>(null);
  const [state, setState] = useState<"loading" | "denied" | "error" | "ok">("loading");
  useEffect(() => {
    if (!db || !session) return;
    (async () => {
      // RLS ให้ admin เท่านั้นที่เห็นของคนอื่น คนทั่วไปจะได้แถวของตัวเองแถวเดียว จึงเช็ค role ตรง ๆ
      const me = await db.from("profiles").select("role").eq("id", session.user.id).single();
      if (me.error) return setState("error");
      if (me.data.role !== "admin") return setState("denied");
      const [p, s, a] = await Promise.all([db.from("profiles").select("id, display_name, role"), db.from("section_progress").select("user_id, section_id"), db.from("quiz_attempts").select("user_id, skill, is_correct")]);
      if (p.error || s.error || a.error) return setState("error");
      setRows(summarizeStudents(p.data, s.data, a.data, total));
      setState("ok");
    })();
  }, [db, session]);

  if (!supabaseEnabled) return <p className="card p-5 text-ink-soft">ยังไม่เปิดใช้งาน หน้านี้ใช้ได้หลังตั้งค่าระบบบัญชีและตั้งตัวเองเป็น admin (ดู docs/DEPLOY.md)</p>;
  if (session === undefined) return <p className="text-ink-soft" role="status">กำลังโหลด</p>;
  if (!session) return <p className="card p-5">ต้องเข้าสู่ระบบก่อน <a href="/login" className="font-semibold underline">ไปหน้าเข้าสู่ระบบ</a></p>;
  if (state === "denied") return <p className="card p-5">บัญชีนี้ไม่ใช่ admin</p>;
  if (state === "error") return <p className="card p-5" role="alert">โหลดไม่ได้ ลองรีเฟรชหน้า</p>;
  if (!rows) return <p className="text-ink-soft" role="status">กำลังโหลด</p>;
  return (
    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label="ความคืบหน้าของทุกคน">
      <table className="w-full min-w-[40rem] tabular-nums">
        <thead><tr className="border-b-[1.5px] border-line text-left"><th scope="col" className="px-4 py-3">ชื่อ</th><th scope="col" className="px-2 py-3">เรียนจบ</th><th scope="col" className="px-2 py-3">ตอบแล้ว</th><th scope="col" className="px-2 py-3">แม่น</th><th scope="col" className="px-4 py-3">พลาดบ่อยสุด</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-faint">
              <td className="px-4 py-2">{r.name}{r.isAdmin && <span className="ml-2 text-xs text-ink-soft">admin</span>}</td>
              <td className="px-2 py-2">{r.done}/{total} ({r.percent}%)</td>
              <td className="px-2 py-2">{r.answered}</td>
              <td className="px-2 py-2">{r.accuracy === null ? "-" : `${r.accuracy}%`}</td>
              <td className="px-4 py-2 font-mono text-sm">{r.weakest ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
