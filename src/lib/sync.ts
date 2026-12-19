import type { SupabaseClient } from "@supabase/supabase-js";
import type { Data, Progress } from "./progress";

export interface AttemptRow { exercise_id: string; topic_id: string; skill: string; is_correct: boolean; answered_at?: string }

/** ข้อมูลจากฐานข้อมูล -> รูปแบบเดียวกับ localStorage (คำตอบแรกของแต่ละข้อ) */
export function remoteToData(sections: { section_id: string }[], attempts: AttemptRow[]): Data {
  const answers: Data["answers"] = {};
  for (const a of [...attempts].sort((x, y) => (x.answered_at ?? "").localeCompare(y.answered_at ?? "")))
    if (!(a.exercise_id in answers)) answers[a.exercise_id] = { skill: a.skill, ok: a.is_correct };
  return { done: sections.map((s) => s.section_id), answers };
}

/** สิ่งที่ในเครื่องมีแต่ฐานข้อมูลยังไม่มี */
export function diffForPush(local: Data, remote: Data) {
  const have = new Set(remote.done);
  const sections = local.done.filter((id) => !have.has(id)).map((section_id) => ({ section_id }));
  const attempts = Object.entries(local.answers)
    .filter(([id]) => !(id in remote.answers))
    .map(([exercise_id, a]) => ({ exercise_id, topic_id: a.skill.split("-")[0], skill: a.skill, is_correct: a.ok }));
  return { sections, attempts };
}

/** ยังไม่เคยทดสอบกับ Supabase จริง (ดู docs/DEPLOY.md) */
export async function syncProgress(db: SupabaseClient, progress: Progress): Promise<{ pushedSections: number; pushedAnswers: number }> {
  const [s, a] = await Promise.all([db.from("section_progress").select("section_id"), db.from("quiz_attempts").select("exercise_id, topic_id, skill, is_correct, answered_at")]);
  if (s.error) throw s.error;
  if (a.error) throw a.error;
  const remote = remoteToData(s.data ?? [], (a.data ?? []) as AttemptRow[]);
  progress.merge(remote);
  const diff = diffForPush(progress.snapshot(), remote);
  if (diff.sections.length) { const r = await db.from("section_progress").insert(diff.sections); if (r.error) throw r.error; }
  if (diff.attempts.length) { const r = await db.from("quiz_attempts").insert(diff.attempts); if (r.error) throw r.error; }
  return { pushedSections: diff.sections.length, pushedAnswers: diff.attempts.length };
}

/** display_name เป็น null เมื่อยังไม่ได้ตั้งชื่อ (migration 0003) */
export interface AdminProfile { id: string; display_name: string | null; role: string }
export interface StudentRow { id: string; name: string | null; isAdmin: boolean; done: number; percent: number; answered: number; accuracy: number | null; weakest: string | null }

/** ตารางสรุปให้ admin: คนที่เรียนน้อยอยู่บน */
export function summarizeStudents(profiles: AdminProfile[], sections: { user_id: string; section_id: string }[], attempts: { user_id: string; skill: string; is_correct: boolean }[], totalSections: number): StudentRow[] {
  return profiles.map((p) => {
    const mine = attempts.filter((x) => x.user_id === p.id);
    const done = new Set(sections.filter((x) => x.user_id === p.id).map((x) => x.section_id)).size;
    const per: Record<string, { r: number; t: number }> = {};
    for (const x of mine) { const e = (per[x.skill] ??= { r: 0, t: 0 }); e.t++; if (x.is_correct) e.r++; }
    const worst = Object.entries(per).filter(([, e]) => e.r < e.t).sort(([, a], [, b]) => a.r / a.t - b.r / b.t || b.t - a.t)[0];
    return {
      id: p.id, name: p.display_name, isAdmin: p.role === "admin", done,
      percent: totalSections ? Math.round((done / totalSections) * 100) : 0,
      answered: mine.length,
      accuracy: mine.length ? Math.round((mine.filter((x) => x.is_correct).length / mine.length) * 100) : null,
      weakest: worst?.[0] ?? null,
    };
  }).sort((a, b) => a.percent - b.percent || (a.name === null ? 1 : 0) - (b.name === null ? 1 : 0) || (a.name ?? "").localeCompare(b.name ?? "", "th"));
}
