import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "2-3-4 Tree" };

export default function Tree234Page() {
  return (
    <ChapterMap topic="tree-234">
      <p>ตาม Lec03B ของอาจารย์ 12 หัวข้อ มีตัวเล่น insert และ delete ทั้งแบบ bottom-up และ top-down จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
