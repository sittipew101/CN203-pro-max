import { describe, expect, it } from "vitest";
import { createProgress } from "@/lib/progress";
import { diffForPush, remoteToData, summarizeStudents } from "@/lib/sync";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const ids = ["a-1", "a-2", "a-3"];

describe("ย้ายความคืบหน้า localStorage <-> ฐานข้อมูล", () => {
  it("remoteToData ใช้คำตอบแรกของแต่ละข้อ", () => {
    const d = remoteToData([{ section_id: "a-1" }], [
      { exercise_id: "q1", topic_id: "a", skill: "a-x", is_correct: true, answered_at: "2026-01-02" },
      { exercise_id: "q1", topic_id: "a", skill: "a-x", is_correct: false, answered_at: "2026-01-01" },
    ]);
    expect(d).toEqual({ done: ["a-1"], answers: { q1: { skill: "a-x", ok: false } } });
  });
  it("diffForPush ส่งเฉพาะที่ฐานข้อมูลยังไม่มี และใส่ topic_id จากชื่อ skill", () => {
    const local = { done: ["a-1", "a-2"], answers: { q1: { skill: "graph-mst", ok: true }, q2: { skill: "avl-rot", ok: false } } };
    const remote = { done: ["a-1"], answers: { q1: { skill: "graph-mst", ok: true } } };
    expect(diffForPush(local, remote)).toEqual({ sections: [{ section_id: "a-2" }], attempts: [{ exercise_id: "q2", topic_id: "avl", skill: "avl-rot", is_correct: false }] });
    expect(diffForPush(local, local)).toEqual({ sections: [], attempts: [] });
  });
  it("merge รวมสองฝั่ง ไม่ซ้ำ ไม่รับ section ที่ไม่มีอยู่จริง และไม่ทับคำตอบในเครื่อง", () => {
    const p = createProgress(mem(), ids);
    p.markDone("a-1"); p.record("q1", "a-x", false);
    p.merge({ done: ["a-1", "a-2", "ghost"], answers: { q1: { skill: "a-x", ok: true }, q2: { skill: "a-y", ok: true } } });
    const s = p.snapshot();
    expect(s.done.sort()).toEqual(["a-1", "a-2"]);
    expect(s.answers.q1.ok).toBe(false);
    expect(s.answers.q2.ok).toBe(true);
    p.merge(s);
    expect(p.snapshot()).toEqual(s);
  });
  it("migrate ซ้ำสองรอบแล้วรอบสองไม่ส่งอะไรเพิ่ม", () => {
    const p = createProgress(mem(), ids);
    p.markDone("a-3"); p.record("q9", "a-z", true);
    const first = diffForPush(p.snapshot(), { done: [], answers: {} });
    const remote = remoteToData(first.sections, first.attempts);
    expect(diffForPush(p.snapshot(), remote)).toEqual({ sections: [], attempts: [] });
  });
});

describe("สรุปให้ admin", () => {
  it("คำนวณ % ที่เรียน ความแม่น และทักษะที่พลาดมากสุด เรียงคนเรียนน้อยก่อน", () => {
    const rows = summarizeStudents(
      [{ id: "u1", display_name: "ก", role: "student" }, { id: "u2", display_name: "ข", role: "admin" }, { id: "u3", display_name: "ค", role: "student" }],
      [{ user_id: "u1", section_id: "a-1" }, { user_id: "u1", section_id: "a-2" }, { user_id: "u1", section_id: "a-2" }, { user_id: "u2", section_id: "a-1" }],
      [{ user_id: "u1", skill: "s1", is_correct: true }, { user_id: "u1", skill: "s2", is_correct: false }, { user_id: "u1", skill: "s2", is_correct: false }, { user_id: "u1", skill: "s1", is_correct: false }],
      4);
    expect(rows.map((r) => r.id)).toEqual(["u3", "u2", "u1"]);
    const u1 = rows.find((r) => r.id === "u1")!;
    expect(u1).toMatchObject({ done: 2, percent: 50, answered: 4, accuracy: 25, weakest: "s2" });
    expect(rows[0]).toMatchObject({ done: 0, answered: 0, accuracy: null, weakest: null });
    expect(rows.find((r) => r.id === "u2")!.isAdmin).toBe(true);
    expect(summarizeStudents([{ id: "x", display_name: "x", role: "student" }], [], [], 0)[0].percent).toBe(0);
  });
  it("summarizeStudents รับคนที่ยังไม่ตั้งชื่อ (null) ได้", () => {
    const rows = summarizeStudents([{ id: "a", display_name: null, role: "student" }, { id: "b", display_name: "ข", role: "student" }, { id: "c", display_name: null, role: "student" }], [], [], 4);
    expect(rows.map((r) => r.name)).toEqual(["ข", null, null]);
  });
});
