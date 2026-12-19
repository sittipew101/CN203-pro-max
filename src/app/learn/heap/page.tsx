import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "Heap" };

export default function HeapPage() {
  return (
    <ChapterMap topic="heap">
      <p>ตาม Lec01 ของอาจารย์ 10 หัวข้อ แต่ละหัวข้อมีตัวเล่นหรือภาพให้ลองกด จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
