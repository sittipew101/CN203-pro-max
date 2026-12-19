"use client";

import Link from "next/link";
import { useAccount } from "./useAccount";

/** แท็บบนสุดของหน้าโปรไฟล์ เพื่อน ผู้ดูแล แท็บผู้ดูแลขึ้นเฉพาะบัญชี admin (ภาพ 09) */
export function AccountTabs({ current }: { current: "profile" | "friends" | "admin" }) {
  const { profile } = useAccount();
  const tabs = [["profile", "/profile", "โปรไฟล์ของฉัน"], ["friends", "/friends", "เพื่อน"], ...(profile?.role === "admin" ? [["admin", "/admin", "ผู้ดูแล"]] : [])];
  return (
    <nav aria-label="บัญชี" className="flex gap-7 border-b border-hair">
      {tabs.map(([id, href, label]) => (
        <Link key={id} href={href} aria-current={id === current ? "page" : undefined}
          className={`-mb-px border-b-2 pb-3 text-lg ${id === current ? "border-green font-semibold" : "border-transparent text-ink-soft hover:text-ink"}`}>{label}</Link>
      ))}
    </nav>
  );
}
