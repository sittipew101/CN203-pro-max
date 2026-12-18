"use client";

import { THEME_KEY } from "@/lib/theme";

/** ไอคอนสลับด้วย CSS จึงไม่ต้องเก็บ state และไม่เกิด hydration mismatch */
export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // เบราว์เซอร์บล็อก storage: ยังสลับได้ แค่ไม่จำค่า
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="สลับโหมดมืดและโหมดสว่าง"
      className="grid size-11 cursor-pointer place-items-center rounded-xl border-[1.5px] border-line bg-card hover:bg-accent-soft"
    >
      <svg viewBox="0 0 24 24" className="size-5 dark:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <svg viewBox="0 0 24 24" className="hidden size-5 dark:block" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
