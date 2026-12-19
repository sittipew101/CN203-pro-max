"use client";

import { useMemo, useState } from "react";
import { examTopics, filterItems, flattenItems, totalPoints, yearsOf, type ExamTopic, type ItemSort } from "@/lib/exams";

const chip = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] border-line px-3 text-sm font-medium hover:bg-accent-soft ${on ? "bg-accent-soft font-bold" : ""}`;
const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

export function ExamItems() {
  const all = useMemo(() => flattenItems(), []);
  const years = useMemo(() => yearsOf(all), [all]);
  const [kind, setKind] = useState<"all" | "midterm" | "final">("all");
  const [topics, setTopics] = useState<ExamTopic[]>([]);
  const [ys, setYs] = useState<number[]>([]);
  const [onlyInSlides, setOnly] = useState(false);
  const [sort, setSort] = useState<ItemSort>("year-desc");
  const shown = useMemo(() => filterItems(all, { kind, topics, years: ys, onlyInSlides }, sort), [all, kind, topics, ys, onlyInSlides, sort]);

  return (
    <section className="mt-14" aria-labelledby="items-h">
      <h2 id="items-h" className="font-display text-3xl font-bold">ดูรายข้อ</h2>
      <p className="mt-1 text-ink-soft">เลือกเรื่องหรือปีที่อยากดู รายการข้างล่างเปลี่ยนตามทันที</p>

      <div className="mt-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ชนิดข้อสอบ">
          <span className="w-16 text-sm text-ink-soft">ชนิด</span>
          {([["all", "ทั้งหมด"], ["midterm", "มิดเทอม"], ["final", "ไฟนอล"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={chip(kind === k)}>{l}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="เรื่อง">
          <span className="w-16 text-sm text-ink-soft">เรื่อง</span>
          {examTopics.filter((t) => !onlyInSlides || t.inSlides).map((t) => <button key={t.id} type="button" aria-pressed={topics.includes(t.id)} onClick={() => setTopics(toggle(topics, t.id))} className={chip(topics.includes(t.id))}>{t.label}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ปีการศึกษา">
          <span className="w-16 text-sm text-ink-soft">ปี</span>
          {years.map((y) => <button key={y} type="button" aria-pressed={ys.includes(y)} onClick={() => setYs(toggle(ys, y))} className={chip(ys.includes(y))}>{y}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={onlyInSlides} onChange={(e) => { setOnly(e.target.checked); if (e.target.checked) setTopics(topics.filter((t) => examTopics.find((x) => x.id === t)?.inSlides)); }} className="size-5 accent-[var(--accent)]" />เฉพาะเรื่องที่พบในสไลด์</label>
          <label className="flex items-center gap-2 text-sm">เรียงตาม
            <select value={sort} onChange={(e) => setSort(e.target.value as ItemSort)} className="min-h-11 rounded-xl border-[1.5px] border-line bg-card px-3">
              <option value="year-desc">ปีใหม่ก่อน</option><option value="year-asc">ปีเก่าก่อน</option><option value="points-desc">คะแนนมากก่อน</option>
            </select>
          </label>
          {(kind !== "all" || topics.length > 0 || ys.length > 0 || onlyInSlides) && <button type="button" onClick={() => { setKind("all"); setTopics([]); setYs([]); setOnly(false); }} className="min-h-11 text-sm font-semibold underline">ล้างตัวกรอง</button>}
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-soft" role="status">{shown.length} ข้อ รวม {totalPoints(shown)} คะแนน</p>
      <div className="mt-2 overflow-x-auto card" tabIndex={0} role="region" aria-label="รายข้อสอบ">
        <table className="w-full min-w-[40rem] tabular-nums">
          <thead><tr className="border-b-[1.5px] border-line text-left"><th scope="col" className="px-4 py-3">ชุด</th><th scope="col" className="px-2 py-3">ข้อ</th><th scope="col" className="px-2 py-3">เรื่อง</th><th scope="col" className="px-2 py-3">โจทย์</th><th scope="col" className="px-4 py-3 text-right">คะแนน</th></tr></thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.examId + i.no} className="border-b border-faint align-top">
                <td className="whitespace-nowrap px-4 py-2">{i.kind === "midterm" ? "มิดเทอม" : "ไฟนอล"} {i.term ? `${i.term}/` : ""}{i.academicYear}{i.partial && <span className="block text-xs text-ink-soft">ชุดไม่ครบ</span>}</td>
                <td className="whitespace-nowrap px-2 py-2 font-mono">{i.no}</td>
                <td className="whitespace-nowrap px-2 py-2">{examTopics.find((t) => t.id === i.topic)?.label}{!i.inSlides && <span className="block text-xs text-ink-soft">ไม่พบในสไลด์</span>}</td>
                <td className="px-2 py-2">{i.title}</td>
                <td className="px-4 py-2 text-right">{i.points}</td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-soft">ไม่มีข้อที่ตรงกับตัวกรองนี้</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
