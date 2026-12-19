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
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
    create table storage.objects (bucket_id text, name text);
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as $$
      select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    grant usage on schema storage to anon, authenticated;
    grant select, insert, update, delete on storage.objects to authenticated;
  `);
  for (const f of ["0001_init.sql", "0002_avatars.sql", "0003_names_delete.sql", "0004_backfill_profiles.sql", "0005_files.sql"]) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`
    insert into auth.users values ('${A}', '{"full_name":"A"}'), ('${B}', '{}'), ('${ADMIN}', '{"full_name":"Admin"}');
    update public.profiles set role = 'admin' where id = '${ADMIN}';
  `);
  await as(A, `insert into section_progress (section_id) values ('heap-1-1')`);
  await as(A, `insert into quiz_attempts (exercise_id, topic_id, skill, is_correct) values ('x', 'heap', 'sift-down', false)`);
});

describe("สิทธิ์การเข้าถึงข้อมูล", () => {
  it("สมัครแล้วได้ profile อัตโนมัติ", async () => {
    expect(await as(B, "select display_name, role from profiles")).toEqual([{ display_name: null, role: "student" }]);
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
    await as(A, `update profiles set display_name = 'เอ' where id = '${A}'`);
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
    await as(B, `update profiles set display_name = 'บี' where id = '${B}'`);
    const [row] = await as(B, "select * from friend_progress() limit 1");
    expect(Object.keys(row).sort()).toEqual(["completed_sections", "display_name", "user_id"]);
  });
  it("ส่ง section ซ้ำไม่ได้ (migrate ซ้ำต้องไม่พัง ฝั่งโค้ดส่งเฉพาะที่ยังไม่มี)", async () => {
    await expect(as(A, `insert into section_progress (section_id) values ('heap-1-1')`)).rejects.toThrow(/duplicate key/);
  });
});

describe("ชื่อและการลบบัญชี (0003)", () => {
  const C = "00000000-0000-0000-0000-00000000000c";
  const D = "00000000-0000-0000-0000-00000000000d";
  beforeAll(async () => {
    await db.exec(`insert into auth.users values ('${C}', '{"full_name":"Google Name"}'), ('${D}', '{}')`);
  });
  const rowsOf = async (uid: string) => {
    const r = await db.query<{ n: number }>(`select (select count(*) from profiles where id = '${uid}') + (select count(*) from section_progress where user_id = '${uid}') + (select count(*) from quiz_attempts where user_id = '${uid}') + (select count(*) from auth.users where id = '${uid}') as n`);
    return Number(r.rows[0].n);
  };

  it("ชื่อจาก Google ไม่ถูกใช้", async () => {
    expect(await as(C, "select display_name from profiles")).toEqual([{ display_name: null }]);
  });
  it("ตั้งชื่อได้ 1-20 ตัว ตัดช่องว่างแล้ว", async () => {
    await as(C, `update profiles set display_name = 'ภูมิ' where id = '${C}'`);
    expect(await as(C, "select display_name from profiles")).toEqual([{ display_name: "ภูมิ" }]);
    await expect(as(C, `update profiles set display_name = '${"ก".repeat(21)}' where id = '${C}'`)).rejects.toThrow(/check/);
    await as(C, `update profiles set display_name = '${"ก".repeat(20)}' where id = '${C}'`);
    await expect(as(C, `update profiles set display_name = ' ภู' where id = '${C}'`)).rejects.toThrow(/check/);
    await expect(as(C, `update profiles set display_name = '' where id = '${C}'`)).rejects.toThrow(/check/);
  });
  it("ยังไม่ตั้งชื่อ ไม่โผล่ในหน้าเพื่อน", async () => {
    const ids = async () => (await as<{ user_id: string }>(C, "select user_id from friend_progress()")).map((r) => r.user_id);
    expect(await ids()).not.toContain(D);
    await as(D, `update profiles set display_name = 'ดี' where id = '${D}'`);
    expect(await ids()).toContain(D);
  });
  it("ชื่อไม่ตรงลบไม่ได้", async () => {
    await as(C, `update profiles set display_name = 'ซี' where id = '${C}'`);
    await expect(as(C, "select delete_my_account('ผิด')")).rejects.toThrow(/ชื่อไม่ตรง/);
    expect(await rowsOf(C)).toBe(2);
  });
  it("ลบของคนอื่นไม่ได้ และ anon เรียกไม่ได้", async () => {
    await expect(as(D, "select delete_my_account('ซี')")).rejects.toThrow(/ชื่อไม่ตรง/);
    expect(await rowsOf(C)).toBe(2);
    await expect(as(null, "select delete_my_account('ซี')")).rejects.toThrow(/permission denied/);
  });
  it("ลบบัญชีตัวเอง ข้อมูลหายหมด", async () => {
    await as(C, `insert into section_progress (section_id) values ('heap-1-1')`);
    await as(C, `insert into quiz_attempts (exercise_id, topic_id, skill, is_correct) values ('x', 'heap', 'sift-down', true)`);
    expect(await rowsOf(C)).toBe(4);
    await as(C, "select delete_my_account('  ซี ')");
    expect(await rowsOf(C)).toBe(0);
    expect(await rowsOf(D)).toBe(2);
  });
  it("ลบรูปได้เฉพาะของตัวเอง", async () => {
    await db.exec(`insert into storage.objects values ('avatars', '${A}/avatar'), ('avatars', '${B}/avatar')`);
    await as(A, "delete from storage.objects");
    expect((await db.query<{ name: string }>("select name from storage.objects")).rows).toEqual([{ name: `${B}/avatar` }]);
  });
});

describe("ไฟล์ข้อสอบและโจทย์ (0005) และ profile ที่ขาด (0004)", () => {
  it("คนที่ล็อกอินอ่านไฟล์ใน bucket files ได้ คนไม่ล็อกอินอ่านไม่ได้", async () => {
    await db.exec(`insert into storage.objects values ('files', 'exams/mid-2565-2.pdf')`);
    expect(await as(B, "select name from storage.objects where bucket_id = 'files'")).toEqual([{ name: "exams/mid-2565-2.pdf" }]);
    await expect(as(null, "select name from storage.objects where bucket_id = 'files'")).rejects.toThrow(/permission denied/);
  });
  it("bucket files เป็น private รับแค่ PDF", async () => {
    expect((await db.query("select public, allowed_mime_types from storage.buckets where id = 'files'")).rows).toEqual([{ public: false, allowed_mime_types: ["application/pdf"] }]);
  });
  it("อัปโหลดไฟล์เข้า bucket files จากเว็บไม่ได้", async () => {
    await expect(as(B, `insert into storage.objects values ('files', 'exams/x.pdf')`)).rejects.toThrow(/row-level security/);
  });
  it("0004 สร้าง profile ให้คนที่สมัครก่อนมีตาราง และรันซ้ำได้", async () => {
    const E = "00000000-0000-0000-0000-00000000000e";
    await db.exec(`alter table auth.users disable trigger on_auth_user_created; insert into auth.users values ('${E}', '{}'); alter table auth.users enable trigger on_auth_user_created;`);
    const backfill = readFileSync("supabase/migrations/0004_backfill_profiles.sql", "utf8");
    await db.exec(backfill);
    await db.exec(backfill);
    expect((await db.query(`select count(*)::int as n from public.profiles where id = '${E}'`)).rows).toEqual([{ n: 1 }]);
  });
});
