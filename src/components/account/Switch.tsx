/** สวิตช์เปิดปิด ใช้ role=switch ให้ screen reader อ่านว่าเปิดหรือปิด */
export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? "bg-green-text" : "bg-ink-soft/60"}`}>
      <span aria-hidden className={`absolute top-1 size-6 rounded-full bg-card shadow transition-[left] ${on ? "left-7" : "left-1"}`} />
    </button>
  );
}
