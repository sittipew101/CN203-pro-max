import { Asterisk } from "./Decor";

export const progressPct = (value: number, max: number) => (max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);

/** แถบความคืบหน้าแบบเส้นบางกับดอกจัน ที่ 0% ดอกจันอยู่ซ้ายสุด เส้นเป็นสีเทาทั้งเส้น */
export function ProgressLine({ value, max = 100, label, className = "" }: { value: number; max?: number; label: string; className?: string }) {
  const p = progressPct(value, max);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)} className={`relative h-4 ${className}`}>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-ink-soft/70" />
      {p > 0 && <span aria-hidden className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-green" style={{ width: `${p}%` }} />}
      {/* วางดอกจันให้ขอบซ้ายอยู่ที่ 0 และขอบขวาอยู่ที่ 100% ไม่ล้นกรอบ */}
      <span aria-hidden className="absolute top-0 size-4" style={{ left: `${p}%`, transform: `translateX(-${p}%)` }}>
        <Asterisk className={`size-4 ${p > 0 ? "text-green" : "text-ink-soft"}`} />
      </span>
    </div>
  );
}
