"use client";

import Link from "next/link";
import { Avatar } from "@/components/account/Avatar";
import { useAccount } from "@/components/account/useAccount";

/** ล็อกอินอยู่ = รูปกับชื่อ (ไปหน้าโปรไฟล์) + ปุ่มออกจากระบบ ไม่งั้นเป็นปุ่มเข้าสู่ระบบ (ภาพ 09) */
export function HeaderAuth() {
  const { db, session, profile, avatarUrl } = useAccount();
  if (session === undefined) return <span className="w-28" aria-hidden />;
  if (db && session)
    return (
      <>
        <Link href="/profile" className="flex min-h-11 items-center gap-3 font-display font-semibold hover:underline">
          <Avatar name={profile?.name ?? null} url={avatarUrl} size={40} />
          {profile?.name && <span className="max-w-40 truncate">{profile.name}</span>}
          <span className="sr-only">โปรไฟล์</span>
        </Link>
        <button type="button" onClick={() => db.auth.signOut()} className="btn border-ink text-sm">ออกจากระบบ</button>
      </>
    );
  return <Link href="/login" className="btn-primary text-sm">เข้าสู่ระบบ</Link>;
}
