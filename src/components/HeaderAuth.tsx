"use client";

import Link from "next/link";
import { useSession } from "@/components/AuthPanel";

const cls = "rounded-xl border-[1.5px] border-on-accent bg-accent px-4 py-2 font-semibold text-on-accent hover:brightness-105";

/** ล็อกอินอยู่ = ลิงก์โปรไฟล์ + ปุ่มออกจากระบบ ไม่งั้นเป็นปุ่มเข้าสู่ระบบ */
export function HeaderAuth() {
  const { db, session } = useSession();
  if (db && session)
    return (
      <>
        <Link href="/profile" className="py-2 font-medium decoration-accent decoration-4 underline-offset-4 hover:underline">โปรไฟล์</Link>
        <button type="button" onClick={() => db.auth.signOut()} className={cls}>ออกจากระบบ</button>
      </>
    );
  return <Link href="/login" className={cls}>เข้าสู่ระบบ</Link>;
}
