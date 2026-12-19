"use client";

import Link from "next/link";
import { useSession } from "@/components/AuthPanel";

/** ล็อกอินอยู่ = ลิงก์โปรไฟล์ + ปุ่มออกจากระบบ ไม่งั้นเป็นปุ่มเข้าสู่ระบบ */
export function HeaderAuth() {
  const { db, session } = useSession();
  if (db && session)
    return (
      <>
        <Link href="/profile" className="flex min-h-11 items-center font-display hover:underline">โปรไฟล์</Link>
        <button type="button" onClick={() => db.auth.signOut()} className="btn border-ink text-sm">ออกจากระบบ</button>
      </>
    );
  return <Link href="/login" className="btn-primary text-sm">เข้าสู่ระบบ</Link>;
}
