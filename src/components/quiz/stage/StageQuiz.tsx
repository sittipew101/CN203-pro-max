"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Flower } from "@/components/Decor";
import type { Card } from "@/content/cards";
import type { StageSpec } from "@/lib/quiz/session";
import { loadSession, saveSession, type Session } from "@/lib/quiz/stored";
import { FlashDeck } from "./FlashDeck";

/** ค่าตั้งของควิซแบบด่านแต่ละบท (Heap ใน HeapStageQuiz บทอื่นใน TopicStageQuiz) */
export interface StageConfig {
  storageKey: string;
  exitHref: string;
  exitLabel: string;
  /** สร้างชุดใหม่ เรียกตอนยังไม่มีชุดที่เก็บไว้ และตอนกดเล่นอีกครั้ง */
  plan: (seed: number) => StageSpec[];
  cards: Card[];
  cardSkill: string;
  /** หัวข้อของด่านกับตัวโจทย์ ด่านการ์ดจัดการเองใน StageQuiz */
  renderStage: (spec: StageSpec, finish: (ok: boolean) => void) => { title: string; body: ReactNode };
}

const store = () => (typeof window === "undefined" ? undefined : window.localStorage);
const freshSeed = () => 1 + Math.floor(Math.random() * 1_000_000);
const fresh = (c: StageConfig): Session => {
  const stages = c.plan(freshSeed());
  return { v: 1, stages, index: 0, results: stages.map(() => null), deck: null };
};

export function StageQuiz({ config }: { config: StageConfig }) {
  // render บน client เท่านั้น (อยู่ใต้ Suspense ของ useSearchParams และ RequireLogin) จึงอ่าน localStorage ตอนเริ่มได้
  const [s, setS] = useState<Session>(() => loadSession(store(), config.storageKey) ?? fresh(config));
  useEffect(() => saveSession(store(), config.storageKey, s), [s, config.storageKey]);

  const finish = (ok: boolean) => setS((x) => ({ ...x, results: x.results.map((r, k) => (k === x.index ? ok : r)), index: x.index + 1, deck: null }));
  const spec = s.stages[s.index];
  const view = !spec ? null : spec.kind === "cards"
    ? { title: "นึกคำตอบก่อน แล้วพลิกการ์ด", body: <FlashDeck key={s.index} spec={spec} deck={s.deck} cards={config.cards} skill={config.cardSkill} onDeck={(deck) => setS((x) => ({ ...x, deck }))} onDone={finish} /> }
    : config.renderStage(spec, finish);

  return (
    <div className="col-quiz">
      <Stepper results={s.results} index={s.index} exit={config.exitHref} />
      {view ? (
        <div key={s.index} className="mt-9">
          <h1 className="text-center font-display text-[34px] font-semibold">{view.title}</h1>
          <div className="mt-8">{view.body}</div>
        </div>
      ) : (
        <Result results={s.results} again={() => setS(fresh(config))} exit={config.exitHref} exitLabel={config.exitLabel} />
      )}
    </div>
  );
}

/** ภาพ 05: ออก ซ้าย, วงเลขต่อด้วยเส้น, ด่าน i/N ขวา ผ่าน = เขียว พลาด = ชมพู ด่านปัจจุบัน = วงขอบเขียว */
function Stepper({ results, index, exit }: { results: (boolean | null)[]; index: number; exit: string }) {
  const total = results.length;
  return (
    <nav aria-label="ด่าน" className="-mt-5 grid grid-cols-[1fr_auto_1fr] items-center">
      <Link href={exit} className="justify-self-start font-display font-semibold text-green-text hover:underline">ออก</Link>
      <ol className="flex items-center">
        {results.map((r, k) => {
          const current = k === index;
          const cls = r === true ? "bg-green text-on-shape border-transparent" : r === false ? "bg-pink text-on-shape border-transparent" : current ? "border-2 border-green-text text-green-text bg-card" : "border-2 border-ink-soft/70 text-ink-soft";
          return (
            <li key={k} className="flex items-center">
              {k > 0 && <span aria-hidden className={`h-0.5 w-[72px] ${k <= index ? "bg-green" : "bg-hair"}`} />}
              <span aria-current={current ? "step" : undefined} className={`grid ${current ? "size-[50px]" : "size-[42px]"} place-items-center rounded-full border font-display text-lg font-semibold ${cls}`}>
                {k + 1}<span className="sr-only">{r === true ? " ผ่าน" : r === false ? " พลาด" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="justify-self-end font-display text-xl font-semibold text-pink-text">ด่าน {Math.min(index + 1, total)}/{total}</p>
    </nav>
  );
}

function Result({ results, again, exit, exitLabel }: { results: (boolean | null)[]; again: () => void; exit: string; exitLabel: string }) {
  const passed = results.filter((r) => r === true).length;
  return (
    <div className="mt-12 flex flex-col items-center text-center">
      <Flower className="size-44" />
      <h1 className="mt-8 font-display text-5xl font-semibold">จบแล้ว ผ่าน {passed}/{results.length} ด่าน</h1>
      <p className="mt-5">{passed === results.length ? "ผ่านครบ ครั้งหน้าจะสุ่มชุดใหม่ให้" : "ครั้งหน้าจะสุ่มชุดใหม่ และเอาเรื่องที่พลาดกลับมาให้"}</p>
      <button onClick={again} className="btn-primary mt-6">เล่นอีกครั้ง</button>
      <Link href={exit} className="mt-5 font-display font-semibold text-green-text underline decoration-2 underline-offset-4">{exitLabel}</Link>
    </div>
  );
}

/** ปุ่มส่งกับผลตรวจที่ใช้ร่วมกันในด่านจับคู่และเติมคำ ผิดแล้วสั่น ถูกแล้วมีวงกลมสีแตกออก */
export function SubmitRow({ ready, result, onSubmit, onNext }: { ready: boolean; result: { ok: boolean; why: string } | null; onSubmit: () => void; onNext: () => void }) {
  return (
    <div className="mt-8 flex flex-col items-center">
      {result && (
        <p role="status" className={`mb-5 max-w-[720px] text-center ${result.ok ? "text-ok" : "text-bad"}`}>
          <b>{result.ok ? "ถูก" : "ยังไม่ใช่"}</b> {result.why}
        </p>
      )}
      <div className="relative">
        {result?.ok && <Burst />}
        {result ? (
          <button onClick={onNext} className="btn-primary">ด่านต่อไป</button>
        ) : (
          <button onClick={onSubmit} disabled={!ready} className="btn-primary disabled:opacity-45">ส่งคำตอบ</button>
        )}
      </div>
    </div>
  );
}

const BURST = Array.from({ length: 12 }, (_, k) => {
  const a = (k * Math.PI) / 6;
  return { dx: `${Math.round(Math.cos(a) * 90)}px`, dy: `${Math.round(Math.sin(a) * 60)}px`, color: ["var(--green)", "var(--pink)", "var(--petal-lilac)", "var(--petal-blue)"][k % 4] };
});

/** วงกลมสีแตกออกรอบปุ่มเมื่อตอบถูก .9s ตอนลดการเคลื่อนไหว animation ถูกปิดจึงซ่อนไว้ทั้งชุด */
function Burst() {
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 motion-reduce:hidden [.reduce-motion_&]:hidden">
      {BURST.map((b, k) => (
        <span key={k} className="anim-burst absolute -ml-2 -mt-2 size-4 rounded-full" style={{ background: b.color, ["--dx" as string]: b.dx, ["--dy" as string]: b.dy }} />
      ))}
    </span>
  );
}
