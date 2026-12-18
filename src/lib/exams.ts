import data from "@/content/exams.json";

export type ExamTopic = "heap" | "sorting" | "avl" | "tree-234" | "btree" | "red-black" | "hash" | "graph";
export interface ExamItem { no: string; points: number; topic: ExamTopic; title: string; alsoCovers?: ExamTopic[] }
export interface Exam {
  id: string;
  kind: "midterm" | "final";
  /** ปีการศึกษา ไม่ใช่ปีปฏิทินที่สอบ */
  academicYear: number;
  term: number | null;
  courseCode: string | null;
  /** พ.ศ. รูปแบบ YYYY-MM-DD */
  examDate: string | null;
  totalPoints: number | null;
  /** partial = มีไม่ครบทุกข้อ ห้ามนำไปเฉลี่ย */
  status: "complete" | "partial";
  source: { file: string; pages: string };
  items: ExamItem[];
  note?: string;
}

export const exams = data as Exam[];

/** inSlides = พบในสไลด์ชุดปัจจุบันหรือไม่ ไม่ได้แปลว่าอาจารย์ยืนยันว่าเลิกสอนแล้ว */
export const examTopics: { id: ExamTopic; label: string; inSlides: boolean }[] = [
  { id: "heap", label: "Heap", inSlides: true },
  { id: "sorting", label: "Sorting", inSlides: true },
  { id: "avl", label: "AVL", inSlides: true },
  { id: "tree-234", label: "2-3-4", inSlides: true },
  { id: "btree", label: "B-Tree", inSlides: true },
  { id: "red-black", label: "Red-Black", inSlides: false },
  { id: "hash", label: "Hash", inSlides: true },
  { id: "graph", label: "Graph", inSlides: true },
];

export const pointsByTopic = (e: Exam, topic: ExamTopic) =>
  e.items.filter((i) => i.topic === topic).reduce((n, i) => n + i.points, 0);

/** คืน % ของคะแนนเต็ม หรือ null ถ้าข้อสอบไม่ครบชุด เพราะแต่ละปีคะแนนเต็มไม่เท่ากัน */
export const shareByTopic = (e: Exam, topic: ExamTopic) =>
  e.status === "complete" && e.totalPoints ? (pointsByTopic(e, topic) / e.totalPoints) * 100 : null;

export function averageShare(kind: Exam["kind"], topic: ExamTopic) {
  const full = exams.filter((e) => e.kind === kind && e.status === "complete");
  return full.reduce((n, e) => n + (shareByTopic(e, topic) ?? 0), 0) / full.length;
}
