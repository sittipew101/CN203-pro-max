-- ความเป็นส่วนตัวที่ตกลงกันไว้
--   ตัวเอง: เห็นทุกอย่างของตัวเอง
--   เพื่อน: เห็นแค่จำนวนหัวข้อที่เรียนจบ และเฉพาะคนที่ไม่ได้ซ่อน
--   admin: เห็นความคืบหน้าและผลควิซของทุกคน

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'ผู้เรียน' check (char_length(display_name) between 1 and 40),
  role text not null default 'student' check (role in ('student', 'admin')),
  share_progress boolean not null default true,
  created_at timestamptz not null default now()
);

-- section_id ตรงกับ src/content/topics.ts เช่น 'heap-1-3'
create table public.section_progress (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  section_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, section_id)
);

create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  exercise_id text not null,
  topic_id text not null,
  skill text not null,            -- เช่น 'avl-double-rotation' ใช้ทำปุ่ม "ซ่อมจุดที่พลาด"
  is_correct boolean not null,
  detail jsonb not null default '{}'::jsonb,
  answered_at timestamptz not null default now()
);
create index quiz_attempts_user_skill on public.quiz_attempts (user_id, skill, answered_at desc);
create index quiz_attempts_exercise on public.quiz_attempts (exercise_id);

-- security definer เพื่อไม่ให้ policy ของ profiles เรียกตัวเองวนซ้ำ
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'full_name'), 40), ''), 'ผู้เรียน'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- หน้าที่เพื่อนเห็น: ไม่มีอีเมล ไม่มีคะแนนควิซ
create function public.friend_progress()
returns table (user_id uuid, display_name text, completed_sections bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, p.display_name, count(s.section_id)
  from public.profiles p
  left join public.section_progress s on s.user_id = p.id
  where auth.uid() is not null and p.share_progress
  group by p.id, p.display_name;
$$;

alter table public.profiles enable row level security;
alter table public.section_progress enable row level security;
alter table public.quiz_attempts enable row level security;

create policy "read own or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "read own or admin" on public.section_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "insert own" on public.section_progress for insert to authenticated
  with check (user_id = auth.uid());
create policy "delete own" on public.section_progress for delete to authenticated
  using (user_id = auth.uid());

create policy "read own or admin" on public.quiz_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "insert own" on public.quiz_attempts for insert to authenticated
  with check (user_id = auth.uid());

-- จำกัดสิทธิ์ระดับคอลัมน์ ไม่งั้นผู้ใช้ตั้ง role ตัวเองเป็น admin ได้
revoke all on public.profiles, public.section_progress, public.quiz_attempts from anon, authenticated;
grant select on public.profiles, public.section_progress, public.quiz_attempts to authenticated;
grant update (display_name, share_progress) on public.profiles to authenticated;
grant insert (section_id), delete on public.section_progress to authenticated;
grant insert (exercise_id, topic_id, skill, is_correct, detail) on public.quiz_attempts to authenticated;

revoke execute on function public.is_admin(), public.friend_progress(), public.handle_new_user() from public, anon, authenticated;
grant execute on function public.is_admin(), public.friend_progress() to authenticated;

-- ตั้ง admin คนแรก: รันใน SQL Editor หลังล็อกอินครั้งแรก
--   update public.profiles set role = 'admin' where id = '<user id จากหน้า Authentication>';
