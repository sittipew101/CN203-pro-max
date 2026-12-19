"use client";

import type { ComponentType } from "react";
import { useProgress } from "@/components/lesson/useProgress";
import { STAGE_TOPICS, topicPlan } from "@/lib/quiz/topicStages";
import { AvlQuestionView } from "../AvlQuestions";
import { BTreeQuestionView } from "../BTreeQuestions";
import { GraphQuestionView } from "../GraphQuestions";
import { HashQuestionView } from "../HashQuestions";
import { SortQuestionView } from "../SortQuestions";
import { T234QuestionView } from "../T234Questions";
import { QuestionStage } from "./QuestionStage";
import { StageQuiz, type StageConfig } from "./StageQuiz";

type View = ComponentType<{ q: never; onResult?: (ok: boolean) => void }>;

// หัวข้อของด่าน ย้ายมาจากชื่อโหมดของควิซแบบเลือกระดับเดิม
const TOPICS: Record<string, { View: View; title: Record<string, string> }> = {
  sorting: { View: SortQuestionView as View, title: { stable: "stable หรือไม่", "pivot-index": "partition คืนค่า q เท่าไร", "partition-result": "array หลัง partition", "cmp-count": "นับการเทียบตอน merge", "count-array": "ค่าใน C ของ counting sort", "order-lines": "เรียงบรรทัดโค้ด", "do-it": "ไล่ quicksort เอง", "radix-pass": "radix sort ทีละรอบ", "exam-merge": "แนว Hw09: จำนวนครั้งที่เทียบ", "exam-lower": "ขอบล่างของ comparison sort", "exam-quick": "worst case ของ quicksort" } },
  avl: { View: AvlQuestionView as View, title: { "bf-of": "คำนวณ BF", "find-case": "เลือก case การหมุน", "spot-error": "จับผิดภาพ", "order-lines": "เรียงขั้นตอน", "do-it": "ทำ insert/remove เอง", "build-table": "เติมตารางทีละ insert", "exam-result": "แนวข้อสอบ: ผลของ insert/remove", "exam-fill": "แนวกลางภาค 2/2565: ใส่ key", "exam-min": "แนว Hw03 และกลางภาค: node น้อยสุด" } },
  "tree-234": { View: T234QuestionView as View, title: { "is-valid": "ใช่ 2-3-4 tree ไหม", "split-key": "key ไหนขึ้นตอน split", "which-op": "transfer หรือ fusion", "spot-error": "จับผิดผลลัพธ์", "order-lines": "เรียงขั้นตอน", "do-it": "ทำ insert/delete เอง", "build-table": "เติมตารางทีละ insert", "exam-final": "แนว Hw04: วาดผลลัพธ์ (preorder)", "exam-count": "แนวข้อสอบ: นับ split/transfer/fusion", "exam-nh": "แนว Hw04-05: ความสูงและจำนวน key" } },
  btree: { View: BTreeQuestionView as View, title: { "is-valid": "ใช่ B-tree ไหม", "split-key": "key ไหนขึ้นตอน split", "which-case": "กรณีของ delete", "spot-error": "จับผิดผลลัพธ์", "order-lines": "เรียงบรรทัดโค้ด", "do-it": "ทำ insert/delete เอง", "build-table": "เติมตารางทีละ insert", "exam-final": "แนว Hw06: วาดผลลัพธ์ (preorder)", "exam-count": "แนวข้อสอบ: นับ split/transfer/fusion", "exam-nh": "แนว Hw05: ความสูงและจำนวน key", "exam-order": "แนว Hw06 ข้อ 1: ลำดับ insert" } },
  hash: { View: HashQuestionView as View, title: { index: "คำนวณ h(k)", cluster: "ลำดับช่องของ key ที่ชนกัน", "next-cell": "key ไปลงช่องไหน", "order-lines": "เรียงบรรทัดโค้ด", "exam-formula": "ค่าเฉลี่ย probe ตามสูตร", "do-it": "ทำ insert เอง", "build-table": "เติมตารางทีละ key", "exam-sum": "แนว Hw08: probe length รวม", "exam-design": "แนว Hw08: ออกแบบขนาดตาราง", "exam-gcd": "แนว Hw07 ข้อ 1: hash function ที่ไม่กระจาย", "exam-cluster": "แนว Hw07 ข้อ 2: key ชนกันหมด" } },
  graph: { View: GraphQuestionView as View, title: { degree: "in/out-degree", "adj-sum": "ผลรวมความยาว adjacency list", "bfs-order": "ลำดับของ BFS", "dfs-time": "เวลา d/f ของ DFS", "topo-valid": "topological order ที่ถูก", "cc-count": "นับ connected component", "scc-count": "นับ SCC", "order-lines": "เรียงบรรทัดโค้ด", "do-prim": "ไล่ Prim เอง", "do-dijkstra": "ไล่ Dijkstra เอง", "do-bf": "ไล่ Bellman-Ford เอง", "exam-prim": "แนวข้อสอบ 2/2558: Prim", "exam-bf": "แนวข้อสอบ 2/2558: Bellman-Ford", "exam-dijkstra": "แนวข้อสอบ 2/2558: Dijkstra", "exam-topo": "แนวข้อสอบ 2/2559: topological sort" } },
};

/** ควิซท้ายบทแบบด่าน 5 ด่านของบทอื่นนอกจาก Heap: กดเริ่มแล้วสุ่มคละชนิด ไม่มีหน้าเลือกระดับ */
export function TopicStageQuiz({ topic }: { topic: string }) {
  const { ready, progress } = useProgress();
  if (!ready) return <p className="mt-16 text-center text-ink-soft">กำลังสุ่มด่าน</p>;
  const def = STAGE_TOPICS[topic];
  const { View, title } = TOPICS[topic];
  const config: StageConfig = {
    storageKey: `cn203-quiz:${topic}:final`,
    exitHref: `/learn/${topic}`,
    exitLabel: "กลับแผนที่บท",
    plan: (seed) => topicPlan(topic, seed, progress.weakest(3, def.cardSkill.replace("-concepts", ""))),
    cards: def.cards,
    cardSkill: def.cardSkill,
    renderStage: (spec, finish) => {
      const q = def.make(spec.kind, spec.seed) as never;
      return { title: title[spec.kind] ?? "ตอบด่านนี้", body: <QuestionStage render={(onResult) => <View q={q} onResult={onResult} />} onDone={finish} /> };
    },
  };
  return <StageQuiz key={topic} config={config} />;
}
