"use client";

/* eslint-disable @next/next/no-img-element -- รูปจาก Supabase Storage ขนาดเล็ก ไม่ต้องผ่าน image optimizer */

import { useEffect, useState } from "react";
import Link from "next/link";
import { skillPrefix, topics } from "@/content/topics";
import { useSession } from "@/components/AuthPanel";
import { useProgress } from "@/components/lesson/useProgress";
import { accuracyPercent, learnedPercent } from "@/lib/progress";

const btn = "min-h-11 rounded-xl border-[1.5px] border-line px-4 font-semibold enabled:hover:bg-accent-soft disabled:opacity-60";
const MAX_BYTES = 256 * 1024;

export function ProfileView() {
  const { db, session } = useSession();
  const { ready, progress } = useProgress();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const uid = session?.user.id;

  useEffect(() => {
    if (!db || !uid) return;
    db.from("profiles").select("display_name").eq("id", uid).single().then(({ data }) => { if (data) { setName(data.display_name); setSaved(data.display_name); } });
    db.storage.from("avatars").list(uid).then(({ data }) => { if (data?.some((f) => f.name === "avatar")) setAvatar(db.storage.from("avatars").getPublicUrl(`${uid}/avatar`).data.publicUrl + `?t=${Date.now()}`); });
  }, [db, uid]);

  const saveName = async () => {
    const v = name.trim();
    if (!db || !uid || v.length < 1 || v.length > 40) return setMsg("ชื่อต้องยาว 1-40 ตัวอักษร");
    const r = await db.from("profiles").update({ display_name: v }).eq("id", uid);
    if (r.error) return setMsg("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง");
    setName(v); setSaved(v); setMsg("บันทึกชื่อแล้ว");
  };
  const upload = async (f: File | undefined) => {
    if (!db || !uid || !f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setMsg("ใช้ไฟล์ JPG, PNG หรือ WebP");
    if (f.size > MAX_BYTES) return setMsg("รูปใหญ่เกิน 256 KB");
    const r = await db.storage.from("avatars").upload(`${uid}/avatar`, f, { upsert: true, contentType: f.type });
    if (r.error) return setMsg("อัปโหลดไม่สำเร็จ ลองใหม่อีกครั้ง");
    setAvatar(db.storage.from("avatars").getPublicUrl(`${uid}/avatar`).data.publicUrl + `?t=${Date.now()}`);
    setMsg("เปลี่ยนรูปแล้ว");
  };

  const done = progress.done();
  const all = topics.flatMap((t) => t.sections.map((s) => s.id));
  const overall = learnedPercent(done, all);
  const acc = accuracyPercent(progress.accuracy());
  const weak = progress.weakest(5);
  const shownName = saved || "ผู้เรียน";

  return (
    <div className="space-y-8">
      <section className="card p-5" aria-labelledby="me-h">
        <h2 id="me-h" className="sr-only">ข้อมูลของฉัน</h2>
        {!db || !session ? (
          <p className="text-ink-soft">{db ? "ยังไม่ได้เข้าสู่ระบบ" : "ยังไม่เปิดใช้งานระบบบัญชี"} ชื่อ อีเมล และรูปจะแสดงที่นี่หลังเข้าสู่ระบบ ส่วนความคืบหน้าข้างล่างนับจากเบราว์เซอร์เครื่องนี้ <Link href="/login" className="font-semibold underline">ไปหน้าเข้าสู่ระบบ</Link></p>
        ) : (
          <div className="flex flex-wrap items-start gap-6">
            <div className="flex flex-col items-center gap-2">
              {avatar
                ? <img src={avatar} alt={`รูปของ ${shownName}`} className="size-24 rounded-full border-[1.5px] border-line object-cover" />
                : <span aria-hidden className="grid size-24 place-items-center rounded-full border-[1.5px] border-line bg-accent-soft font-display text-4xl font-bold">{shownName.slice(0, 1)}</span>}
              <label className={`${btn} inline-flex cursor-pointer items-center text-sm`}>เปลี่ยนรูป<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></label>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <label htmlFor="dn" className="text-sm text-ink-soft">ชื่อที่แสดง</label>
                <div className="mt-1 flex flex-wrap gap-2">
                  <input id="dn" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-card px-3" />
                  <button type="button" className={btn} disabled={name.trim() === saved} onClick={saveName}>บันทึก</button>
                </div>
              </div>
              <div><p className="text-sm text-ink-soft">อีเมล</p><p className="mt-1 break-all">{session.user.email}</p></div>
            </div>
          </div>
        )}
        {msg && <p role="status" className="mt-4 text-ink-soft">{msg}</p>}
      </section>

      <section aria-labelledby="dash-h">
        <h2 id="dash-h" className="font-display text-3xl font-bold">ความคืบหน้า</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {[["เรียนจบ", ready && overall !== null ? `${done.size}/${all.length} หัวข้อ (${overall}%)` : "-"], ["ความแม่นควิซ", ready && acc !== null ? `${acc}%` : "ยังไม่ได้ทำควิซ"]].map(([l, v]) => (
            <div key={l} className="rounded-xl border-[1.5px] border-line bg-card px-4 py-3"><dt className="text-sm text-ink-soft">{l}</dt><dd className="font-mono text-xl font-bold">{v}</dd></div>
          ))}
        </dl>
        <ul className="card mt-4 divide-y divide-faint">
          {topics.filter((t) => t.ready).map((t) => {
            const ids = t.sections.map((s) => s.id);
            const l = ready ? learnedPercent(done, ids) ?? 0 : 0;
            const a = ready ? accuracyPercent(progress.accuracy(skillPrefix[t.id])) : null;
            return (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                <Link href={`/learn/${t.id}`} className="w-36 font-medium underline decoration-accent decoration-2 underline-offset-4">{t.titleTh}</Link>
                <progress className="h-2 min-w-32 flex-1 accent-[var(--accent)]" value={l} max={100} aria-label={`${t.titleTh} เรียนแล้ว`} />
                <span className="w-24 text-right text-sm tabular-nums">เรียน {l}%</span>
                <span className="w-24 text-right text-sm tabular-nums text-ink-soft">{a === null ? "ยังไม่ทำควิซ" : `แม่น ${a}%`}</span>
              </li>
            );
          })}
        </ul>
        {ready && weak.length > 0 && <p className="mt-4 text-ink-soft">จุดที่ควรซ่อม: <span className="font-mono">{weak.join(", ")}</span></p>}
      </section>
    </div>
  );
}
