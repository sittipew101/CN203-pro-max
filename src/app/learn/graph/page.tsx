import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "Graphs" };

export default function GraphPage() {
  return (
    <ChapterMap topic="graph">
      <p>ตาม Lec05 ของอาจารย์ 9 หัวข้อ มีตัวเล่น BFS, DFS, connected components, topological sort, SCC, Prim, Dijkstra และ Bellman-Ford ที่ไล่ทีละบรรทัด ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
