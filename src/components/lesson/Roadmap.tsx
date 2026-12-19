"use client";

import Link from "next/link";
import { MIDTERM_TOPICS, topics } from "@/content/topics";
import { nextUnfinished } from "@/lib/chapter";
import { ProgressLine } from "@/components/ProgressLine";
import { useProgress } from "./useProgress";

/** เส้นทางการเรียน (ภาพ 02) บทที่กำลังเรียนคือบทแรกที่เริ่มแล้วแต่ยังไม่จบ ถ้าไม่มีก็บทแรกที่ยังไม่จบ */
export function Roadmap() {
  const { ready, progress } = useProgress();
  const done = ready ? progress.done() : new Set<string>();
  const rows = topics.map((t) => {
    const ids = t.sections.map((s) => s.id);
    const count = ids.filter((id) => done.has(id)).length;
    const stuck = t.sections.find((s) => !done.has(s.id));
    return { t, ids, count, stuck };
  });
  const current = (rows.find((r) => r.count > 0 && r.stuck) ?? rows.find((r) => r.stuck))?.t.id;
  const groups = [
    { id: "midterm", label: "มิดเทอม", tone: "text-green-text", rows: rows.filter((r) => MIDTERM_TOPICS.includes(r.t.id)) },
    { id: "final", label: "ไฟนอล", tone: "text-pink-text", rows: rows.filter((r) => !MIDTERM_TOPICS.includes(r.t.id)) },
  ];
  return groups.map((g) => (
    <section key={g.id} aria-labelledby={`exam-${g.id}`} className="mt-12">
      <div className="mb-8 flex items-center gap-5">
        <h2 id={`exam-${g.id}`} className={`shrink-0 font-display text-3xl font-bold ${g.tone}`}>{g.label}</h2>
        <span className="shrink-0 text-ink-soft">{g.rows.length} บท</span>
        <span aria-hidden className="h-px flex-1 bg-hair" />
      </div>
      <TopicList rows={g.rows} current={current} done={done} />
    </section>
  ));
}

type Row = { t: (typeof topics)[number]; ids: string[]; count: number; stuck: (typeof topics)[number]["sections"][number] | undefined };

function TopicList({ rows, current, done }: { rows: Row[]; current: string | undefined; done: Set<string> }) {
  return (
    <ol>
      {rows.map(({ t, ids, count, stuck }, i) => {
        const here = t.id === current;
        return (
          <li key={t.id} className="relative grid grid-cols-[60px_1fr] gap-x-8 pb-10 last:pb-0 sm:grid-cols-[60px_1fr_260px_140px] sm:items-center">
            {i < rows.length - 1 && <span aria-hidden className="absolute bottom-0 left-[29.5px] top-[60px] w-px bg-ink-soft" />}
            <span aria-hidden className={`grid size-[60px] place-items-center rounded-full font-display text-2xl font-semibold ${here ? "bg-pink text-on-shape" : "border-[1.5px] border-ink-soft bg-paper"}`}>{t.order}</span>
            <div>
              <h3 lang="en" className="text-2xl font-semibold">{t.title}</h3>
              <p className="text-base text-ink-soft">{t.sections.length} หัวข้อ{count > 0 && stuck && <> ค้างที่ <span lang="en">{stuck.no} {stuck.title}</span></>}</p>
            </div>
            <div className="col-start-2 mt-3 sm:col-start-auto sm:mt-0">
              <ProgressLine value={count} max={ids.length} label={`${t.title} เรียนแล้ว`} />
              <p className="mt-1 text-sm text-ink-soft">จบแล้ว {count} จาก {ids.length}</p>
            </div>
            <Link href={count === 0 ? `/learn/${t.id}` : nextUnfinished(t.id, ids, done)} className={`col-start-2 mt-3 justify-self-start sm:col-start-auto sm:mt-0 sm:justify-self-end ${here ? "btn-primary" : "btn border-ink"}`}>
              {count === 0 ? "เริ่มเรียน" : stuck ? "เรียนต่อ" : "ทวนอีกรอบ"}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
