"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { SignInButton, Show, UserButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { PEGLogo } from "@/components/brand/PEGLogo";
import { nav } from "@/config/site";

export function Header({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const dark = tone === "dark";
  return (
    <header className={`relative z-40 ${dark ? "text-cream" : "text-ink"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <PEGLogo tone={dark ? "cream" : "ink"} variant="short" />
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium">
          {nav.map((n) => {
            const active = pathname === n.href.split("#")[0] && n.href !== "/#analyze";
            return (
              <Link key={n.href} href={n.href} className={`transition-opacity ${active ? "opacity-100" : "opacity-70 hover:opacity-100"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className={`btn btn-sm ${dark ? "text-cream hover:bg-white/10" : "btn-ghost"}`}>Sign in</button>
            </SignInButton>
            <Link href="/sign-up" className={`btn btn-sm ${dark ? "btn-light" : "btn-primary"}`}>Get started</Link>
          </Show>
          <Show when="signed-in">
            <Link href="/watchlist" className="btn btn-sm btn-ghost opacity-80">Watchlist</Link>
            <Link href="/history" className="btn btn-sm btn-ghost opacity-80">History</Link>
            <UserButton />
          </Show>
        </div>
        <button className="md:hidden p-2 -mr-2" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden absolute inset-x-0 top-[72px] z-50 mx-4 rounded-2xl glass p-4 text-ink shadow-lift">
          <nav className="flex flex-col">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-3 text-[15px] font-medium border-b hairline last:border-0">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex gap-2">
            <Show when="signed-out">
              <SignInButton mode="modal"><button className="btn btn-secondary flex-1">Sign in</button></SignInButton>
              <Link href="/sign-up" className="btn btn-primary flex-1">Get started</Link>
            </Show>
            <Show when="signed-in">
              <Link href="/watchlist" className="btn btn-secondary flex-1">Watchlist</Link>
              <Link href="/history" className="btn btn-secondary flex-1">History</Link>
              <UserButton />
            </Show>
          </div>
        </div>
      )}
    </header>
  );
}
