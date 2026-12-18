import Link from "next/link";

type L = { href: string; label: string } | null;

/** ปุ่มก่อนหน้า/ถัดไปท้ายหัวข้อ */
export function SectionNav({ prev, next }: { prev: L; next: L }) {
  const cls = "flex min-h-14 flex-col justify-center card px-4 py-2 hover:bg-accent-soft";
  return (
    <nav aria-label="หัวข้อก่อนหน้าและถัดไป" className="col-read mt-12 grid gap-3 sm:grid-cols-2">
      {prev ? <Link href={prev.href} className={cls}><span className="text-sm text-ink-soft"><span aria-hidden>← </span>ก่อนหน้า</span><span lang="en" className="font-semibold">{prev.label}</span></Link> : <span />}
      {next && <Link href={next.href} className={`${cls} sm:text-right`}><span className="text-sm text-ink-soft">ถัดไป<span aria-hidden> →</span></span><span lang="en" className="font-semibold">{next.label}</span></Link>}
    </nav>
  );
}
