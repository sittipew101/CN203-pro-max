import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const ADMIN = "00000000-0000-0000-0000-0000000000ad";
let db: PGlite;

/** จำลอง role และ auth.uid() ของ Supabase */
async function as<T = Record<string, unknown>>(uid: string | null, sql: string) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${uid ? "authenticated" : "anon"}; select set_config('app.uid', '${uid ?? ""}', true);`);
    return (await tx.query<T>(sql)).rows;
  });
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
  `);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  await db.exec(`
    insert into auth.users values ('${A}', '{"full_name":"A"}'), ('${B}', '{}'), ('${ADMIN}', '{"full_name":"Admin"}');
    update public.profiles set role = 'admin' where id = '${ADMIN}';
  `);
  await as(A, `insert into section_progress (section_id) values ('heap-1-1')`);
  await as(A, `insert into quiz_attempts (exercise_id, topic_id, skill, is_correct) values ('x', 'heap', 'sift-down', false)`);
});

describe("สิทธิ์การเข้าถึงข้อมูล", () => {
  it("สมัครแล้วได้ profile อัตโนมัติ", async () => {
    expect(await as(B, "select display_name, role from profiles")).toEqual([{ display_name: "ผู้เรียน", role: "student" }]);
  });
  it("เพื่อนอ่านผลควิซและความคืบหน้าดิบของคนอื่นไม่ได้", async () => {
    expect(await as(B, "select * from quiz_attempts")).toEqual([]);
    expect(await as(B, "select * from section_progress")).toEqual([]);
  });
  it("admin เห็นของทุกคน", async () => {
    expect(await as(ADMIN, "select * from quiz_attempts")).toHaveLength(1);
    expect(await as(ADMIN, "select * from profiles")).toHaveLength(3);
  });
  it("ตั้งตัวเองเป็น admin ไม่ได้", async () => {
    await expect(as(A, `update profiles set role = 'admin' where id = '${A}'`)).rejects.toThrow(/permission denied/);
  });
  it("เขียนข้อมูลแทนคนอื่นไม่ได้", async () => {
    await expect(as(B, `insert into section_progress (user_id, section_id) values ('${A}', 'z')`)).rejects.toThrow(/permission denied/);
  });
  it("ซ่อนความคืบหน้าแล้วเพื่อนไม่เห็น", async () => {
    const before = await as<{ user_id: string; completed_sections: number }>(B, "select * from friend_progress()");
    expect(before.find((r) => r.user_id === A)?.completed_sections).toBe(1);
    await as(A, `update profiles set share_progress = false where id = '${A}'`);
    const after = await as<{ user_id: string }>(B, "select * from friend_progress()");
    expect(after.some((r) => r.user_id === A)).toBe(false);
  });
  it("คนที่ไม่ล็อกอินอ่านอะไรไม่ได้", async () => {
    await expect(as(null, "select * from profiles")).rejects.toThrow(/permission denied/);
    await expect(as(null, "select * from friend_progress()")).rejects.toThrow(/permission denied/);
  });
  it("แก้หรือลบผลควิซของตัวเองไม่ได้ (กันแก้คะแนนย้อนหลัง)", async () => {
    await expect(as(A, "update quiz_attempts set is_correct = true")).rejects.toThrow(/permission denied/);
    await expect(as(A, "delete from quiz_attempts")).rejects.toThrow(/permission denied/);
  });
  it("นักเรียนเห็นแถว profile ของตัวเองแถวเดียว (หน้า admin ใช้เช็ค role จากแถวนี้)", async () => {
    expect(await as(B, "select role from profiles")).toEqual([{ role: "student" }]);
    expect(await as(ADMIN, "select role from profiles where id = auth.uid()")).toEqual([{ role: "admin" }]);
  });
  it("friend_progress ไม่มีคอลัมน์อีเมลหรือคะแนน", async () => {
    const [row] = await as(B, "select * from friend_progress() limit 1");
    expect(Object.keys(row).sort()).toEqual(["completed_sections", "display_name", "user_id"]);
  });
  it("ส่ง section ซ้ำไม่ได้ (migrate ซ้ำต้องไม่พัง ฝั่งโค้ดส่งเฉพาะที่ยังไม่มี)", async () => {
    await expect(as(A, `insert into section_progress (section_id) values ('heap-1-1')`)).rejects.toThrow(/duplicate key/);
  });
});
