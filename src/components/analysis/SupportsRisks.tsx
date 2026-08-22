function Col({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  return (
    <div>
      <p className="eyebrow mb-6 flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${accent}`} />{title}</p>
      <ol className="space-y-6">
        {items.map((t, i) => (
          <li key={i} className="grid grid-cols-[40px_1fr] gap-3">
            <span className="font-serif text-[28px] leading-none text-muted-2">{String(i + 1).padStart(2, "0")}</span>
            <p className="text-[15px] leading-relaxed text-ink-2">{t}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function SupportsRisks({ supports, risks }: { supports: string[]; risks: string[] }) {
  return (
    <div className="grid gap-14 md:grid-cols-2 md:gap-20">
      <Col title="What supports the setup" items={supports} accent="bg-moss" />
      <Col title="What could weaken it" items={risks} accent="bg-coral" />
    </div>
  );
}
