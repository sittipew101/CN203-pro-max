# ขึ้นเว็บจริง (ขั้นตอนที่เจ้าของโปรเจกต์ต้องทำเอง)

เขียนสำหรับคนที่ไม่เคยทำมาก่อน ทำตามลำดับ แต่ละข้อใช้เวลาไม่เกินสิบนาที ก่อนเริ่มเว็บใช้งานได้ปกติอยู่แล้วด้วย localStorage ขั้นตอนนี้แค่เพิ่มบัญชี Google และเก็บความคืบหน้าบนเซิร์ฟเวอร์

> **ตอนนี้ทำไปแล้ว:** ข้อ 1, 2 และ 4 ตั้งค่าไว้แล้วสำหรับ localhost (ค่าอยู่ใน `.env.local`) ปุ่ม Google จึงใช้งานได้ แต่ยังไม่ได้รัน migration ดังนั้นล็อกอินได้แต่ซิงก์, `/friends`, `/admin` จะ error จนกว่าจะทำข้อ 3 แล้วข้อ 5

## สถานะของโค้ด
| ส่วน | ทดสอบแล้วอย่างไร |
|---|---|
| ตารางและสิทธิ์ (`supabase/migrations/0001_init.sql`) | ทดสอบกับ PGlite ใน `tests/rls.test.ts` ยังไม่เคยรันบน Supabase จริง |
| ตรรกะรวมความคืบหน้า และสรุปให้ admin (`src/lib/sync.ts`) | มีเทสต์ใน `tests/sync.test.ts` |
| ปุ่ม Google login, ซิงก์, ปุ่มซ่อนความคืบหน้าจากเพื่อน, หน้า `/friends`, หน้า `/admin` | **ยังไม่เคยทดสอบกับ Supabase จริง** เขียนตามเอกสารของ `@supabase/supabase-js` ถ้ามีอะไรพัง ให้เปิด console ของเบราว์เซอร์แล้วส่งข้อความ error มา |

ถ้าไม่มีค่าใน `.env.local` ปุ่มเข้าสู่ระบบจะเทา และขึ้นว่า "ยังไม่เปิดใช้งาน"

## 1. สร้างโปรเจกต์ Supabase
1. เข้า supabase.com สมัครแล้วกด New project ตั้งชื่ออะไรก็ได้ เลือก region ใกล้ไทย (Singapore)
2. จดรหัสผ่านฐานข้อมูลไว้ที่ที่ปลอดภัย (เว็บนี้ไม่ได้ใช้ แต่ Supabase บังคับให้ตั้ง)
3. รอจนโปรเจกต์พร้อม แล้วไปที่ Project Settings > API Keys คัดลอก Project URL กับ publishable key

## 2. ใส่ค่าในเครื่อง
1. คัดลอก `.env.example` เป็น `.env.local`
2. ใส่ `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. ใช้เฉพาะ publishable key ห้ามเอา secret key หรือ service role key มาใส่ในไฟล์นี้ เพราะค่าที่ขึ้นต้น `NEXT_PUBLIC_` จะไปอยู่ในเบราว์เซอร์ของทุกคน
4. รีสตาร์ท `npm run dev`

## 3. รัน migration
1. ใน Supabase ไปที่ SQL Editor > New query
2. เปิดไฟล์ `supabase/migrations/0001_init.sql` คัดลอกทั้งไฟล์ไปวาง กด Run
3. ไปที่ Table Editor ต้องเห็นตาราง `profiles`, `section_progress`, `quiz_attempts` และขึ้นว่ามี RLS เปิดอยู่ทั้งสามตาราง
4. รันไฟล์นี้ครั้งเดียว ถ้ารันซ้ำจะ error ว่ามีตารางอยู่แล้ว ซึ่งไม่เป็นอันตราย

## 3.1 รูปโปรไฟล์
รัน `supabase/migrations/0002_avatars.sql` ใน SQL Editor ด้วย (สร้าง bucket `avatars` ขนาดไม่เกิน 256 KB ต่อรูป ใครก็ดูรูปได้ แต่เขียนได้เฉพาะโฟลเดอร์ของตัวเอง) ปุ่มเปลี่ยนรูปที่ `/profile` ยังไม่เคยทดสอบกับ Supabase จริง

แล้วรัน `supabase/migrations/0003_names_delete.sql` ต่อ (ชื่อในเว็บให้ผู้ใช้ตั้งเอง 1-20 ตัวอักษร ไม่ใช้ชื่อ Google, ฟังก์ชันลบบัญชีตัวเอง, สิทธิ์ลบรูปของตัวเอง) ถ้ามีคนเคยเข้าแล้ว ทุกคนจะถูกถามชื่อใหม่หนึ่งครั้ง การลบแถวใน `auth.users` ผ่านฟังก์ชันนี้ยังไม่เคยทดสอบกับ Supabase จริง

ถ้ามีคนล็อกอินก่อนรัน 0001 ให้รัน `supabase/migrations/0004_backfill_profiles.sql` ด้วย (สร้างแถว profiles ที่ขาด ไม่งั้นหน้าล็อกอินขึ้น "ย้ายความคืบหน้าขึ้นบัญชีไม่สำเร็จ") รันซ้ำได้

ไฟล์ข้อสอบและโจทย์การบ้าน: รัน `supabase/migrations/0005_files.sql` (สร้าง bucket `files` แบบ private) แล้วเปิด Storage → `files` ลากโฟลเดอร์ `exams` และ `homework` จาก `docs/source/upload/` ไปวางทั้งโฟลเดอร์ ชื่อไฟล์ต้องตรงตาม id เช่น `exams/mid-2565-2.pdf`, `homework/hw01.pdf`

## 4. เปิด Google login
1. ไป console.cloud.google.com สร้างโปรเจกต์ใหม่ แล้วไป APIs & Services > OAuth consent screen ตั้งเป็น External ใส่ชื่อแอปกับอีเมลของคุณ
2. ไป Credentials > Create credentials > OAuth client ID ชนิด Web application
3. ช่อง Authorized redirect URIs ใส่ `https://<project-ref>.supabase.co/auth/v1/callback` (ดู project-ref จาก Project URL ของ Supabase)
4. กด Create จะได้ Client ID กับ Client secret
5. กลับ Supabase ไปที่ Authentication > Sign In / Providers > Google เปิดสวิตช์ แล้ววางสองค่านั้น กด Save
6. ไปที่ Authentication > URL Configuration ใส่ Site URL เป็น `http://localhost:3000` ตอนทดสอบ และเพิ่ม `http://localhost:3000/login` ใน Redirect URLs
7. ระหว่างที่แอปยังเป็นโหมด Testing ของ Google ให้เพิ่มอีเมลของคุณกับเพื่อนในรายการ Test users ไม่งั้นล็อกอินไม่ได้

## 5. ตั้งตัวเองเป็น admin
1. เปิดเว็บ ไปหน้า `/login` กดเข้าสู่ระบบด้วย Google หนึ่งครั้ง
2. ใน Supabase ไปที่ Authentication > Users คัดลอก User UID ของคุณ
3. ใน SQL Editor รัน
   ```sql
   update public.profiles set role = 'admin' where id = '<วาง User UID ตรงนี้>';
   ```
4. เปิด `/admin` ต้องเห็นตารางทุกคน ถ้าขึ้น "ไม่ใช่ admin" แปลว่า UID ผิด

## 6. ลองให้ครบก่อนชวนเพื่อน
- กด "ซิงก์ความคืบหน้า" ที่หน้า `/login` แล้วเช็คใน Table Editor ว่า `section_progress` มีแถวของคุณ
- ล็อกอินด้วยบัญชีที่สอง (เพื่อน) เปิด `/friends` ต้องเห็นแค่ชื่อกับจำนวนหัวข้อ
- เปิด `/admin` ด้วยบัญชีเพื่อน ต้องขึ้น "ไม่ใช่ admin"

## 7. ขึ้น Vercel
1. สมัคร vercel.com ด้วยบัญชี GitHub แล้ว Import repo นี้ (repo ชื่อ `CN230-pro-max` ตามที่สร้างไว้)
2. ใน Environment Variables ใส่สองค่าเดิมจากข้อ 2
3. หลัง deploy ได้โดเมนแล้ว กลับไปแก้ Supabase Authentication > URL Configuration: Site URL เป็นโดเมนจริง และเพิ่ม `https://<โดเมน>/login` ใน Redirect URLs
4. ที่ Google Cloud ไม่ต้องแก้ เพราะ redirect URI ชี้ไป Supabase ไม่ใช่โดเมนเว็บ

## ที่ยังไม่ได้ทำ
- ไฟล์ดาวน์โหลดแบบ private (ปุ่มดาวน์โหลดการบ้านและข้อสอบยังปิดอยู่)
- ซิงก์อัตโนมัติ: ตอนนี้ต้องกด "ซิงก์ความคืบหน้า" เอง ความคืบหน้าใหม่หลังล็อกอินไม่ถูกเขียนขึ้นบัญชีเองจนกว่าจะกดอีกครั้ง
- ปุ่มตั้งชื่อที่แสดง (`display_name` ใช้ชื่อจาก Google)
