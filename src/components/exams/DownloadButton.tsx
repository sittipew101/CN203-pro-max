"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account/useAccount";

/** อาจารย์อนุญาตให้แจกแล้ว (20 ธ.ค. 2569) ไฟล์อยู่ใน bucket private "files" ของ Supabase (supabase/migrations/0005_files.sql) */
export type DownloadState = "allowed" | "guest";

export function useDownloadState(): DownloadState {
  return useAccount().session ? "allowed" : "guest";
}

const SUB: Record<DownloadState, string> = {
  allowed: "ลายมือในบางไฟล์เป็นของรุ่นพี่ ไม่ใช่เฉลยจากอาจารย์",
  guest: "เข้าสู่ระบบก่อนถึงจะดาวน์โหลดได้",
};
export function DownloadSubtitle() {
  return <p className="mt-2 text-lg text-ink-soft">{SUB[useDownloadState()]}</p>;
}

/** path คือที่อยู่ใน bucket เช่น exams/mid-2565-2.pdf, name คือชื่อไฟล์ตอนบันทึกลงเครื่อง */
export function DownloadButton({ label, path, name }: { label: string; path: string; name: string }) {
  const { db, session } = useAccount();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const here = usePathname();
  if (!session || !db) return <Link href={`/login?next=${encodeURIComponent(here)}`} className="btn border-green-text text-sm text-green-text">เข้าสู่ระบบ</Link>;

  const download = async () => {
    setState("busy");
    // ลิงก์อายุ 60 วินาที พอให้เบราว์เซอร์เริ่มโหลด แต่ส่งต่อให้คนที่ไม่ได้ล็อกอินใช้ทีหลังไม่ได้
    const { data, error } = await db.storage.from("files").createSignedUrl(path, 60, { download: name });
    if (error || !data) return setState("error");
    setState("idle");
    window.location.assign(data.signedUrl);
  };
  return (
    <span className="flex items-center gap-3">
      {state === "error" && <span role="alert" className="text-sm text-pink-text">โหลดไม่สำเร็จ ลองอีกครั้ง</span>}
      <button type="button" onClick={download} disabled={state === "busy"} aria-label={`ดาวน์โหลด ${label}`} className="btn border-ink text-sm">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
        {state === "busy" ? "กำลังโหลด" : "ดาวน์โหลด"}
      </button>
    </span>
  );
}
