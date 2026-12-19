// ตัวสุ่มแบบกำหนด seed ที่ทุกบทใช้ร่วมกัน (โจทย์ deterministic ต่อ seed)
export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0; // mulberry32
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const shuffle = <T,>(r: () => number, xs: T[]) => {
  const a = [...xs];
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  return a;
};
