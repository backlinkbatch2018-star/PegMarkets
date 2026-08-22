import Image from "next/image";
import { Header } from "@/components/layout/Header";

export function AuthFrame({ title, body, children }: { title: React.ReactNode; body: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 py-10 lg:grid-cols-[1fr_1fr] items-center min-h-[70vh]">
          <div className="relative hidden lg:block aspect-[4/5] overflow-hidden rounded-[32px]">
            <Image src="/art/market-terrain-02.webp" alt="" fill sizes="50vw" className="object-cover" priority />
            <div className="absolute left-8 bottom-8 right-8 glass rounded-[24px] p-6">
              <h1 className="display text-[44px]">{title}</h1>
              <p className="mt-3 text-[14px] text-muted">{body}</p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="lg:hidden mb-8 text-center"><h1 className="display text-[40px]">{title}</h1><p className="mt-3 text-[14px] text-muted max-w-sm">{body}</p></div>
            {children}
          </div>
        </div>
      </main>
    </>
  );
}
