export const NAME_MAX = 20;

/** นับแบบ code point ให้ตรงกับ char_length ของ Postgres (สระและวรรณยุกต์ไทยนับเป็นตัว) */
export const nameLength = (raw: string) => [...raw.trim()].length;

export function cleanName(raw: string): { ok: true; name: string } | { ok: false; error: string } {
  const name = raw.trim();
  const n = [...name].length;
  if (n < 1) return { ok: false, error: "ตั้งชื่ออย่างน้อย 1 ตัวอักษร" };
  if (n > NAME_MAX) return { ok: false, error: `ชื่อยาวได้ไม่เกิน ${NAME_MAX} ตัวอักษร` };
  return { ok: true, name };
}

/** ปลายทางหลังล็อกอินต้องเป็น path ในเว็บเราเท่านั้น กัน open redirect เช่น //evil.com */
export function safeNext(next: string | null | undefined): string {
  if (!next || next[0] !== "/" || next[1] === "/" || next.includes("\\") || /[\u0000-\u001f\u007f]/.test(next)) return "/learn";
  return next;
}

export const confirmMatches = (typed: string, name: string) => typed.trim() === name;
