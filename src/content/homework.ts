/** แจกเฉพาะโจทย์ ห้ามเพิ่มลิงก์เฉลย (docs/source/homework/Sol ใช้ตรวจคำตอบควิซภายในเท่านั้น) */
import type { ExamTopic } from "@/lib/exams";

/** chart = เรื่องที่ใช้นับในกราฟ "การบ้านมาจากข้อสอบเก่า", unsourced = จำนวนข้อที่ไม่ได้บอกที่มา */
export interface Homework { id: string; title: string; topic: string; file: string; count: number; from: string; chart: ExamTopic; unsourced: number }
// จำนวนข้อและที่มานับจากวงเล็บหน้าแต่ละข้อในไฟล์โจทย์ (docs/source/homework/Prob) ปีเป็นปีการศึกษา พ.ศ.
// Hw06 ข้อ 2 ไม่ได้บอกที่มา จึงมีแค่ 3 ปี
export const homework: Homework[] = ([
  ["hw01", "Heap", "Hw01-prob.pdf", 7, "มิด 2552, 2553, 2555, 2557 ปลายภาค 2546, 2547", "heap", 0],
  ["hw02", "Heap", "Hw02-prob.pdf", 4, "มิด 2550 ปลายภาค 2546, 2548", "heap", 0],
  ["hw03", "AVL Tree", "Hw03-Prob.pdf", 4, "มิด 2548, 2550, 2552, 2555", "avl", 0],
  ["hw04", "2-3-4 Tree", "Hw04-Prob.pdf", 6, "มิด 2547, 2556, 2557 ปลายภาค 2548, 2555", "tree-234", 0],
  ["hw05", "B-Tree และ 2-3-4 Tree", "Hw05-Prob.pdf", 2, "ปลายภาค 2552, 2555", "btree", 0],
  ["hw06", "B-Tree", "Hw06-Prob.pdf", 4, "ปลายภาค 2548, 2549, 2555", "btree", 1],
  ["hw07", "Hash Table", "Hw07-Prob.pdf", 2, "ปลายภาค 2549, 2550", "hash", 0],
  ["hw08", "Hash Table", "Hw08-Prob.pdf", 2, "ปลายภาค 2548, 2552", "hash", 0],
  ["hw09", "Merge Sort", "Hw09-prob.pdf", 2, "มิด 2554, 2555", "sorting", 0],
  ["hw10", "Quick Sort", "Hw10-Prob.pdf", 8, "มิด 2547, 2548, 2549, 2552, 2553, 2555, 2557", "sorting", 0],
] as const).map(([id, topic, file, count, from, chart, unsourced]) => ({ id, title: `Homework ${id.slice(2)}`, topic, file, count, from, chart, unsourced }));
