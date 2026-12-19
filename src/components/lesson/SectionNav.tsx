import Link from "next/link";

type L = { href: string; label: string } | null;

/** ท้ายหัวข้อ: ลิงก์ก่อนหน้าซ้าย ปุ่มจบหัวข้อกลาง ลิงก์ถัดไปขวา */
export function SectionNav({ prev, next, done }: { prev: L; next: L; done?: React.ReactNode }) {
  const cls = "flex min-h-11 items-center font-display font-semibold text-green-text hover:underline";
  return (
    <nav aria-label="หัวข้อก่อนหน้าและถัดไป" className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
      {prev ? <Link href={prev.href} lang="en" className={cls}><span className="sr-only">ก่อนหน้า </span>{prev.label}</Link> : <span />}
      {done ?? <span />}
      {next ? <Link href={next.href} lang="en" className={`${cls} justify-end text-right`}><span className="sr-only">ถัดไป </span>{next.label}</Link> : <span />}
    </nav>
  );
}
