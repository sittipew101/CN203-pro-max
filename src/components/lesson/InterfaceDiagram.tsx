// แผนผัง interface ของ PQ ตามสไลด์หน้า 34 (ออกแบบ) และหน้า 45 (implement ได้สองแบบ)

const Box = ({ top, name }: { top?: string; name: string }) => (
  <div lang="en" className="rounded-xl border-[1.5px] border-line bg-card px-4 py-2 text-center font-mono text-sm">
    {top && <div className="text-xs text-ink-soft">{top}</div>}
    <div className="font-bold">{name}</div>
  </div>
);
const Up = ({ label }: { label: string }) => (
  <div className="flex items-center justify-center gap-2 py-1 text-sm text-ink-soft"><span lang="en">{label}</span><span aria-hidden className="text-xl text-ink">↑</span></div>
);

export function InterfaceDiagram() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <figure className="rounded-2xl border-[1.5px] border-line p-4">
        <figcaption className="mb-3 text-sm font-semibold">หน้า 34: ผู้ออกแบบ ADT กำหนด</figcaption>
        <div className="mx-auto flex max-w-56 flex-col">
          <Box top="<<interface>>" name="PQItem" />
          <Up label="uses" />
          <Box top="<<interface>>" name="PQADT" />
          <Up label="implements" />
          <Box name="class PQ" />
        </div>
      </figure>
      <figure className="rounded-2xl border-[1.5px] border-line p-4">
        <figcaption className="mb-3 text-sm font-semibold">หน้า 45: PQ implement ได้สองแบบ</figcaption>
        <div className="mx-auto flex max-w-72 flex-col">
          <div className="mx-auto w-48"><Box top="<<interface>>" name="PQItem" /></div>
          <Up label="uses" />
          <div className="mx-auto w-48"><Box top="<<interface>>" name="PQADT" /></div>
          <div className="grid grid-cols-2 gap-3">
            <Up label="implements" /><Up label="implements" />
            <Box name="sorted array" /><Box name="heap" />
          </div>
        </div>
      </figure>
    </div>
  );
}
