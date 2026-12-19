"use client";

import { useEffect, useState } from "react";
import { topics } from "@/content/topics";
import { useAccount } from "@/components/account/useAccount";
import { skillName } from "@/lib/quiz/skillLabels";
import { summarizeStudents, type StudentRow } from "@/lib/sync";

const total = topics.reduce((n, t) => n + t.sections.length, 0);

/** ตารางผู้ดูแล (ภาพ 11) RLS ให้ admin เห็นทุกแถว คนอื่นไม่ได้โหลดอะไรเลย */
export function AdminTable() {
  const { db, profile } = useAccount();
  const admin = profile?.role === "admin";
  const [rows, setRows] = useState<StudentRow[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!db || !admin) return;
    Promise.all([db.from("profiles").select("id, display_name, role"), db.from("section_progress").select("user_id, section_id"), db.from("quiz_attempts").select("user_id, skill, is_correct")])
      .then(([p, s, a]) => (p.error || s.error || a.error ? setError(true) : setRows(summarizeStudents(p.data, s.data, a.data, total))));
  }, [db, admin]);

  if (profile === undefined) return <p className="mt-10 text-ink-soft" role="status">กำลังโหลด</p>;
  if (!admin) return <p className="mt-10 text-ink-soft">หน้านี้สำหรับผู้ดูแลเท่านั้น</p>;
  return (
    <>
      <h1 className="mt-10 text-6xl">ผู้ดูแล</h1>
      <p className="mt-3 text-lg text-ink-soft">ความคืบหน้าและความแม่นของทุกคน แท็บนี้เห็นเฉพาะบัญชีผู้ดูแล</p>
      {error ? <p className="mt-8" role="alert">โหลดไม่ได้ ลองรีเฟรชหน้า</p>
        : !rows ? <p className="mt-8 text-ink-soft" role="status">กำลังโหลด</p>
        : (
          <table className="mt-8 w-full tabular-nums">
            <thead><tr className="border-b border-ink text-left font-display text-sm text-ink-soft">
              {["ชื่อ", "เรียนจบ", "ตอบแล้ว", "แม่น", "พลาดบ่อยสุด"].map((h) => <th key={h} scope="col" className="px-3 pb-3 font-semibold">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-hair border-b border-hair">
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className={`px-3 py-4 text-left font-display font-semibold ${r.name ? "" : "font-normal text-ink-soft"}`}>{r.name ?? "ยังไม่ตั้งชื่อ"}{r.isAdmin && <span className="ml-2 text-xs font-normal text-ink-soft">ผู้ดูแล</span>}</th>
                  <td className="px-3 py-4">{r.done} ({r.percent}%)</td>
                  <td className="px-3 py-4">{r.answered}</td>
                  <td className="px-3 py-4">{r.accuracy === null ? "-" : `${r.accuracy}%`}</td>
                  <td className="px-3 py-4">{r.weakest ? skillName(r.weakest, true) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </>
  );
}
