"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Glow } from "./Decor";
import { HeaderAuth } from "./HeaderAuth";
import { ThemeToggle } from "./ThemeToggle";

const links = [["/learn", "บทเรียน"], ["/homework", "การบ้าน"], ["/exams", "ข้อสอบเก่า"]] as const;

export function SiteHeader() {
  const path = usePathname();
  return (
    <>
      <Glow big={path === "/" || path === "/login"} />
      <header className="shell flex flex-wrap items-center gap-x-7 gap-y-2 py-6">
        <Link href="/" className="mr-auto font-display text-2xl font-bold">CN203</Link>
        <nav aria-label="เมนูหลัก" className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:gap-7">
          {links.map(([href, label]) => {
            const here = path === href || path.startsWith(`${href}/`);
            return (
              <Link key={href} href={href} aria-current={here ? "page" : undefined} className={`flex min-h-11 items-center border-b-2 pt-0.5 font-display ${here ? "border-green font-semibold" : "border-transparent hover:border-hair"}`}>{label}</Link>
            );
          })}
        </nav>
        <ThemeToggle />
        <HeaderAuth />
      </header>
    </>
  );
}
