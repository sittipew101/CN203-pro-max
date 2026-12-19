"use client";

import { useState, type ReactNode } from "react";

/** ด่านที่ใช้โจทย์แบบเดิม (QuestionView) ตอบเสร็จแล้วขึ้นปุ่มไปด่านต่อไป ผลตรวจกับเหตุผลอยู่ในตัวโจทย์เอง */
export function QuestionStage({ render, onDone }: { render: (onResult: (ok: boolean) => void) => ReactNode; onDone: (ok: boolean) => void }) {
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div>
      <div className="rounded-[20px] border border-hair bg-card p-7">{render((r) => setOk((x) => x ?? r))}</div>
      {ok !== null && (
        <div className="mt-8 flex justify-center">
          <button onClick={() => onDone(ok)} className="btn-primary">ด่านต่อไป</button>
        </div>
      )}
    </div>
  );
}
