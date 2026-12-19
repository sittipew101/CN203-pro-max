"use client";

import { useEffect, useRef, useState } from "react";
import { cleanName, NAME_MAX, nameLength } from "@/lib/account";
import { Avatar } from "./Avatar";
import { accountActions, useAccount } from "./useAccount";

/** ล็อกอินแล้วแต่ยังไม่ตั้งชื่อ: ป๊อปอัปบังทั้งหน้า ปิดไม่ได้จนกว่าจะตั้ง (ภาพ 06.1) */
export function NamePrompt() {
  const { db, session, profile } = useAccount();
  const open = !!(db && session && profile && profile.name === null);
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);

  if (!open) return null;
  const save = async () => {
    const c = cleanName(text);
    if (!c.ok) return setError(c.error);
    setBusy(true); setError("");
    const r = await db.from("profiles").update({ display_name: c.name }).eq("id", session.user.id);
    setBusy(false);
    if (r.error) return setError("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง");
    accountActions.patchProfile({ name: c.name });
  };
  const preview = text.trim() || null;
  return (
    <dialog ref={ref} aria-labelledby="name-h" onCancel={(e) => e.preventDefault()}
      className="m-auto w-[460px] rounded-[28px] bg-card p-9 text-ink shadow-2xl backdrop:bg-on-shape/50">
      <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="flex flex-col items-center text-center">
        <Avatar name={preview} url={null} size={84} />
        <h2 id="name-h" className="mt-4 text-3xl">อยากให้เรียกว่าอะไร</h2>
        <p className="mt-1 text-ink-soft">เปลี่ยนทีหลังได้ในโปรไฟล์</p>
        <div className="mt-8 w-full text-left">
          <div className="flex justify-between"><label htmlFor="first-name" className="font-display font-semibold">ชื่อในเว็บ</label><span className="text-ink-soft tabular-nums">{nameLength(text)}/{NAME_MAX}</span></div>
          <input id="first-name" autoFocus autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "first-name-err" : undefined}
            className="field mt-2 h-14 w-full text-lg focus:border-green-text" />
          {error && <p id="first-name-err" role="alert" className="mt-2 text-bad">{error}</p>}
        </div>
        <button disabled={busy} className="btn-primary mt-8 h-14 w-full text-lg">ใช้ชื่อนี้</button>
      </form>
    </dialog>
  );
}
