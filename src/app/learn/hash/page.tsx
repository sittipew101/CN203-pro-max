import type { Metadata } from "next";
import { ChapterMap } from "@/components/lesson/ChapterMap";

export const metadata: Metadata = { title: "Hash Tables" };

export default function HashPage() {
  return (
    <ChapterMap topic="hash">
      <p>ตาม Lec04 ของอาจารย์ 8 หัวข้อ มีตัวเล่น insert/search ของ chaining, linear, quadratic และ double hashing นับ probe length ให้ทุกครั้ง ท้ายบทมีควิซ</p>
    </ChapterMap>
  );
}
