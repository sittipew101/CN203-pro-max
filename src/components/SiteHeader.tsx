import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const links = [["/learn", "บทเรียน"], ["/homework", "การบ้าน"], ["/exams", "ข้อสอบเก่า"]] as const;

export function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
      <Link href="/" className="mr-auto font-display text-2xl font-extrabold">CN203</Link>
      <nav aria-label="เมนูหลัก" className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:gap-6">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="py-2 font-medium decoration-accent decoration-4 underline-offset-4 hover:underline">{label}</Link>
        ))}
      </nav>
      <ThemeToggle />
      <Link href="/login" className="rounded-xl border-[1.5px] border-on-accent bg-accent px-4 py-2 font-semibold text-on-accent hover:brightness-105">เข้าสู่ระบบ</Link>
    </header>
  );
}
