import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { HeapifyPlayer } from "@/components/player/HeapifyPlayer";

export const metadata: Metadata = { title: "Heap" };

export default function HeapPage() {
  return (
    <>
      <PageTitle th="ฮีป" en="Heap">
        <p className="hidden sm:block">เดินทีละบรรทัดของ maxHeapify ดูต้นไม้กับ array เปลี่ยนไปพร้อมกัน</p>
      </PageTitle>
      <HeapifyPlayer />
    </>
  );
}
