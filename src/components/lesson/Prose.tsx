/** ตัวห่อเนื้อหาหัวข้อที่ทุกบทใช้ร่วมกัน กล่องทุกอันกว้างเต็มคอลัมน์ ส่วนย่อหน้าและรายการจำกัดความยาวบรรทัด (ชิดซ้าย ขอบจึงตรงกัน) */
export const Code = ({ children }: { children: React.ReactNode }) => <code lang="en" className="rounded bg-green-soft px-1.5">{children}</code>;
export const Wide = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
export const Prose = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-4 [&_code]:font-mono [&_code]:text-base [&>p]:col-read [&>ul]:col-read [&>ol]:col-read">{children}</div>
);
