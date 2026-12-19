"use client";

import { useState } from "react";
import type { PatternRow } from "@/lib/examStats";
import { topicBg, topicLabel } from "./colors";

type Item = { year: number; no: string; title: string; points: number };

/** ตารางแนว x ปี ยิ่งเข้มยิ่งได้คะแนนเยอะ กดชื่อแนวเพื่อดูว่าปีนั้นถามอะไร (ภาพ 08.1) */
export function PatternTable({ rows, items, max }: { rows: PatternRow[]; items: Record<string, Item[]>; max: number }) {
  const [sel, setSel] = useState(rows[0]?.id);
  const years = rows[0]?.cells ?? [];
  const cur = rows.find((r) => r.id === sel);
  const hasPartial = years.some((c) => c.partial);
  return (
    <>
      <table className="w-full border-separate border-spacing-[3px] tabular-nums">
        <thead>
          <tr className="text-sm text-ink-soft">
            <th scope="col" className="pb-2 text-left font-normal">แนว</th>
            {years.map((c) => <th key={c.year} scope="col" className="w-[68px] pb-2 font-normal">{c.year}{c.partial && "*"}</th>)}
            <th scope="col" className="w-16 pb-2 font-normal">ออก</th>
            <th scope="col" className="w-20 pb-2 font-normal">เฉลี่ย</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const on = r.id === sel;
            return (
              <tr key={r.id}>
                <th scope="row" className="p-0 text-left font-normal">
                  <button type="button" onClick={() => setSel(r.id)} aria-pressed={on}
                    className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left ${on ? "bg-pink-soft" : "hover:bg-green-soft/50"}`}>
                    <span className={`w-[76px] shrink-0 rounded-md py-0.5 text-center text-xs font-semibold text-on-shape ${topicBg[r.topic]}`}>{topicLabel[r.topic]}</span>
                    <span className="truncate">{r.name}</span>
                  </button>
                </th>
                {r.cells.map((c) => {
                  const p = c.points;
                  const s = p ? Math.round(25 + (p / max) * 75) : 0;
                  return (
                    <td key={c.year} className={`h-11 rounded-lg text-center text-sm font-semibold ${!p ? "bg-hair/45 font-normal text-ink-soft" : s >= 55 ? "text-on-green-text" : ""}`}
                      style={p ? { background: `color-mix(in oklab, var(--green-text) ${s}%, var(--card))` } : undefined}
                      aria-label={p === null ? `${c.year} ไม่รู้` : `${c.year} ${p} คะแนน`}>{p === null ? "?" : p || "·"}</td>
                  );
                })}
                <td className="text-center font-display font-semibold text-green-text">{r.appear}/{r.of}</td>
                <td className="text-center text-sm">{r.avg.toFixed(1)}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {hasPartial && <p className="mt-2 text-sm text-ink-soft">* ชุดที่มีแค่ข้อ Sorting ไม่นับในช่อง &quot;ออก&quot; และ &quot;เฉลี่ย&quot; เครื่องหมาย ? คือไม่รู้ว่าออกหรือไม่</p>}
      {cur && (
        <section aria-live="polite" className="mt-8 rounded-[20px] border border-hair bg-card px-6 py-5">
          <h3 className="text-xl">{cur.name}</h3>
          <ul className="mt-3 divide-y divide-hair border-t border-hair">
            {items[cur.id].map((i) => (
              <li key={`${i.year}-${i.no}`} className="grid grid-cols-[72px_80px_1fr_auto] items-center gap-2 py-2.5">
                <span className="font-display font-semibold text-pink-text">{i.year}</span>
                <span className="text-ink-soft">ข้อ {i.no}</span>
                <span>{i.title}</span>
                <span className="text-ink-soft">{i.points} คะแนน</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
