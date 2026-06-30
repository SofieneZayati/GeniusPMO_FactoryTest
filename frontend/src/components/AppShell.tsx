import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Factory" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#172026]">
      <header className="border-b border-[#d9dee5] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="text-xl font-semibold">
            Factory Test
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md border border-[#d9dee5] bg-white px-3 py-2 text-[#41505d] transition hover:border-[#9aa7b4] hover:text-[#172026]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
