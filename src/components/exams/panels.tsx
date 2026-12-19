import analysis from "@/content/examAnalysis.json";
import { Asterisk } from "@/components/Decor";
import { examTopics, exams } from "@/lib/exams";
import {
  completeYears, downloads, homeworkOrigin, patternItems, patternRows, practiceStat, styleShares, timePlan, topicShares, type Kind, type Style,
} from "@/lib/examStats";
import { styleBg, topicBg, topicLabel } from "./colors";
import { DownloadButton, DownloadSubtitle } from "./DownloadButton";
import { PatternTable } from "./PatternTable";

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-4xl">{children}</h2>;
const Sub = ({ children }: { children: React.ReactNode }) => <p className="mt-2 text-lg text-ink-soft">{children}</p>;

/** แถบซ้อนต่อปี ป้ายในแถบแสดงเมื่อกว้างพอ */
function Stacked({ rows, legend }: { rows: { year: number; parts: { key: string; label: string; pct: number; bg: string }[] }[]; legend: { label: string; bg: string }[] }) {
  return (
    <>
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-ink-soft">
        {legend.map((l) => <li key={l.label} className="flex items-center gap-2"><span aria-hidden className={`size-3.5 rounded ${l.bg}`} />{l.label}</li>)}
      </ul>
      <ul className="mt-5 space-y-2.5">
        {rows.map((r) => (
          <li key={r.year} className="flex items-center gap-3">
            <span className="w-11 text-ink-soft tabular-nums">{r.year}</span>
            <span className="flex h-9 flex-1 gap-[3px]" aria-label={r.parts.map((p) => `${p.label} ${Math.round(p.pct)}%`).join(", ")} role="img">
              {r.parts.map((p) => (
                <span key={p.key} title={`${p.label} ${Math.round(p.pct)}%`} style={{ flexBasis: `${p.pct}%` }}
                  className={`grid min-w-0 shrink grow-0 place-items-center overflow-hidden whitespace-nowrap rounded-md text-sm font-semibold text-on-shape ${p.bg}`}>
                  {/* แถบกว้างราว 5px ต่อ 1% ตัวอักษรราว 8px: ใส่ชื่อเมื่อพอ ไม่งั้นใส่แค่ % */}
                  {p.label && p.pct >= (p.label.length + 5) * 1.7 ? `${p.label} ${Math.round(p.pct)}%` : p.pct >= 7 ? `${Math.round(p.pct)}%` : ""}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Overview({ kind }: { kind: Kind }) {
  const a = analysis[kind];
  const years = completeYears(kind).toReversed();
  const topics = examTopics.map((t) => t.id).filter((t) => years.some((y) => topicShares(kind, y).some((s) => s.topic === t)));
  const styles = (Object.keys(analysis.styles) as Style[]).filter((s) => years.some((y) => styleShares(kind, y).some((x) => x.style === s)));
  const last = (k: Kind) => Math.max(...exams.filter((e) => e.kind === k).map((e) => e.academicYear));
  const rb = exams.filter((e) => e.items.some((i) => i.topic === "red-black")).map((e) => e.academicYear);
  return (
    <>
      <H2>{a.headline}</H2>
      <p className="mt-3 max-w-[820px] text-lg">{a.lead}</p>
      <div className="mt-10 grid grid-cols-3 gap-12">
        {a.figures.map((f) => (
          <div key={f.label} className="border-t border-ink pt-5">
            <p className="font-display text-5xl font-bold text-green-text">{f.value}</p>
            <p className="mt-2 text-ink-soft">{f.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-14 grid grid-cols-2 gap-14">
        <section>
          <h3 className="text-3xl">สัดส่วนเรื่องในแต่ละปี</h3>
          <Stacked legend={topics.map((t) => ({ label: topicLabel[t], bg: topicBg[t] }))}
            rows={years.map((y) => ({ year: y, parts: topicShares(kind, y).map((s) => ({ key: s.topic, label: topicLabel[s.topic], pct: s.pct, bg: topicBg[s.topic] })) }))} />
        </section>
        <section>
          <h3 className="text-3xl">ถามแบบไหน</h3>
          <Stacked legend={styles.map((s) => ({ label: analysis.styles[s], bg: styleBg[s] }))}
            rows={years.map((y) => ({ year: y, parts: styleShares(kind, y).map((s) => ({ key: s.style, label: "", pct: s.pct, bg: styleBg[s.style] })) }))} />
          <p className="mt-5">{a.styleNote}</p>
        </section>
      </div>
      <aside className="mt-14 rounded-[20px] bg-green-soft px-8 py-7">
        <h3 className="text-2xl">ขอบเขตสอบเทอมนี้รอประกาศ</h3>
        <p className="mt-2">ตัวเลขในหน้านี้นับจากข้อสอบเก่าเท่านั้น ใช้ดูแนวได้ แต่บอกไม่ได้ว่าเทอมนี้จะออกอะไร</p>
        <p className="mt-3 text-sm text-ink-soft">มิดเทอมมีถึงปี {last("midterm")} ไฟนอลมีถึงปี {last("final")} ส่วน Red-Black Tree ออกปี {rb.join(" และ ")} แต่ไม่พบในสไลด์ชุดปัจจุบัน</p>
      </aside>
    </>
  );
}

function Stats({ kind }: { kind: Kind }) {
  const rows = patternRows(kind);
  const items = Object.fromEntries(rows.map((r) => [r.id, patternItems(kind, [r.id])]));
  const max = Math.max(...rows.flatMap((r) => r.cells.map((c) => c.points ?? 0)));
  return (
    <>
      <H2>แต่ละแนวออกปีไหน กี่คะแนน</H2>
      <Sub>ยิ่งเข้มยิ่งได้คะแนนเยอะ กดชื่อแนวเพื่อดูว่าปีนั้นถามอะไร</Sub>
      <div className="mt-6"><PatternTable rows={rows} items={items} max={max} /></div>
    </>
  );
}

function Practice({ kind }: { kind: Kind }) {
  const a = analysis[kind];
  const plan = timePlan(kind);
  const most = Math.max(...plan.rows.map((r) => r.minutes));
  return (
    <>
      <H2>แนวที่ควรฝึกก่อน</H2>
      <Sub>เรียงจากจำนวนชุดที่ออก คะแนนเฉลี่ย และชุดล่าสุด</Sub>
      <ol className="mt-8 grid grid-cols-3 gap-x-10 gap-y-12">
        {a.practice.map((p) => (
          <li key={p.rank} className="flex flex-col">
            <div className="flex items-center gap-3" aria-hidden>
              <span className="font-display text-3xl font-bold text-pink-text">{p.rank}</span>
              <span className="h-px flex-1 bg-ink" />
              <Asterisk className="size-4 text-ink" />
            </div>
            <h3 className="mt-2 text-xl">{p.title}</h3>
            <p className="mt-1 font-display font-semibold text-green-text">{"stat" in p && p.stat ? p.stat : practiceStat(kind, p.patterns)}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5">{p.asks.map((q) => <li key={q}>{q}</li>)}</ul>
            <p className="mt-3 rounded-xl bg-pink-soft px-4 py-3"><b className="font-display text-pink-text">ระวัง</b> {p.caution}</p>
            <p className="mt-3 text-sm text-ink-soft">ฝึกจาก {p.practiseFrom}</p>
          </li>
        ))}
      </ol>
      <section className="mt-16 max-w-[640px]">
        <h3 className="text-2xl">{plan.title}</h3>
        <ul className="mt-5 space-y-3">
          {plan.rows.map((r) => (
            <li key={r.label} className="flex items-center gap-4">
              <span className="w-16 font-display font-semibold">{r.label}</span>
              <span className="h-3 flex-1"><span className="block h-full rounded-full bg-green" style={{ width: `${(r.minutes / most) * 100}%` }} /></span>
              <span className="w-16 text-right tabular-nums">{r.minutes} นาที</span>
            </li>
          ))}
        </ul>
        <p className="mt-5">{a.strictNote}</p>
      </section>
    </>
  );
}

function Repeats({ kind }: { kind: Kind }) {
  const h = homeworkOrigin();
  const most = Math.max(...h.byTopic.map((t) => t.count));
  return (
    <>
      <H2>ข้อที่กลับมาออกซ้ำ</H2>
      <Sub>เทียบจากตัวโจทย์จริงทุกคู่</Sub>
      <ul className="mt-6 divide-y divide-hair border-y border-hair">
        {analysis[kind].repeats.map((r) => (
          <li key={r.from + r.to} className="grid grid-cols-[200px_56px_200px_1fr_auto] items-center gap-2 py-4">
            <span className="font-display font-semibold">{r.from}</span>
            <span aria-label="กลับมาใน" className="text-2xl text-pink-text">→</span>
            <span className="font-display font-semibold">{r.to}</span>
            <span>{r.what}</span>
            <span className={`rounded-full px-3 py-0.5 text-sm font-semibold ${r.kind === "โจทย์เดิม" ? "bg-pink-soft text-pink-text" : "bg-green-soft text-green-text"}`}>{r.kind}</span>
          </li>
        ))}
      </ul>
      <section className="mt-14 max-w-[640px]">
        <h3 className="text-2xl">การบ้านมาจากข้อสอบเก่า</h3>
        <p className="mt-3">{h.sourced} จาก {h.total} ข้อใน Hw01–Hw10 ระบุว่ามาจากข้อสอบ ปีที่ระบุอยู่ช่วง {h.from}–{h.to}</p>
        <ul className="mt-4 space-y-2">
          {h.byTopic.map((t) => (
            <li key={t.label} className="flex items-center gap-4">
              <span className="w-16 font-display font-semibold">{t.label}</span>
              <span className="h-2.5 flex-1">{t.count > 0 && <span className="block h-full rounded-full bg-pink" style={{ width: `${(t.count / most) * 100}%` }} />}</span>
              <span className="w-12 text-right tabular-nums">{t.count} ข้อ</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Download({ kind }: { kind: Kind }) {
  return (
    <>
      <H2>ดาวน์โหลดข้อสอบเก่า</H2>
      <DownloadSubtitle />
      <ul className="mt-6 divide-y divide-hair border-t border-hair">
        {downloads(kind).map((d) => (
          <li key={d.id} className="grid grid-cols-[214px_1fr_120px_80px_auto] items-center gap-4 py-3">
            <span className="font-display text-xl font-bold">{d.label}</span>
            <span>{d.desc}</span>
            <span className="text-pink-text">{d.handwriting ? "มีลายมือปน" : ""}</span>
            <span className="text-ink-soft tabular-nums">{d.pages} หน้า</span>
            <DownloadButton label={d.label} path={`exams/${d.id}.pdf`} name={`CN203 ${d.label.replace("/", "-")}.pdf`} />
          </li>
        ))}
      </ul>
    </>
  );
}

export const examPanels = Object.fromEntries((["midterm", "final"] as const).map((k) => [k, {
  overview: <Overview kind={k} />, stats: <Stats kind={k} />, practice: <Practice kind={k} />, repeats: <Repeats kind={k} />, download: <Download kind={k} />,
}])) as Record<Kind, Record<"overview" | "stats" | "practice" | "repeats" | "download", React.ReactNode>>;
