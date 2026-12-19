"use client";

import { useRef, useState } from "react";
import { confirmMatches } from "@/lib/account";
import { PROGRESS_KEY } from "@/lib/progress";
import { useAccount } from "./useAccount";

/** ลบบัญชีตัวเอง: พิมพ์ชื่อให้ตรงก่อน ลบรูปผ่าน Storage แล้วให้ฐานข้อมูลลบที่เหลือ (ภาพ 09.3) */
export function DeleteAccount({ name }: { name: string }) {
  const { db, session } = useAccount();
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ok = confirmMatches(typed, name);

  const remove = async () => {
    if (!db || !session || !ok) return;
    setBusy(true); setError("");
    // ไม่มีรูปก็ไม่เป็นไร remove คืนรายการว่าง
    await db.storage.from("avatars").remove([`${session.user.id}/avatar`]);
    const r = await db.rpc("delete_my_account", { confirm: typed });
    if (r.error) { setBusy(false); return setError("ลบไม่สำเร็จ ลองใหม่อีกครั้ง"); }
    // ความคืบหน้าในเครื่องนี้ต้องหายด้วย ไม่งั้นล็อกอินใหม่จะถูกซิงก์กลับขึ้นไป
    try { localStorage.removeItem(PROGRESS_KEY); } catch { /* storage ถูกบล็อกก็ไม่มีอะไรให้ลบ */ }
    await db.auth.signOut();
    // โหลดหน้าใหม่ทั้งหน้า ให้ที่เก็บในหน่วยความจำ (progress, account) เริ่มใหม่
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- ต้องโหลดใหม่ทั้งหน้าจริง ๆ
    window.location.assign("/");
  };
  const close = () => { ref.current?.close(); setTyped(""); setError(""); };

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="btn border-pink-text font-display font-semibold text-pink-text">ลบบัญชี</button>
      <dialog ref={ref} aria-labelledby="del-h" onClose={close}
        className="m-auto w-[480px] rounded-[28px] bg-card p-9 text-ink shadow-2xl backdrop:bg-on-shape/50">
        <form onSubmit={(e) => { e.preventDefault(); void remove(); }}>
          <h2 id="del-h" className="text-3xl">ลบบัญชีนี้ใช่ไหม</h2>
          <p className="mt-3 text-ink-soft">ชื่อ รูป ความคืบหน้า และผลควิซจะหายทั้งหมด กู้คืนไม่ได้ ส่วนบัญชี Google ของคุณไม่เปลี่ยน</p>
          <label htmlFor="del-name" className="mt-7 block font-display font-semibold">พิมพ์ <span className="text-pink-text">{name}</span> เพื่อยืนยัน</label>
          <input id="del-name" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className="field mt-2 h-14 w-full text-lg focus:border-pink-text" />
          {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={close} className="btn">ยกเลิก</button>
            <button disabled={!ok || busy} className="btn border-transparent bg-pink-text font-display font-semibold text-on-green-text disabled:cursor-not-allowed disabled:opacity-45">{busy ? "กำลังลบ" : "ลบบัญชี"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
