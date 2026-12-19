import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "Graphs" };

export default function GraphPage() {
  return (
    <>
      <PageTitle th="กราฟ" en="Graphs">
        <p>ตาม Lec05 ของอาจารย์ 9 หัวข้อ มีตัวเล่น BFS, DFS, connected components, topological sort, SCC, Prim, Dijkstra และ Bellman-Ford ที่ไล่ทีละบรรทัด ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="graph" />
      <ChapterMap topic="graph" />
    </>
  );
}
