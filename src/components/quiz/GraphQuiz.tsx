"use client";

import { graphCards } from "@/content/graphCards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type GKind } from "@/lib/quiz/graphQuiz";
import { Flashcards } from "./Flashcards";
import { GraphQuestionView } from "./GraphQuestions";
import { Quiz, type QuizConfig } from "./Quiz";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "degree", "adj-sum"] },
    { id: "understand", label: "เข้าใจ", modes: ["bfs-order", "dfs-time", "topo-valid", "cc-count", "scc-count", "order-lines"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-prim", "do-dijkstra", "do-bf"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-prim", "exam-bf", "exam-dijkstra", "exam-topo"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", degree: "in/out-degree", "adj-sum": "ผลรวมความยาว adjacency list", "bfs-order": "ลำดับของ BFS", "dfs-time": "เวลา d/f ของ DFS", "topo-valid": "topological order ที่ถูก",
    "cc-count": "นับ connected component", "scc-count": "นับ SCC", "order-lines": "เรียงบรรทัดโค้ด", "do-prim": "ไล่ Prim เอง", "do-dijkstra": "ไล่ Dijkstra เอง", "do-bf": "ไล่ Bellman-Ford เอง",
    "exam-prim": "แนวข้อสอบ 2/2558: Prim", "exam-bf": "แนวข้อสอบ 2/2558: Bellman-Ford", "exam-dijkstra": "แนวข้อสอบ 2/2558: Dijkstra", "exam-topo": "แนวข้อสอบ 2/2559: topological sort",
  },
  skillPrefix: "graph",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={graphCards} skill="graph-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <GraphQuestionView q={makeQuestion(kind as GKind, seed)} onAnswered={onAnswered} />,
};

export const GraphQuiz = () => <Quiz config={config} />;
