"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProgressLine } from "@/components/ProgressLine";
import { skillPrefix, topics } from "@/content/topics";
import { useProgress } from "@/components/lesson/useProgress";
import { cleanName, NAME_MAX, nameLength } from "@/lib/account";
import { quizHref } from "@/lib/chapter";
import { accuracyPercent, learnedPercent } from "@/lib/progress";
import { getReduceMotion, getThemeMode, setReduceMotion, setThemeMode, type ThemeMode } from "@/lib/theme";
import { SKILL_LABEL as avlSkills } from "@/lib/quiz/avlQuiz";
import { SKILL_LABEL as btreeSkills } from "@/lib/quiz/btreeQuiz";
import { SKILL_LABEL as graphSkills } from "@/lib/quiz/graphQuiz";
import { SKILL_LABEL as hashSkills } from "@/lib/quiz/hashQuiz";
import { SKILL_LABEL as heapSkills } from "@/lib/quiz/heapQuiz";
import { SKILL_LABEL as sortSkills } from "@/lib/quiz/sortQuiz";
import { SKILL_LABEL as t234Skills } from "@/lib/quiz/t234Quiz";
import { Avatar } from "./Avatar";
import { DeleteAccount } from "./DeleteAccount";
import { Switch } from "./Switch";
import { accountActions, useAccount } from "./useAccount";

const skillLabel: Record<string, string> = { ...heapSkills, ...sortSkills, ...avlSkills, ...t234Skills, ...btreeSkills, ...hashSkills, ...graphSkills };
const PANELS = [["progress", "ความคืบหน้า"], ["account", "ชื่อและอีเมล"], ["settings", "ตั้งค่า"]] as const;
type Panel = (typeof PANELS)[number][0];
const MAX_BYTES = 256 * 1024;

export function ProfilePage() {
  const { db, session, profile, avatarUrl } = useAccount();
  const q = useSearchParams().get("tab");
  const panel: Panel = PANELS.some(([id]) => id === q) ? (q as Panel) : "progress";
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const name = profile?.name ?? null;

  const upload = async (f: File | undefined) => {
    if (!db || !session || !f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setMsg("ใช้ไฟล์ JPG, PNG หรือ WebP");
    if (f.size > MAX_BYTES) return setMsg("รูปใหญ่เกิน 256 KB ย่อรูปก่อนแล้วลองใหม่");
    const path = `${session.user.id}/avatar`;
    const r = await db.storage.from("avatars").upload(path, f, { upsert: true, contentType: f.type });
    if (r.error) return setMsg("อัปโหลดไม่สำเร็จ ลองใหม่อีกครั้ง");
    accountActions.setAvatar(`${db.storage.from("avatars").getPublicUrl(path).data.publicUrl}?t=${Date.now()}`);
    setMsg("เปลี่ยนรูปแล้ว");
  };

  return (
    <div className="mt-10 grid grid-cols-[260px_1fr] gap-x-[72px]">
      <aside>
        <div className="relative w-fit">
          <Avatar name={name} url={avatarUrl} size={148} />
          {db && session && (
            <>
              <button type="button" onClick={() => file.current?.click()} aria-label="เปลี่ยนรูปโปรไฟล์"
                className="absolute bottom-0 right-0 grid size-10 cursor-pointer place-items-center rounded-full border-2 border-paper bg-green-text text-on-green-text hover:brightness-110">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
              </button>
              <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
            </>
          )}
        </div>
        {msg && <p role="status" className="mt-3 text-sm text-ink-soft">{msg}</p>}
        <h2 className="mt-6 truncate text-3xl">{name ?? "ผู้เรียน"}</h2>
        <nav aria-label="เมนูโปรไฟล์" className="mt-5 flex flex-col gap-1">
          {PANELS.map(([id, label]) => (
            <Link key={id} href={id === "progress" ? "/profile" : `/profile?tab=${id}`} replace scroll={false} aria-current={id === panel ? "page" : undefined}
              className={`rounded-xl px-4 py-3 font-display ${id === panel ? "bg-green-soft font-semibold" : "hover:bg-green-soft/50"}`}>{label}</Link>
          ))}
        </nav>
      </aside>
      <section aria-label={PANELS.find(([id]) => id === panel)![1]}>
        {panel === "progress" && <ProgressPanel />}
        {panel === "account" && <AccountPanel key={name ?? ""} />}
        {panel === "settings" && <SettingsPanel />}
      </section>
    </div>
  );
}

function ProgressPanel() {
  const { ready, progress } = useProgress();
  const done = progress.done();
  const all = topics.flatMap((t) => t.sections.map((s) => s.id));
  const acc = accuracyPercent(progress.accuracy());
  const answered = Object.keys(progress.snapshot().answers).length;
  const weak = ready ? progress.weakest(2) : [];
  const weakTopic = weak.length ? topics.find((t) => weak[0].startsWith(`${skillPrefix[t.id]}-`)) : undefined;
  const stats = [
    [ready ? `${done.size}/${all.length}` : "-", "หัวข้อที่เรียนจบ", "text-green-text"],
    [ready && acc !== null ? `${acc}%` : "-", "ความแม่นจากควิซ", "text-pink-text"],
    [ready ? String(answered) : "-", "ข้อที่ตอบแล้ว", "text-ink"],
  ];
  return (
    <>
      <dl className="grid grid-cols-3">
        {stats.map(([v, l, c]) => (
          <div key={l} className="flex flex-col-reverse"><dt className="mt-1 text-ink-soft">{l}</dt><dd className={`font-display text-5xl font-bold tabular-nums ${c}`}>{v}</dd></div>
        ))}
      </dl>
      <h3 className="mt-12 text-3xl">แต่ละบท</h3>
      <ul className="mt-4 divide-y divide-hair border-b border-hair">
        {topics.filter((t) => t.ready).map((t) => {
          const l = ready ? learnedPercent(done, t.sections.map((s) => s.id)) ?? 0 : 0;
          const a = ready ? accuracyPercent(progress.accuracy(skillPrefix[t.id])) : null;
          return (
            <li key={t.id} className="flex items-center gap-6 py-4">
              <Link href={`/learn/${t.id}`} className="w-32 shrink-0 font-display font-semibold hover:underline">{t.titleTh}</Link>
              <ProgressLine value={l} max={100} label={`${t.titleTh} เรียนแล้ว`} className="flex-1" />
              <span className={`w-28 tabular-nums ${l ? "" : "text-ink-soft"}`}>เรียน {l}%</span>
              <span className={`w-28 tabular-nums ${a === null ? "text-ink-soft" : ""}`}>{a === null ? "ยังไม่ทำควิซ" : `แม่น ${a}%`}</span>
            </li>
          );
        })}
      </ul>
      {weak.length > 0 && (
        <div className="mt-8 flex items-center justify-between gap-6 rounded-3xl bg-pink-soft px-6 py-6">
          <div>
            <h3 className="text-2xl">จุดที่ควรซ่อม</h3>
            <p className="mt-1">{weak.map((s) => skillLabel[s] ?? s).join(" และ ")}</p>
          </div>
          {weakTopic && <Link href={quizHref(weakTopic.id)} className="btn shrink-0 border-transparent bg-pink-text font-display font-semibold text-on-green-text hover:brightness-110">ไปทำควิซบท {weakTopic.titleTh}</Link>}
        </div>
      )}
    </>
  );
}

function AccountPanel() {
  const { db, session, profile } = useAccount();
  const saved = profile?.name ?? "";
  const [text, setText] = useState(saved);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const c = cleanName(text);
  const save = async () => {
    if (!db || !session) return;
    if (!c.ok) return setMsg({ ok: false, text: c.error });
    setBusy(true);
    const r = await db.from("profiles").update({ display_name: c.name }).eq("id", session.user.id);
    setBusy(false);
    if (r.error) return setMsg({ ok: false, text: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง" });
    accountActions.patchProfile({ name: c.name });
    setMsg({ ok: true, text: "บันทึกชื่อแล้ว" });
  };
  return (
    <div className="max-w-[640px]">
      <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <div className="flex justify-between"><label htmlFor="web-name" className="font-display text-lg font-semibold">ชื่อในเว็บ</label><span className="text-ink-soft tabular-nums">{nameLength(text)}/{NAME_MAX}</span></div>
        <div className="mt-2 flex gap-3">
          <input id="web-name" autoComplete="off" value={text} onChange={(e) => { setText(e.target.value); setMsg(null); }} disabled={!db || !session}
            aria-invalid={!!text && !c.ok} aria-describedby="web-name-hint" className="field h-14 min-w-0 flex-1 text-lg focus:border-green-text" />
          <button disabled={busy || !c.ok || c.name === saved} className="btn-primary h-14 px-7">บันทึก</button>
        </div>
        <p id="web-name-hint" role={msg ? "status" : undefined} className={`mt-2 ${msg && !msg.ok ? "text-bad" : "text-ink-soft"}`}>{msg?.text ?? (text && !c.ok ? c.error : "ไม่ต้องตรงกับชื่อ Google")}</p>
      </form>
      <h3 className="mt-10 font-display text-lg font-semibold">อีเมล</h3>
      <p className="mt-2 break-all text-lg">{session?.user.email ?? "-"}</p>
      <p className="mt-1 text-ink-soft">มาจากบัญชี Google ที่ใช้เข้า เปลี่ยนตรงนี้ไม่ได้ และเพื่อนไม่เห็น</p>
    </div>
  );
}

function SettingsPanel() {
  const { db, session, profile } = useAccount();
  // ส่วนนี้ render ฝั่ง browser เท่านั้น (อยู่ใต้ Suspense ของ useSearchParams) จึงอ่าน localStorage ตอนเริ่มได้
  const [theme, setTheme] = useState<ThemeMode | null>(() => (typeof window === "undefined" ? null : getThemeMode()));
  const [motion, setMotion] = useState(() => typeof window !== "undefined" && getReduceMotion());
  const [shareErr, setShareErr] = useState("");

  const share = async (on: boolean) => {
    if (!db || !session) return;
    setShareErr("");
    accountActions.patchProfile({ share: on });
    const r = await db.from("profiles").update({ share_progress: on }).eq("id", session.user.id);
    if (r.error) { accountActions.patchProfile({ share: !on }); setShareErr("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง"); }
  };
  const row = "flex items-center justify-between gap-8 py-6";
  return (
    <div className="max-w-[760px] divide-y divide-hair border-b border-hair">
      <div className={`${row} pt-0`}>
        <div><h3 id="theme-h" className="font-display text-lg font-semibold">ธีม</h3><p className="text-ink-soft">โหมดสว่างหรือมืด</p></div>
        <div role="radiogroup" aria-labelledby="theme-h" className="flex rounded-full border border-hair bg-card p-1">
          {([["light", "สว่าง"], ["dark", "มืด"], ["system", "ตามเครื่อง"]] as const).map(([m, l]) => (
            <button key={m} type="button" role="radio" aria-checked={theme === m} onClick={() => { setThemeMode(m); setTheme(m); }}
              className={`min-h-10 cursor-pointer rounded-full px-5 font-display ${theme === m ? "bg-green-text font-semibold text-on-green-text" : "hover:bg-green-soft"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className={row}>
        <div><h3 className="font-display text-lg font-semibold">ให้เพื่อนเห็นความคืบหน้า</h3><p className="text-ink-soft">เพื่อนเห็นแค่จำนวนหัวข้อที่เรียนจบ ไม่เห็นผลควิซ</p>{shareErr && <p role="alert" className="text-bad">{shareErr}</p>}</div>
        <Switch on={profile?.share ?? false} onChange={share} label="ให้เพื่อนเห็นความคืบหน้า" disabled={!profile} />
      </div>
      <div className={row}>
        <div><h3 className="font-display text-lg font-semibold">ลดการเคลื่อนไหว</h3><p className="text-ink-soft">ปิดเอฟเฟกต์ในควิซและบทเรียน</p></div>
        <Switch on={motion} onChange={(on) => { setReduceMotion(on); setMotion(on); }} label="ลดการเคลื่อนไหว" />
      </div>
      <div className={row}>
        <div><h3 className="font-display text-lg font-semibold">ลบบัญชีและข้อมูล</h3><p className="text-ink-soft">ลบชื่อ รูป ความคืบหน้า และผลควิซของบัญชีนี้</p></div>
        {profile?.name && <DeleteAccount name={profile.name} />}
      </div>
    </div>
  );
}
