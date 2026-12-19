// ความคืบหน้าเก็บใน localStorage ผ่าน interface นี้ที่เดียว เฟส 2 เปลี่ยนไส้เป็น Supabase โดยไม่แตะ UI

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const PROGRESS_KEY = "cn203-progress-v1";
const KEY = PROGRESS_KEY;

export interface Data {
  done: string[];
  answers: Record<string, { skill: string; ok: boolean }>;
}

export interface Progress {
  done(): Set<string>;
  markDone(sectionId: string): void;
  /** questionId ซ้ำ = ไม่นับซ้ำ ใช้คำตอบแรก */
  record(questionId: string, skill: string, correct: boolean): void;
  /** prefix = คำนำหน้าชื่อทักษะของบทนั้น (เช่น "avl") ถ้าไม่ใส่คือทุกบท */
  accuracy(prefix?: string): Record<string, { right: number; total: number }>;
  weakest(n: number, prefix?: string): string[];
  snapshot(): Data;
  /** รวมข้อมูลจากฐานข้อมูล: เอาทั้งสองฝั่ง ถ้า questionId ซ้ำใช้ของในเครื่อง */
  merge(remote: Data): void;
}

export function createProgress(storage: StorageLike | undefined, validIds: string[]): Progress {
  const valid = new Set(validIds);
  const read = (): Data => {
    try {
      const raw = storage?.getItem(KEY);
      const d = raw ? JSON.parse(raw) : null;
      const done = Array.isArray(d?.done) ? d.done.filter((x: unknown): x is string => typeof x === "string" && valid.has(x)) : [];
      const answers = d && typeof d.answers === "object" && d.answers && !Array.isArray(d.answers) ? d.answers : {};
      return { done, answers };
    } catch {
      return { done: [], answers: {} };
    }
  };
  let memory = read(); // เก็บไว้ในหน่วยความจำด้วย เผื่อ storage เขียนไม่ได้
  const save = () => {
    try { storage?.setItem(KEY, JSON.stringify(memory)); } catch { /* shortcut: เขียนไม่ได้ก็อยู่แค่ในหน้านี้ ไว้ปรับตอนย้ายไป Supabase */ }
  };
  return {
    done: () => new Set(memory.done),
    markDone(id) {
      if (!valid.has(id) || memory.done.includes(id)) return;
      memory = { ...memory, done: [...memory.done, id] };
      save();
    },
    record(qid, skill, ok) {
      if (qid in memory.answers) return;
      memory = { ...memory, answers: { ...memory.answers, [qid]: { skill, ok } } };
      save();
    },
    snapshot: () => ({ done: [...memory.done], answers: { ...memory.answers } }),
    merge(r) {
      const done = [...new Set([...memory.done, ...r.done.filter((x) => valid.has(x))])];
      memory = { done, answers: { ...r.answers, ...memory.answers } };
      save();
    },
    accuracy(prefix) {
      const out: Record<string, { right: number; total: number }> = {};
      for (const a of Object.values(memory.answers)) {
        if (prefix && !a.skill.startsWith(`${prefix}-`)) continue;
        const s = (out[a.skill] ??= { right: 0, total: 0 });
        s.total++;
        if (a.ok) s.right++;
      }
      return out;
    },
    weakest(n, prefix) {
      // ทักษะที่สองคำตอบล่าสุดถูกทั้งคู่ถือว่าซ่อมแล้ว (answers เรียงตามลำดับที่ตอบ)
      const recent: Record<string, boolean[]> = {};
      for (const a of Object.values(memory.answers)) if (!prefix || a.skill.startsWith(`${prefix}-`)) (recent[a.skill] ??= []).push(a.ok);
      const fixed = (skill: string) => { const r = recent[skill] ?? []; return r.length >= 2 && r.at(-1) && r.at(-2); };
      return Object.entries(this.accuracy(prefix))
        .filter(([skill, s]) => s.right < s.total && !fixed(skill))
        .sort(([, p], [, q]) => p.right / p.total - q.right / q.total || q.total - p.total)
        .slice(0, n)
        .map(([skill]) => skill);
    },
  };
}

export const learnedPercent = (done: Set<string>, all: string[]) => (all.length ? Math.round((all.filter((i) => done.has(i)).length / all.length) * 100) : null);

export function accuracyPercent(acc: Record<string, { right: number; total: number }>) {
  const v = Object.values(acc);
  const total = v.reduce((s, x) => s + x.total, 0);
  return total ? Math.round((v.reduce((s, x) => s + x.right, 0) / total) * 100) : null;
}
