"use client";

import { ProgressLine } from "@/components/ProgressLine";
import { useEffect, useState } from "react";
import { topics } from "@/content/topics";
import { useSession } from "@/components/AuthPanel";
import { supabaseEnabled } from "@/lib/supabase";

const total = topics.reduce((n, t) => n + t.sections.length, 0);
interface Row { user_id: string; display_name: string; completed_sections: number }

export function FriendsList() {
  const { db, session } = useSession();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (!db || !session) return;
    db.rpc("friend_progress").then(({ data, error }) => (error ? setErr(true) : setRows((data ?? []) as Row[])));
  }, [db, session]);

  if (!supabaseEnabled) return <p className="card p-5 text-ink-soft">ยังไม่เปิดใช้งาน ต้องมีระบบบัญชีก่อนถึงจะเห็นความคืบหน้าของเพื่อน</p>;
  if (session === undefined) return <p className="text-ink-soft" role="status">กำลังโหลด</p>;
  if (!session) return <p className="card p-5">ต้องเข้าสู่ระบบก่อนถึงจะดูได้ <a href="/login" className="font-semibold underline">ไปหน้าเข้าสู่ระบบ</a></p>;
  if (err) return <p className="card p-5" role="alert">โหลดไม่ได้ ลองรีเฟรชหน้า</p>;
  if (!rows) return <p className="text-ink-soft" role="status">กำลังโหลด</p>;
  return (
    <ul className="divide-y divide-hair border-y border-hair">
      {rows.map((r) => (
        <li key={r.user_id} className="flex items-center gap-4 px-4 py-3">
          <span className="w-40 min-w-0 truncate font-medium">{r.display_name}</span>
          <ProgressLine value={Number(r.completed_sections)} max={total} label={`${r.display_name} เรียนจบ`} className="flex-1" />
          <span className="w-20 text-right tabular-nums">{Number(r.completed_sections)}/{total}</span>
        </li>
      ))}
      {rows.length === 0 && <li className="px-4 py-6 text-center text-ink-soft">ยังไม่มีเพื่อนที่เปิดให้ดู</li>}
    </ul>
  );
}
