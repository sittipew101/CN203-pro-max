import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "AVL Tree" };

export default function AvlPage() {
  return (
    <ChapterMap topic="avl">
      <p>ตาม Lec03A ของอาจารย์ 6 หัวข้อ แต่ละหัวข้อมีตัวเล่นหรือภาพให้ลองกด จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
