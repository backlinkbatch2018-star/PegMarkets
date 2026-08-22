export function Container({ children, className = "", wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return <div className={`mx-auto w-full ${wide ? "max-w-[1400px]" : "max-w-[1320px]"} px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function EditorialSection({ eyebrow, title, lede, children, align = "center", className = "", id }: { eyebrow?: string; title?: React.ReactNode; lede?: React.ReactNode; children?: React.ReactNode; align?: "center" | "left"; className?: string; id?: string }) {
  return (
    <section id={id} className={`py-20 sm:py-28 ${className}`}>
      <Container>
        {(eyebrow || title || lede) && (
          <div className={`${align === "center" ? "mx-auto text-center items-center" : "items-start"} flex flex-col max-w-[720px]`}>
            {eyebrow && <span className="eyebrow-pill mb-6">{eyebrow}</span>}
            {title && <h2 className="display text-[40px] sm:text-[52px] lg:text-[60px] text-ink">{title}</h2>}
            {lede && <p className="mt-5 text-[16px] sm:text-[17px] leading-relaxed text-muted max-w-[560px]">{lede}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
