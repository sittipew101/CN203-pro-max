/* eslint-disable @next/next/no-img-element -- รูปจาก Supabase Storage ขนาดเล็ก ไม่ต้องผ่าน image optimizer */

/** รูปโปรไฟล์ ไม่มีรูปใช้ตัวแรกของชื่อบนพื้นเขียวอ่อน ยังไม่ตั้งชื่อเป็น ? */
export function Avatar({ name, url, size, className = "" }: { name: string | null; url: string | null; size: number; className?: string }) {
  if (url) return <img src={url} alt="" width={size} height={size} className={`shrink-0 rounded-full object-cover ${className}`} style={{ width: size, height: size }} />;
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-green-soft font-display font-bold text-green-text ${className}`} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name ? [...name][0] : "?"}
    </span>
  );
}
