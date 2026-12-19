"use client";

import Link from "next/link";
import { useAccount } from "@/components/account/useAccount";

/** ยังไม่ได้รับอนุญาตจากอาจารย์ให้แจกไฟล์ ทุกชุดจึงเป็น "รออนุญาต" (ภาพ 08.5) เปลี่ยนเป็น true เมื่อได้รับอนุญาตและมีที่เก็บไฟล์แล้ว */
export const DOWNLOADS_ALLOWED = false;
export type DownloadState = "allowed" | "pending" | "guest";

export function useDownloadState(): DownloadState {
  const { session } = useAccount();
  if (!DOWNLOADS_ALLOWED) return "pending";
  return session ? "allowed" : "guest";
}

const SUB: Record<DownloadState, string> = {
  allowed: "ดาวน์โหลดได้เมื่อเข้าสู่ระบบแล้ว ลายมือในบางไฟล์เป็นของรุ่นพี่ ไม่ใช่เฉลยจากอาจารย์",
  pending: "ยังไม่เปิดให้ดาวน์โหลด รออาจารย์อนุญาตก่อน ระหว่างนี้ดูสถิติและแนวข้อสอบในแท็บอื่นได้",
  guest: "เข้าสู่ระบบก่อนถึงจะดาวน์โหลดได้ ส่วนสถิติและแนวข้อสอบดูได้เลย",
};
export function DownloadSubtitle() {
  return <p className="mt-2 text-lg text-ink-soft">{SUB[useDownloadState()]}</p>;
}

export function DownloadButton({ label }: { label: string }) {
  const state = useDownloadState();
  if (state === "pending") return <span aria-label={`${label} รออนุญาต`} className="btn border-dashed border-ink-soft text-sm text-ink-soft">รออนุญาต</span>;
  if (state === "guest") return <Link href="/login?next=%2Fexams%3Ftab%3Ddownload" className="btn border-green-text text-sm text-green-text">เข้าสู่ระบบ</Link>;
  // shortcut: ยังไม่มีที่เก็บไฟล์ ปุ่มนี้ยังกดไม่ได้ ใส่ลิงก์ไฟล์เมื่ออัปโหลดแล้ว
  return (
    <button type="button" disabled aria-label={`ดาวน์โหลด ${label}`} className="btn border-ink text-sm">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>ดาวน์โหลด
    </button>
  );
}
