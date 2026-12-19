import type { Metadata } from "next";
import { ExamItems } from "@/components/ExamItems";
import { PageTitle } from "@/components/PageTitle";
import { averageShare, exams, examTopics, pointsByTopic, shareByTopic, type Exam } from "@/lib/exams";

export const metadata: Metadata = { title: "ข้อสอบเก่า" };

const pct = (n: number) => `${Math.round(n)}%`;
/** เว้นช่วงความเข้ม 48-62% ไว้ เพราะในโหมดมืดช่วงนั้นตัวหนังสือสีไหนก็อ่านยาก */
const strength = (n: number) => (n <= 40 ? n * 1.2 : Math.min(92, 62 + (n - 40) * 0.7));
const tint = (n: number) => ({ background: `color-mix(in oklab, var(--accent) ${Math.round(strength(n))}%, var(--card))` });
const onTint = (n: number) => (strength(n) >= 62 ? "text-on-accent" : "");

function ShareTable({ kind, title }: { kind: Exam["kind"]; title: string }) {
  const rows = exams.filter((e) => e.kind === kind).sort((a, b) => b.academicYear - a.academicYear);
  const cols = examTopics.filter((t) => rows.some((e) => pointsByTopic(e, t.id) > 0));
  return (
    <section className="mt-14">
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      <p className="mt-1 text-ink-soft">ตัวเลขคือ % ของคะแนนเต็มปีนั้น ช่องยิ่งเข้มยิ่งออกเยอะ</p>
      <div className="mt-5 overflow-x-auto card" tabIndex={0} role="region" aria-label={title}>
        <table className="w-full min-w-[42rem] text-center tabular-nums">
          <thead>
            <tr className="border-b-[1.5px] border-line">
              <th scope="col" className="px-4 py-3 text-left">ปีการศึกษา</th>
              {cols.map((t) => <th scope="col" key={t.id} className="px-2 py-3">{t.label}{!t.inSlides && <span className="block text-xs font-normal text-ink-soft">ไม่พบในสไลด์</span>}</th>)}
              <th scope="col" className="px-3 py-3">คะแนนเต็ม</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className="border-b border-faint">
                <th scope="row" className="whitespace-nowrap px-4 py-2 text-left font-semibold">{e.term ? `${e.term}/` : ""}{e.academicYear}{e.status === "partial" && <span className="block text-xs font-normal text-ink-soft">มีไม่ครบทุกข้อ</span>}</th>
                {cols.map((t) => {
                  const share = shareByTopic(e, t.id);
                  const pts = pointsByTopic(e, t.id);
                  if (share === null) return <td key={t.id} className="px-2 py-2 text-ink-soft">{pts ? `พบ ${pts} คะแนน` : "?"}</td>;
                  return <td key={t.id} className={`px-2 py-2 ${onTint(share)}`} style={share ? tint(share) : undefined}>{share ? pct(share) : "0"}</td>;
                })}
                <td className="px-3 py-2">{e.totalPoints ?? "?"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-[1.5px] border-line font-bold">
              <th scope="row" className="px-4 py-3 text-left">เฉลี่ยเฉพาะชุดที่ครบ</th>
              {cols.map((t) => <td key={t.id} className="px-2 py-3">{pct(averageShare(kind, t.id))}</td>)}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

export default function ExamsPage() {
  return (
    <>
      <PageTitle th="ข้อสอบเก่า" en="Past exams">
        <p>ขอบเขตสอบเปลี่ยนไปในแต่ละปี ใช้ดูแนวได้ แต่อย่าใช้ทำนายว่าปีนี้จะออกอะไร</p>
      </PageTitle>
      <ShareTable kind="midterm" title="มิดเทอม" />
      <ShareTable kind="final" title="ไฟนอล" />
      <ExamItems />
    </>
  );
}
