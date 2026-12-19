"use client";

import Link from "next/link";
import { skillPrefix, topics, type TopicId } from "@/content/topics";
import { nextUnfinished, quizHref, sectionHref } from "@/lib/chapter";
import { accuracyPercent } from "@/lib/progress";
import { Asterisk } from "@/components/Decor";
import { ProgressLine } from "@/components/ProgressLine";
import { useProgress } from "./useProgress";

/** แผนที่บท (ภาพ 03): ซ้ายชื่อบทกับความคืบหน้า ขวารายการหัวข้อ แต่ละแถวมี id ของหัวข้อ ลิงก์ #heap-1-x เดิมจึงยังลงตรงแถว */
export function ChapterMap({ topic, children }: { topic: TopicId; children?: React.ReactNode }) {
  const { ready, progress } = useProgress();
  const t = topics.find((x) => x.id === topic)!;
  const list = t.sections;
  const done = ready ? progress.done() : new Set<string>();
  const count = list.filter((s) => done.has(s.id)).length;
  const all = count === list.length;
  const resume = nextUnfinished(topic, list.map((s) => s.id), done);
  const resumeNo = list.find((s) => sectionHref(topic, s.id) === resume)?.no;
  const acc = ready ? accuracyPercent(progress.accuracy(skillPrefix[topic])) : null;
  return (
    <div className="grid gap-12 lg:grid-cols-[330px_1fr] lg:gap-16">
      <header>
        <Link href="/learn" className="font-display font-semibold text-green-text hover:underline">เส้นทางการเรียน</Link>
        <p className="mt-3 font-display text-3xl font-bold text-pink-text">{String(t.order).padStart(2, "0")}</p>
        <h1 lang="en" className="mt-1 font-display text-5xl font-semibold leading-tight">{t.title}</h1>
        <div className="mt-4 text-ink-soft">{children}</div>
        <ProgressLine value={count} max={list.length} label={`${t.title} เรียนแล้ว`} className="mt-6" />
        <p className="mt-2 text-base">จบแล้ว {count} จาก {list.length} หัวข้อ{acc !== null && <> แม่นควิซ {acc}%</>}</p>
        <Link href={resume} className="btn-primary mt-5 text-lg">{count === 0 ? "เริ่มเรียน" : all ? "ไปทำควิซ" : `เรียนต่อ ${resumeNo}`}</Link>
      </header>

      <div>
        <ol>
          {list.map((s) => {
            const ok = done.has(s.id);
            const here = count > 0 && !all && sectionHref(topic, s.id) === resume;
            return (
              <li key={s.id} id={s.id} className="scroll-mt-4">
                <Link href={sectionHref(topic, s.id)} aria-current={here ? "step" : undefined} className={`flex min-h-[54px] items-center gap-4 rounded-2xl px-4 ${here ? "bg-pink-soft" : "hover:bg-green-soft"}`}>
                  <span aria-hidden className="grid w-6 shrink-0 place-items-center">
                    {ok ? <Asterisk className="size-5 text-green" /> : here ? <span className="size-4 rounded-full bg-pink" /> : <span className="size-4 rounded-full border border-ink-soft" />}
                  </span>
                  <span className={`w-12 shrink-0 font-display font-semibold ${here ? "text-pink-text" : ""}`}>{s.no}</span>
                  <span lang="en" className={`flex-1 ${here ? "font-semibold" : ""}`}>{s.title}</span>
                  {ok ? <span className="shrink-0 font-display text-sm font-semibold text-green-text">จบแล้ว</span> : here ? <span className="shrink-0 font-display text-sm font-semibold text-pink-text">ค้างอยู่ตรงนี้</span> : null}
                </Link>
              </li>
            );
          })}
        </ol>
        <section id={`${topic}-quiz`} className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[var(--card-radius)] bg-green-soft px-6 py-6">
          <div>
            {/* ควิซแบบด่านใช้กับ Heap บทเดียว บทอื่นยังเป็นควิซแบบเดิม */}
            <h2 className="text-xl font-bold">{topic === "heap" ? "ควิซท้ายบท 5 ด่าน" : "ควิซท้ายบท"}</h2>
            <p className="mt-1">{topic === "heap" ? "สุ่มจากทั้งบท เรื่องที่เคยพลาดจะออกบ่อยขึ้น" : "ทวนทั้งบทก่อนไปบทถัดไป"}</p>
          </div>
          <Link href={quizHref(topic)} className="btn-primary">เริ่มทำควิซ</Link>
        </section>
      </div>
    </div>
  );
}
