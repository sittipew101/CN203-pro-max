/**
 * ลายตกแต่งสไตล์ template วาดใหม่ด้วยโค้ด สีตาม currentColor
 * เป็นของประดับล้วน จึงซ่อนจาก screen reader ทั้งหมด
 */
type P = { className?: string };
// ปัดทศนิยมให้ server กับ browser ได้ค่าเดียวกัน
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
};

export function Asterisk({ className }: P) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <path d={[0, 45, 90, 135].map((d) => `M${pt(48, d)}L${pt(48, d + 180)}`).join("")} stroke="currentColor" strokeWidth="11" />
    </svg>
  );
}

export function Wave({ className }: P) {
  return (
    <svg viewBox="0 0 170 30" className={className} fill="none" aria-hidden>
      <path d="M0 8c14 0 14 14 28 14S42 8 56 8s14 14 28 14S98 8 112 8s14 14 28 14 14-14 28-14" stroke="currentColor" strokeWidth="9" />
    </svg>
  );
}

export function Burst({ className, rays = 32 }: P & { rays?: number }) {
  const step = 360 / rays;
  const d = Array.from({ length: rays }, (_, i) => {
    const a = i * step;
    return `M${pt(12, a - step / 2)}L${pt(i % 2 ? 78 : 98, a)}L${pt(12, a + step / 2)}Z`;
  }).join("");
  return (
    <svg viewBox="-100 -100 200 200" className={className} fill="currentColor" aria-hidden>
      <circle r="13" />
      <path d={d} />
    </svg>
  );
}

export function Dots({ className, count = 14 }: P & { count?: number }) {
  return (
    <svg viewBox={`0 0 26 ${count * 10 + 22}`} className={className} fill="currentColor" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <g key={i}>
          <circle cx="4" cy={5 + i * 10} r="2.4" />
          <circle cx="21" cy={22 + i * 10} r="2.4" />
        </g>
      ))}
    </svg>
  );
}

/** โครงต้นไม้ลายเส้น แทนลายโพลีกอนใน template ให้เข้ากับวิชา */
export function TreeMesh({ className }: P) {
  const nodes: [number, number][] = [[100, 14], [52, 62], [148, 62], [26, 112], [78, 112], [122, 112], [174, 112]];
  return (
    <svg viewBox="0 0 200 128" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {nodes.slice(1).map(([x, y], i) => {
        const [px, py] = nodes[Math.floor(i / 2)];
        return <path key={i} d={`M${px} ${py}L${x} ${y}`} />;
      })}
      {nodes.map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="11" fill="var(--paper)" />)}
    </svg>
  );
}
