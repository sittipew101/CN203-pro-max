import { mkNode, type T } from "./tree234";

// multi-way search tree ตามสไลด์หน้า 3-12: node มี d-1 key และ d ลิงก์ บางลิงก์ว่างได้ (ต่างจาก 2-3-4 tree)
export interface MwSpec { k: number[]; c?: Record<number, MwSpec> }

export function mwBuild(s: MwSpec, slot?: number): T {
  const kids = Object.entries(s.c ?? {}).map(([i, c]) => mwBuild(c, Number(i))).sort((a, b) => a.slot! - b.slot!);
  const n = mkNode([...s.k], kids);
  if (slot !== undefined) n.slot = slot;
  return n;
}

export interface MwStep { node: T | null; hi: number[]; explain: string; found?: boolean }

/** ทำตามสไลด์หน้า 9: เทียบกับ key ใน node จากซ้ายไปขวา เจอแล้วจบ ไม่เจอก็ลงลิงก์ที่คั่นอยู่ ถ้าลิงก์ว่างคือไม่เจอ */
export function mwSearch(root: T, k: number): MwStep[] {
  const out: MwStep[] = [{ node: root, hi: [root.id], explain: `เริ่มที่ root (${root.keys.join(" ")})` }];
  let v = root;
  for (;;) {
    let i = 0;
    while (i < v.keys.length && k > v.keys[i]) i++;
    if (v.keys[i] === k) { out.push({ node: v, hi: [v.id], explain: `เจอ ${k} ใน node นี้ การค้นหาสำเร็จ`, found: true }); return out; }
    const lo = i ? `${v.keys[i - 1]} < ` : "";
    const hi = i < v.keys.length ? ` < ${v.keys[i]}` : "";
    const next = v.kids.find((c) => (c.slot ?? v.kids.indexOf(c)) === i);
    if (!next) { out.push({ node: null, hi: [v.id], explain: `${lo}${k}${hi} ต้องลงลิงก์ที่ ${i + 1} แต่ลิงก์นั้นว่าง (empty subtree) การค้นหาไม่สำเร็จ`, found: false }); return out; }
    out.push({ node: next, hi: [next.id], explain: `${lo}${k}${hi} จึงลงลิงก์ที่ ${i + 1} ไปที่ node (${next.keys.join(" ")})` });
    v = next;
  }
}
