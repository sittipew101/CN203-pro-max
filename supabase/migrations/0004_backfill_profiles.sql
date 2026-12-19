-- คนที่ล็อกอินก่อนรัน 0001 ไม่มีแถวใน profiles (trigger ทำงานเฉพาะผู้ใช้ใหม่)
-- ทำให้บันทึกความคืบหน้าไม่ได้เพราะ section_progress อ้างถึง profiles รันซ้ำได้ไม่มีผลข้างเคียง
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
