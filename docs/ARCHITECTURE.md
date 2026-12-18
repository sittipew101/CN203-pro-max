# Architecture

Next.js 16 (App Router), TypeScript, Tailwind 4, Vitest และ Supabase (Auth, Postgres, Storage) ที่ยังไม่ได้ต่อ

## โครงสร้าง

| ที่อยู่ | หน้าที่ | สถานะ |
|---|---|---|
| `src/app/` | หน้าเว็บ | โครงพร้อม |
| `src/components/` | ชิ้นส่วน UI | พร้อม |
| `src/content/` | ข้อมูลหัวข้อ การบ้าน ข้อสอบ | พร้อม |
| `src/lib/exams.ts` | คำนวณสถิติข้อสอบ | พร้อม |
| `src/lib/algorithms/` | อัลกอริทึมที่คืนค่าเป็น step | ต้องสร้าง |
| `src/components/player/` | ตัวเล่นโค้ดคู่ภาพ | ต้องสร้าง |
| `src/components/quiz/` | ควิซแต่ละแบบ | ต้องสร้าง |
| `src/lib/supabase/` | client ฝั่ง browser และ server | ต้องสร้าง |
| `supabase/migrations/` | ตารางและสิทธิ์ | เขียนและเทสต์ในเครื่องแล้ว ยังไม่เคยรันบน Supabase จริง |
| `tests/` | เทสต์ข้อมูลและ RLS | พร้อม |

## หัวใจ: อัลกอริทึมคืนค่าเป็น step

อัลกอริทึมเป็นฟังก์ชันล้วน ไม่แตะ React แล้วคืนรายการ step ตัวเล่น ควิซ และเทสต์ใช้ผลชุดเดียวกัน

```ts
interface Step<S> {
  line: number;                     // บรรทัดใน pseudocode
  state: S;                         // สำเนาของข้อมูลหลังบรรทัดนี้ทำงาน ห้ามใช้ object เดิมซ้ำ
  vars: Record<string, string | number>;
  focus: (string | number)[];       // node หรือ index ที่กำลังพิจารณา
  explain: string;                  // อธิบายเป็นภาษาไทย
}
type Algorithm<I, S> = (input: I) => Step<S>[];
```

- ตัวเล่นเลื่อนแค่ index จึงถอยหลังได้ฟรี
- ควิซ "ทาย step ต่อไป" และ "ลงมือทำ" ตรวจกับ step ที่คำนวณจริง ไม่ต้องเขียนเฉลยเอง
- นับจำนวนการเปรียบเทียบจาก step ได้ ซึ่งข้อสอบถามบ่อย

## ความคืบหน้า
- `section_id` มาจาก `src/content/topics.ts` **ห้ามเปลี่ยน id หลังเปิดใช้** ไม่งั้นความคืบหน้าเดิมหาย
- ช่วงแรกเก็บ localStorage ผ่าน interface เดียว แล้วค่อยเปลี่ยนไส้เป็น Supabase
- ควิซตรวจฝั่ง browser ผู้ใช้จึงโกงคะแนนตัวเองได้ ยอมรับได้เพราะใช้ติวกันเอง

## ไฟล์ดาวน์โหลด
- เก็บใน Supabase Storage แบบ private แล้วออก signed URL ให้คนที่ล็อกอิน
- ห้ามวางไฟล์จาก `docs/source/` ใน `public/` เพราะใครมีลิงก์ก็เปิดได้
