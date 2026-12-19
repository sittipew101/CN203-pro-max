"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/account/Avatar";
import { useAccount } from "@/components/account/useAccount";
import { ProgressLine } from "@/components/ProgressLine";
import { topics } from "@/content/topics";

const total = topics.reduce((n, t) => n + t.sections.length, 0);
interface Row { user_id: string; display_name: string; completed_sections: number }

/** รายชื่อเพื่อน (ภาพ 10) friend_progress คืนเฉพาะคนที่ตั้งชื่อแล้วและเปิดให้เห็น */
export function FriendsList() {
  const { db, session } = useAccount();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (!db || !session) return;
    db.rpc("friend_progress").then(({ data, error }) => (error ? setErr(true) : setRows(((data ?? []) as Row[]).sort((a, b) => b.completed_sections - a.completed_sections))));
  }, [db, session]);

  if (err) return <p className="mt-8" role="alert">โหลดไม่ได้ ลองรีเฟรชหน้า</p>;
  if (!rows) return <p className="mt-8 text-ink-soft" role="status">กำลังโหลด</p>;
  return (
    <ul className="mt-8 divide-y divide-hair border-y border-hair">
      {rows.map((r, i) => {
        const n = Number(r.completed_sections);
        const me = r.user_id === session?.user.id;
        return (
          <li key={r.user_id} className="flex items-center gap-8 py-4">
            <Avatar name={r.display_name} url={null} size={48} className={i % 2 ? "" : "bg-pink-soft! text-pink-text!"} />
            <span className="w-40 min-w-0 truncate font-display font-semibold">{r.display_name}{me && " (คุณ)"}</span>
            <ProgressLine value={n} max={total} label={`${r.display_name} เรียนจบ`} className="flex-1" />
            <span className="w-28 text-right tabular-nums">{n}/{total} หัวข้อ</span>
          </li>
        );
      })}
      {rows.length === 0 && <li className="py-8 text-center text-ink-soft">ยังไม่มีเพื่อนที่เปิดให้ดู</li>}
    </ul>
  );
}
