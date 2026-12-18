export function PageTitle({ th, en, children }: { th: string; en: string; children?: React.ReactNode }) {
  return (
    <header className="max-w-3xl">
      <h1 className="title-outline text-5xl sm:text-6xl">{th}</h1>
      <p lang="en" className="mt-1 font-display text-lg font-bold uppercase tracking-[0.3em] text-accent-text">{en}</p>
      {children && <div className="mt-5 text-lg">{children}</div>}
    </header>
  );
}
