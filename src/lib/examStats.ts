import analysis from "@/content/examAnalysis.json";
import { homework } from "@/content/homework";
import { examTopics, exams, pointsByTopic, type Exam, type ExamTopic } from "@/lib/exams";

// ตัวเลขทุกตัวในหน้าข้อสอบเก่าคำนวณจากที่นี่ ข้อความใน examAnalysis.json มีเทสต์เทียบกับตัวเลขที่คำนวณได้
export type Kind = "midterm" | "final";
export type Style = keyof typeof analysis.styles;
export const TABS = ["overview", "stats", "practice", "repeats", "download"] as const;
export type Tab = (typeof TABS)[number];

const patterns = analysis.patterns as Record<string, { topic: string; name: string; style: Style }>;
const examOf = (kind: Kind, year: number) => exams.find((e) => e.kind === kind && e.academicYear === year) as Exam;
const items = (kind: Kind) => analysis[kind].items;
const label = (t: string) => examTopics.find((x) => x.id === t)?.label ?? t;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** ทศนิยมหนึ่งตำแหน่ง ตัด .0 ทิ้ง */
export const pct1 = (n: number) => `${Number(n.toFixed(1))}%`;

export function parseExamQuery(q: URLSearchParams): { kind: Kind; tab: Tab } {
  const kind = q.get("kind") === "final" ? "final" : "midterm";
  const t = q.get("tab");
  return { kind, tab: (TABS as readonly string[]).includes(t ?? "") ? (t as Tab) : "overview" };
}

export const completeYears = (kind: Kind) => analysis[kind].exams.filter((e) => e.complete).map((e) => e.year).sort((a, b) => a - b);
const allYears = (kind: Kind) => analysis[kind].exams.map((e) => e.year).sort((a, b) => a - b);

export function topicShares(kind: Kind, year: number): { topic: ExamTopic; pct: number }[] {
  const e = examOf(kind, year);
  return examTopics.map((t) => ({ topic: t.id, pct: (pointsByTopic(e, t.id) / e.totalPoints!) * 100 })).filter((s) => s.pct > 0);
}

export function styleShares(kind: Kind, year: number): { style: Style; pct: number }[] {
  const mine = items(kind).filter((i) => i.year === year);
  const total = sum(mine.map((i) => i.points));
  return (Object.keys(analysis.styles) as Style[])
    .map((style) => ({ style, pct: (sum(mine.filter((i) => patterns[i.pattern].style === style).map((i) => i.points)) / total) * 100 }))
    .filter((s) => s.pct > 0);
}

export interface PatternRow { id: string; topic: string; name: string; cells: { year: number; partial: boolean; points: number | null }[]; appear: number; of: number; avg: number }

/** ชุดที่ไม่ครบไม่นับใน appear และ avg ช่องของเรื่องที่ชุดนั้นไม่มีให้เป็น null (ไม่รู้ว่าออกหรือไม่) */
export function patternRows(kind: Kind): PatternRow[] {
  const full = completeYears(kind);
  const used = new Set(items(kind).map((i) => i.pattern));
  return Object.entries(patterns).filter(([id]) => used.has(id)).map(([id, p]) => {
    const pts = (y: number) => sum(items(kind).filter((i) => i.year === y && i.pattern === id).map((i) => i.points));
    const cells = allYears(kind).map((year) => {
      const partial = !full.includes(year);
      const known = !partial || items(kind).some((i) => i.year === year && patterns[i.pattern].topic === p.topic);
      return { year, partial, points: known ? pts(year) : null };
    });
    const avg = sum(full.map((y) => (pts(y) / examOf(kind, y).totalPoints!) * 100)) / full.length;
    return { id, topic: p.topic, name: p.name, cells, appear: full.filter((y) => pts(y) > 0).length, of: full.length, avg };
  }).sort((a, b) => b.appear - a.appear || b.avg - a.avg);
}

export function patternItems(kind: Kind, ids: string[]) {
  return items(kind).filter((i) => ids.includes(i.pattern))
    .map((i) => ({ year: i.year, no: i.no, points: i.points, title: examOf(kind, i.year).items.find((x) => x.no === i.no)?.title ?? "" }))
    .sort((a, b) => b.year - a.year || a.no.localeCompare(b.no, "th"));
}

/** "ออก a/b ชุด เฉลี่ย x%" ของหลายแนวรวมกัน */
export function practiceStat(kind: Kind, ids: string[]) {
  const full = completeYears(kind);
  const pts = (y: number) => sum(items(kind).filter((i) => i.year === y && ids.includes(i.pattern)).map((i) => i.points));
  const avg = sum(full.map((y) => (pts(y) / examOf(kind, y).totalPoints!) * 100)) / full.length;
  return `ออก ${full.filter((y) => pts(y) > 0).length}/${full.length} ชุด เฉลี่ย ${pct1(avg)}`;
}

/** แบ่งเวลาสอบตามสัดส่วนคะแนนของชุดล่าสุดที่ครบ */
export function timePlan(kind: Kind) {
  const year = completeYears(kind).at(-1)!;
  const dur = analysis[kind].durationMin;
  const rows = topicShares(kind, year).sort((a, b) => b.pct - a.pct).map((s) => ({ label: label(s.topic), minutes: Math.round((s.pct / 100) * dur) }));
  return { title: analysis[kind].timePlan.title, rows };
}

export function homeworkOrigin() {
  const total = sum(homework.map((h) => h.count));
  const years = homework.flatMap((h) => h.from.match(/\d{4}/g)!.map(Number));
  const byTopic = examTopics.filter((t) => t.inSlides)
    .map((t) => ({ label: t.label, count: sum(homework.filter((h) => h.chart === t.id).map((h) => h.count)) }))
    .sort((a, b) => b.count - a.count);
  return { sourced: total - sum(homework.map((h) => h.unsourced)), total, from: Math.min(...years), to: Math.max(...years), byTopic };
}

export function downloads(kind: Kind) {
  return exams.filter((e) => e.kind === kind).sort((a, b) => b.academicYear - a.academicYear).map((e) => {
    const qs = new Set(e.items.map((i) => i.no.match(/^\d+/)![0]));
    const topics = new Set(e.items.map((i) => i.topic));
    const desc = e.status === "complete" ? `ครบ ${qs.size} ข้อ` : topics.size === 1 && e.items.length > 1 ? `มีเฉพาะข้อ ${label([...topics][0])}` : `มีแค่ข้อ ${[...qs].join(", ")}`;
    const [a, b] = e.source.pages.split("-").map(Number);
    return {
      id: e.id, file: e.source.file,
      label: `${kind === "midterm" ? "มิดเทอม" : "ไฟนอล"} ${e.term ? `${e.term}/` : ""}${e.academicYear}`,
      desc, handwriting: /ลายมือเฉลย/.test(e.note ?? ""), pages: b ? b - a + 1 : 1,
    };
  });
}
