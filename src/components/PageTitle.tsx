export function PageTitle({ th, children }: { th: string; children?: React.ReactNode }) {
  return (
    <header>
      <h1 className="font-display text-5xl font-bold">{th}</h1>
      {children && <div className="col-read mt-3 text-ink-soft">{children}</div>}
    </header>
  );
}
