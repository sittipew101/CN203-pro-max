import type { Card } from "@/content/cards";
import { avlCards } from "@/content/avlCards";
import { btreeCards } from "@/content/btreeCards";
import { graphCards } from "@/content/graphCards";
import { hashCards } from "@/content/hashCards";
import { sortCards } from "@/content/sortCards";
import { t234Cards } from "@/content/t234Cards";
import * as avl from "./avlQuiz";
import * as btree from "./btreeQuiz";
import * as graph from "./graphQuiz";
import * as hash from "./hashQuiz";
import * as sort from "./sortQuiz";
import * as t234 from "./t234Quiz";
import { planSession, type StageSpec } from "./session";

// ควิซท้ายบทแบบด่าน (5 ด่าน) ของบทอื่นนอกจาก Heap ใช้โจทย์ชุดเดิมของแต่ละบท บวกแฟลชการ์ด
// Heap มีด่านเฉพาะ (ลากเติมคำ ลากจับคู่ เช็คระหว่างบท) อยู่ใน heapStages.ts

export interface StageTopic {
  kinds: readonly string[];
  make: (kind: string, seed: number) => { id: string };
  skillKinds: Record<string, readonly string[]>;
  cards: Card[];
  cardSkill: string;
}

const def = <K extends string>(kinds: readonly K[], make: (k: K, s: number) => { id: string }, skillKinds: Record<string, readonly K[]>, cards: Card[], cardSkill: string): StageTopic =>
  ({ kinds, make: make as StageTopic["make"], skillKinds, cards, cardSkill });

export const STAGE_TOPICS: Record<string, StageTopic> = {
  sorting: def(sort.SORT_KINDS, sort.makeQuestion, sort.SKILL_KINDS, sortCards, "sort-concepts"),
  avl: def(avl.AVL_KINDS, avl.makeQuestion, avl.SKILL_KINDS, avlCards, "avl-concepts"),
  "tree-234": def(t234.T234_KINDS, t234.makeQuestion, t234.SKILL_KINDS, t234Cards, "t234-concepts"),
  btree: def(btree.BTREE_KINDS, btree.makeQuestion, btree.SKILL_KINDS, btreeCards, "btree-concepts"),
  hash: def(hash.HASH_KINDS, hash.makeQuestion, hash.SKILL_KINDS, hashCards, "hash-concepts"),
  graph: def(graph.GRAPH_KINDS, graph.makeQuestion, graph.SKILL_KINDS, graphCards, "graph-concepts"),
};

/** id ตามเนื้อโจทย์ seed ต่างกันแต่โจทย์เหมือนกันนับเป็นข้อเดียวกัน */
export function topicIdOf(topic: string, kind: string, seed: number): string {
  return `${kind}:${JSON.stringify({ ...STAGE_TOPICS[topic].make(kind, seed), id: "" })}`;
}

/** ท้ายบท 5 ด่าน คละทุกชนิดของบท ชนิดที่ซ่อมทักษะที่พลาดออกบ่อยขึ้น 3 เท่า */
export function topicPlan(topic: string, seed: number, weak: string[]): StageSpec[] {
  const t = STAGE_TOPICS[topic];
  const kinds = [...t.kinds, "cards"];
  const repair: Record<string, readonly string[]> = { ...t.skillKinds, [t.cardSkill]: [...(t.skillKinds[t.cardSkill] ?? []), "cards"] };
  const weights = Object.fromEntries(kinds.map((k) => [k, weak.some((s) => repair[s]?.includes(k)) ? 3 : 1]));
  return planSession({ seed, length: 5, kinds, weights, idOf: (k, s) => topicIdOf(topic, k, s), cardPool: t.cards.map((c) => c.id) });
}
