/** ตัวห่อเนื้อหาหัวข้อที่ทุกบทใช้ร่วมกัน ตัวหนังสืออยู่ในคอลัมน์ col-read กลางจอ ส่วน Wide กว้างเต็ม */
export const Code = ({ children }: { children: React.ReactNode }) => <code lang="en" className="rounded bg-accent-soft px-1.5">{children}</code>;
export const Wide = ({ children }: { children: React.ReactNode }) => <div data-wide>{children}</div>;
export const Prose = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-4 text-lg [&_code]:font-mono [&_code]:text-base [&>*:not([data-wide])]:col-read">{children}</div>
);
