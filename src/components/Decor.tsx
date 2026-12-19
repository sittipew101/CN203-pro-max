/**
 * ของตกแต่งตาม docs/DESIGN.md วาดด้วย SVG/CSS เป็นของประดับล้วน จึงซ่อนจาก screen reader
 * ดอกไม้ใช้ในหน้าแรก ล็อกอิน และจบควิซเท่านั้น ห้ามวางใกล้ภาพอธิบายอัลกอริทึม
 */
type P = { className?: string };
// ปัดทศนิยมให้ server กับ browser ได้ค่าเดียวกัน
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
};

/** ดอกจันแปดแฉก ใช้กับแถบความคืบหน้าและเส้นคั่น */
export function Asterisk({ className }: P) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <path d={[0, 45, 90, 135].map((d) => `M${pt(44, d)}L${pt(44, d + 180)}`).join("")} stroke="currentColor" strokeWidth="13" strokeLinecap="round" />
    </svg>
  );
}

const petals: [string, number][] = [["--petal-pink", 180], ["--petal-lilac", 252], ["--petal-lilac", 324], ["--petal-blue", 36], ["--petal-rose", 108]];

/** ดอกไม้ห้ากลีบ กลางดอกฟุ้งขาว */
export function Flower({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <radialGradient id="flower-core">
          <stop offset="0" stopColor="white" />
          <stop offset=".45" stopColor="white" stopOpacity=".92" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {petals.map(([c, deg]) => {
        const [x, y] = pt(25, deg).split(" ").map(Number);
        return <circle key={deg} cx={50 + x} cy={50 + y} r="19" style={{ fill: `var(${c})` }} />;
      })}
      <circle cx="50" cy="50" r="40" fill="url(#flower-core)" />
    </svg>
  );
}

type Blob = [string, React.CSSProperties];
const blob = (color: string, style: React.CSSProperties): Blob => [color, style];
// หยดมิ้นต์ขวาบน: ก้อนบนยาว หยดย้อยลงสองหยด แล้วเจาะด้วยสีพื้นให้เป็นรูปหยด ตัวเลขตาม mockup 01-home-source.html
const drip: Blob[] = [
  blob("--drip", { right: -60, top: -70, width: 560, height: 210, filter: "blur(26px)", opacity: 0.95 }),
  blob("--drip", { right: -30, top: 40, width: 120, height: 300, filter: "blur(20px)", opacity: 0.9 }),
  blob("--drip-soft", { right: 170, top: 60, width: 96, height: 170, filter: "blur(18px)", opacity: 0.85 }),
  blob("--paper", { right: 120, top: -40, width: 330, height: 120, filter: "blur(16px)", opacity: 0.95 }),
  blob("--drip-sand", { right: 380, top: -30, width: 420, height: 70, filter: "blur(30px)", opacity: 0.6 }),
  blob("--glow-teal", { left: -120, bottom: -60, width: 420, height: 170, filter: "blur(34px)", opacity: 0.8 }),
  blob("--glow-purple", { left: 160, bottom: -60, width: 240, height: 110, filter: "blur(34px)", opacity: 0.7 }),
];
const corner: Blob[] = [
  blob("--glow-mint", { right: 40, top: -70, width: 150, height: 150 }),
  blob("--glow-blue", { right: 40, top: 20, width: 150, height: 130 }),
  blob("--glow-rose", { right: 95, top: -10, width: 90, height: 90 }),
];
const bottom: Blob[] = [
  blob("--glow-leaf", { left: -80, bottom: -110, width: 420, height: 200 }),
  blob("--glow-blue", { left: 420, bottom: -130, width: 380, height: 190 }),
  blob("--glow-leaf", { right: -60, bottom: -110, width: 420, height: 200 }),
];

/** พื้นฟุ้งที่มุมขวาบนกับขอบล่างของหน้า `big` (หน้าแรกและล็อกอิน) เป็นหยดมิ้นต์ขวาบนกับแสงมิ้นต์ม่วงซ้ายล่าง */
export function Glow({ big = false }: { big?: boolean }) {
  if (big) return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {drip.map(([c, s], i) => <div key={i} className="absolute rounded-full" style={{ ...s, background: `var(${c})` }} />)}
    </div>
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {[...corner, ...bottom].map(([c, s], i) => (
        <div key={i} className="absolute rounded-full opacity-60 blur-[36px] dark:opacity-40" style={{ ...s, background: `var(${c})` }} />
      ))}
    </div>
  );
}
