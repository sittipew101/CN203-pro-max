import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "B-Trees" };

export default function BTreePage() {
  return (
    <ChapterMap topic="btree">
      <p>ตาม Lec03C ของอาจารย์ 13 หัวข้อ มีตัวเล่น search, insert และ delete (ตาม pseudocode ในไฟล์ B-Tree Delete) นับ disk-read/disk-write ให้ทุกครั้ง ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
