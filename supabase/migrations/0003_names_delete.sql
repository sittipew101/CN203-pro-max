-- ชื่อในเว็บ: ผู้ใช้ตั้งเองตอนเข้าครั้งแรก ห้ามใช้ชื่อจาก Google
--   null = ยังไม่ตั้ง เว็บจะขึ้นป๊อปอัปให้ตั้ง และยังไม่โผล่ในหน้าเพื่อน
--   ชื่อเดิมก่อน migration นี้อาจมาจาก Google จึงล้างทิ้งให้ทุกคนตั้งใหม่ครั้งเดียว
alter table public.profiles alter column display_name drop default;
alter table public.profiles alter column display_name drop not null;
alter table public.profiles drop constraint if exists profiles_display_name_check;
update public.profiles set display_name = null;
alter table public.profiles add constraint profiles_display_name_check
  check (display_name is null or (char_length(display_name) between 1 and 20 and display_name = btrim(display_name)));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create or replace function public.friend_progress()
returns table (user_id uuid, display_name text, completed_sections bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, p.display_name, count(s.section_id)
  from public.profiles p
  left join public.section_progress s on s.user_id = p.id
  where auth.uid() is not null and p.share_progress and p.display_name is not null
  group by p.id, p.display_name;
$$;

-- ลบบัญชีตัวเอง: ไม่มีพารามิเตอร์ user id จึงลบได้แค่ของคนที่เรียก ไม่ต้องใช้ service role key
-- ลบ auth.users แล้ว profiles, section_progress, quiz_attempts หายตาม (on delete cascade)
-- รูปโปรไฟล์ให้เว็บลบผ่าน Storage ก่อนเรียกฟังก์ชันนี้ เพราะ Supabase ไม่ให้ลบแถว storage.objects ด้วย SQL
create function public.delete_my_account(confirm text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  name text;
begin
  if me is null then raise exception 'ต้องเข้าสู่ระบบก่อน'; end if;
  select display_name into name from public.profiles where id = me;
  if name is null or btrim(coalesce(confirm, '')) <> name then raise exception 'ชื่อไม่ตรง'; end if;
  delete from auth.users where id = me;
end;
$$;
revoke execute on function public.delete_my_account(text) from public, anon, authenticated;
grant execute on function public.delete_my_account(text) to authenticated;

create policy "delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
