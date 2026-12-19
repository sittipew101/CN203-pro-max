import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "Sorting Algorithms II" };

export default function SortingPage() {
  return (
    <ChapterMap topic="sorting">
      <p>ตาม Lec02A และ Lec02B ของอาจารย์ 7 หัวข้อ มีตัวเล่น mergesort, quicksort, counting, radix และ bucket sort นับจำนวนการเทียบให้ ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
