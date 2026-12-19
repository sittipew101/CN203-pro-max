-- ไฟล์ข้อสอบเก่าและโจทย์การบ้าน (อาจารย์อนุญาตให้แจกแล้ว เจ้าของโปรเจกต์ยืนยัน 20 ธ.ค. 2569)
--   files/exams/<exam id>.pdf      เช่น files/exams/mid-2565-2.pdf (id ตาม src/content/exams.json)
--   files/homework/<hw id>.pdf     เช่น files/homework/hw01.pdf (โจทย์เท่านั้น ห้ามอัปโหลดเฉลย)
-- bucket แบบ private: โหลดได้เฉพาะคนที่ล็อกอิน ผ่าน signed URL อายุสั้น อัปโหลดผ่านหน้า Storage ใน dashboard
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;

create policy "signed-in read files" on storage.objects for select to authenticated
  using (bucket_id = 'files');
