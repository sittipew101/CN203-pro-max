// ต้นไม้หลายทาง (2-3-4, B-tree) เขียนเป็นข้อความทีละชั้น: ชั้นคั่นด้วย "|" node คั่นด้วย "," key คั่นด้วยเว้นวรรค
// เช่น "15 24 | 12, 18, 32 35" ใช้แสดงต้นไม้ของตัวอย่างในช่องกรอก และให้ผู้ใช้พิมพ์ต้นไม้เองได้
export type LSpec<K> = [K[], ...LSpec<K>[]];

export function levelsText<K>(spec: LSpec<K>): string {
  const levels: string[] = [];
  let row: LSpec<K>[] = [spec];
  while (row.length) {
    levels.push(row.map((n) => n[0].join(" ")).join(", "));
    row = row.flatMap((n) => n.slice(1) as LSpec<K>[]);
  }
  return levels.join(" | ");
}

export function parseLevels<K extends number | string>(text: string, key: (s: string) => K): { ok: true; spec: LSpec<K> } | { ok: false; error: string } {
  const rows = text.split("|").map((r) => r.split(",").map((n) => n.trim().split(/\s+/).filter(Boolean).map(key)));
  if (rows.some((r) => r.some((n) => n.length === 0))) return { ok: false, error: "มี node ว่าง ทุก node ต้องมี key อย่างน้อยหนึ่งตัว" };
  if (rows[0].length !== 1) return { ok: false, error: "ชั้นบนสุดต้องมี node เดียวคือ root" };
  const nodes = rows.map((r) => r.map((keys) => [keys] as LSpec<K>));
  for (let d = 0; d + 1 < nodes.length; d++) {
    const need = nodes[d].reduce((s, n) => s + n[0].length + 1, 0);
    if (need !== nodes[d + 1].length) return { ok: false, error: `ชั้นที่ ${d + 2} ต้องมี ${need} node (จำนวน key ของชั้นบน + 1 ต่อ node) แต่มี ${nodes[d + 1].length}` };
    let c = 0;
    for (const n of nodes[d]) for (let j = 0; j <= n[0].length; j++) n.push(nodes[d + 1][c++]);
  }
  const spec = nodes[0][0];
  const seq: K[] = [];
  const walk = (n: LSpec<K>) => {
    const kids = n.slice(1) as LSpec<K>[];
    n[0].forEach((k, j) => { if (kids[j]) walk(kids[j]); seq.push(k); });
    if (kids[n[0].length]) walk(kids[n[0].length]);
  };
  walk(spec);
  if (seq.some((k, j) => j > 0 && !(seq[j - 1] < k))) return { ok: false, error: "key ต้องเรียงจากน้อยไปมาก ใน node และระหว่างลูกกับพ่อ (ห้ามซ้ำ)" };
  return { ok: true, spec };
}
