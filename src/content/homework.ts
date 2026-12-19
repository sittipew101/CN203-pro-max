/** แจกเฉพาะโจทย์ ห้ามเพิ่มลิงก์เฉลย (docs/source/homework/Sol ใช้ตรวจคำตอบควิซภายในเท่านั้น) */
export interface Homework { id: string; title: string; topic: string; file: string }
export const homework: Homework[] = [
  ["hw01", "Heap", "Hw01-prob.pdf"], ["hw02", "Heap", "Hw02-prob.pdf"],
  ["hw03", "AVL Tree", "Hw03-Prob.pdf"], ["hw04", "2-3-4 Tree", "Hw04-Prob.pdf"],
  ["hw05", "B-Tree และ 2-3-4 Tree", "Hw05-Prob.pdf"], ["hw06", "B-Tree", "Hw06-Prob.pdf"],
  ["hw07", "Hash Table", "Hw07-Prob.pdf"], ["hw08", "Hash Table", "Hw08-Prob.pdf"],
  ["hw09", "Merge Sort", "Hw09-prob.pdf"], ["hw10", "Quick Sort", "Hw10-Prob.pdf"],
].map(([id, topic, file]) => ({ id, title: `Homework ${id.slice(2)}`, topic, file }));
