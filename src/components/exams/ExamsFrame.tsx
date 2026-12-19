import Link from "next/link";
import type { Kind, Tab } from "@/lib/examStats";

const TAB_INFO: [Tab, string, string][] = [
  ["overview", "ภาพรวม", "เรื่องไหนออกเยอะ และถามแบบไหน"],
  ["stats", "สถิติรายแนว", "แต่ละแนวออกปีไหน กี่คะแนน"],
  ["practice", "แนวที่ควรฝึก", "6 แนวที่คุ้มสุด พร้อมจุดที่ต้องระวัง"],
  ["repeats", "ข้อที่ออกซ้ำ", "โจทย์ปีไหนกลับมาปีไหน"],
  ["download", "ดาวน์โหลดข้อสอบ", "ไฟล์ PDF ของแต่ละชุด"],
];
const href = (kind: Kind, tab: Tab) => `/exams?kind=${kind}&tab=${tab}`;

/** หัวหน้า สวิตช์มิดเทอม/ไฟนอล และแท็บ 5 อัน (ภาพ 08) ทั้งสองอย่างอยู่ใน URL */
export function ExamsFrame({ kind, tab, panels }: { kind: Kind; tab: Tab; panels: Record<Kind, Record<Tab, React.ReactNode>> }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-6xl">ข้อสอบเก่า</h1>
        <nav aria-label="ชุดข้อสอบ" className="flex rounded-full bg-green-soft p-1">
          {(["midterm", "final"] as const).map((k) => (
            <Link key={k} href={href(k, tab)} replace scroll={false} aria-current={k === kind ? "page" : undefined}
              className={`min-h-12 content-center rounded-full px-7 font-display text-lg font-semibold ${k === kind ? "bg-green-text text-on-green-text" : "text-green-text hover:bg-card/60"}`}>{k === "midterm" ? "มิดเทอม" : "ไฟนอล"}</Link>
          ))}
        </nav>
      </div>
      <nav aria-label="หัวข้อ" className="mt-8 grid grid-cols-5 border-b border-hair">
        {TAB_INFO.map(([id, title, sub]) => (
          <Link key={id} href={href(kind, id)} replace scroll={false} aria-current={id === tab ? "page" : undefined}
            className={`-mb-px mr-6 border-b-[3px] px-1 pb-4 ${id === tab ? "border-green" : "border-transparent hover:border-hair"}`}>
            <span className="block font-display text-lg font-semibold">{title}</span>
            <span className="block text-sm text-ink-soft">{sub}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-12">{panels[kind][tab]}</div>
    </>
  );
}
