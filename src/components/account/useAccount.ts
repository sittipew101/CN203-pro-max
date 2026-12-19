"use client";

import { useSyncExternalStore } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

export interface Profile { name: string | null; role: "student" | "admin"; share: boolean }
interface State {
  /** undefined = ยังเช็คอยู่, null = ไม่ได้ล็อกอิน (หรือระบบบัญชีปิด) */
  session: Session | null | undefined;
  profile: Profile | null | undefined;
  avatarUrl: string | null;
}

// ที่เก็บเดียวทั้งเว็บ header ป๊อปอัปชื่อ และหน้าโปรไฟล์จึงไม่ต้องดึงซ้ำกันคนละที
let state: State = { session: getSupabase() ? undefined : null, profile: getSupabase() ? undefined : null, avatarUrl: null };
const subs = new Set<() => void>();
let started = false;
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };

async function load(db: SupabaseClient, session: Session | null) {
  if (!session) return set({ session: null, profile: null, avatarUrl: null });
  set({ session });
  const uid = session.user.id;
  const [{ data }, files] = await Promise.all([
    db.from("profiles").select("display_name, role, share_progress").eq("id", uid).single(),
    db.storage.from("avatars").list(uid),
  ]);
  set({
    profile: data ? { name: data.display_name, role: data.role, share: data.share_progress } : null,
    avatarUrl: files.data?.some((f) => f.name === "avatar") ? `${db.storage.from("avatars").getPublicUrl(`${uid}/avatar`).data.publicUrl}?t=${Date.now()}` : null,
  });
}

function start() {
  const db = getSupabase();
  if (started || !db) return;
  started = true;
  db.auth.getSession().then(({ data }) => load(db, data.session));
  db.auth.onAuthStateChange((event, s) => {
    // TOKEN_REFRESHED ไม่ต้องโหลด profile ใหม่
    if (event === "SIGNED_IN" && s?.user.id === state.session?.user.id) return;
    if (event !== "TOKEN_REFRESHED") void load(db, s);
  });
}

const subscribe = (f: () => void) => { start(); subs.add(f); return () => void subs.delete(f); };
const serverState: State = { session: undefined, profile: undefined, avatarUrl: null };

export const accountActions = {
  /** โหลด profile และรูปใหม่ หลังแก้ชื่อหรือเปลี่ยนรูป */
  refresh() { const db = getSupabase(); if (db && state.session) void load(db, state.session); },
  patchProfile(p: Partial<Profile>) { if (state.profile) set({ profile: { ...state.profile, ...p } }); },
  setAvatar(url: string | null) { set({ avatarUrl: url }); },
};

export function useAccount(): State & { db: SupabaseClient | null } {
  const s = useSyncExternalStore(subscribe, () => state, () => serverState);
  return { ...s, db: getSupabase() };
}
