// ต้นไม้กับ array ใช้ role และสไตล์ชุดเดียวกัน ไฮไลต์จึงตรงกันทั้งสองที่
export type Phase = "compare" | "swap" | "stop" | "other";
export type Tags = Record<number, string[]>;

const W = 352; // กว้างพอให้ leaf 8 ตัวห่างกัน 44 ต่อ node ได้ 4 ชั้น (15 node)
const ROW = 70; // เว้นที่ให้ป้ายชื่อตัวแปร (เช่น largest) บรรทัดที่สองใต้เลข index
const R = 19;

const pos = (i: number) => {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  return { x: ((k + 0.5) / 2 ** d) * W, y: d * ROW + R + 8 };
};

// ตัวปัจจุบันพื้นเขียว ตัวที่เอามาเทียบ/สลับด้วย (เช่น largest, พ่อ) พื้นชมพู ทั้งคู่มีป้ายชื่อกำกับเสมอ
function look(i: number, focus: number[], phase: Phase, bad: number[], pink: number[]) {
  if (bad.includes(i)) return { fill: "fill-card", cell: "bg-card text-bad border-bad border-[3px]", ring: "solid" as const, text: "fill-bad", bad: true };
  if (!focus.includes(i)) return { fill: "fill-card", cell: "bg-card", ring: null, text: "fill-ink" };
  const p = pink.includes(i);
  const fill = p ? "fill-pink" : "fill-green", cell = p ? "bg-pink text-on-shape" : "bg-green text-on-shape";
  if (phase === "swap") return { fill, cell, ring: "dashed" as const, text: "fill-on-shape", pink: p };
  return { fill, cell, ring: phase === "compare" ? ("solid" as const) : null, text: "fill-on-shape", pink: p };
}

const ringCls = (ring: "solid" | "dashed" | null) => (ring === "dashed" ? "outline-dashed outline-2 outline-offset-2 outline-ink" : ring === "solid" ? "outline outline-2 outline-offset-2 outline-ink" : "");

interface Props {
  a: number[];
  focus?: number[];
  phase?: Phase;
  tags?: Tags;
  bad?: number[]; // node ที่ผิดกฎ heap ตอนตรวจก่อนเริ่ม
  hideArray?: boolean; // ให้ผู้เรียกวาดแถว array เอง (เช่นควิซที่ต้องกดช่อง)
  pink?: number[]; // ส่วนหนึ่งของ focus ที่เป็นตัวที่เอามาเทียบ ไม่ใช่ตัวปัจจุบัน
  n?: number; // ขนาด heap ปัจจุบัน ช่อง a[n..] คือส่วนที่เรียงแล้ว (heapSort) วาดในแถว array เท่านั้น
}

export function HeapViz({ a, focus = [], phase = "other", tags = {}, bad = [], pink = [], n = a.length, hideArray }: Props) {
  const show = (v: number) => (Number.isNaN(v) ? "" : v);
  // สูงตามขนาด array ไม่ใช่ n ตอนที่ heap หดในตัวเล่น กล่องจึงไม่เตี้ยลงและหน้าไม่กระตุก
  const levels = Math.max(1, Math.floor(Math.log2(Math.max(a.length, 1))) + 1);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${levels * ROW + 8}`} role="img" aria-label={`ต้นไม้ของ array ${a.slice(0, n).join(", ")}`} className="mx-auto block w-full max-w-md">
        {a.slice(0, n).map((_, i) => i > 0 && <line key={i} x1={pos((i - 1) >> 1).x} y1={pos((i - 1) >> 1).y} x2={pos(i).x} y2={pos(i).y} className="stroke-ink-soft" strokeWidth={1.5} />)}
        {a.slice(0, n).map((v, i) => {
          const { x, y } = pos(i);
          const s = look(i, focus, phase, bad, pink);
          return (
            <g key={i}>
              {s.ring && <circle cx={x} cy={y} r={R + 5} fill="none" className="stroke-ink" strokeWidth={2} strokeDasharray={s.ring === "dashed" ? "4 3" : undefined} />}
              <circle cx={x} cy={y} r={R} className={`${s.fill} ${s.bad ? "stroke-bad" : "stroke-ink"}`} strokeWidth={s.bad ? 3 : 1.5} />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={`font-mono text-[14px] font-bold ${s.text}`}>{show(v)}</text>
              <text x={x} y={y + R + 13} textAnchor="middle" className="font-mono text-[10px] fill-ink-soft">{i}</text>
              {tags[i] && <text x={x} y={y + R + 25} textAnchor="middle" className={`${s.pink ? "fill-pink-text" : "fill-green-text"} font-mono text-[10px] font-bold`}>{tags[i].join("·")}</text>}
            </g>
          );
        })}
      </svg>
      <ol aria-label="array" hidden={hideArray} className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-x-1.5 gap-y-2.5">
        {a.map((v, i) => {
          const s = look(i, focus, phase, bad, pink);
          const sorted = i >= n; // เรียงเสร็จแล้ว ใช้พื้น accent-soft ตาม DESIGN.md ("เสร็จแล้ว")
          return (
            <li key={i} className="flex flex-col items-center">
              <span className={`grid h-10 w-full place-items-center rounded-lg border border-hair font-mono text-sm font-bold ${sorted ? "bg-green-soft" : s.cell} ${ringCls(s.ring)}`}>{show(v)}</span>
              <span className="mt-0.5 font-mono text-[10px] leading-3 text-ink-soft">{i}</span>
              {tags[i] && <b className={`whitespace-nowrap font-mono text-[10px] leading-3 ${s.pink ? "text-pink-text" : "text-green-text"}`}>{tags[i].join("·")}</b>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
