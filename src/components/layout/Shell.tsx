import { Header } from "./Header";
import { Footer } from "./Footer";

export function Shell({ children, tone = "light", footer = true }: { children: React.ReactNode; tone?: "light" | "dark"; footer?: boolean }) {
  return (
    <>
      <Header tone={tone} />
      <main className="flex-1">{children}</main>
      {footer && <Footer />}
    </>
  );
}
