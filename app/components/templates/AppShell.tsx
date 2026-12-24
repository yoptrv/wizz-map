import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/app/components/atoms/Brand";
import { Icon } from "@/app/components/atoms/Icon";
import { HomeAction } from "@/app/components/organisms/HomeAction";
import type { Role } from "@/app/types/survey";
export function AppShell({
  children,
  active,
  role,
  actions,
}: {
  children: ReactNode;
  active: "upload" | "locations" | "status";
  role: Role;
  actions: ReactNode;
}) {
  return (
    <div className="flex-1">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:p-4">
        Ke konten utama
      </a>
      <header className="h-14 border-b border-line bg-white">
        <div className="mx-auto flex h-full max-w-2xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex min-h-12 items-center">
            <Brand />
          </Link>
          {actions}
        </div>
      </header>
      <main id="content" className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pb-24 pt-4 sm:gap-5 sm:px-6 sm:pt-6">
        {children}
      </main>
      <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-10 h-16 border-t border-line bg-white">
        <div className="mx-auto flex h-full max-w-2xl">
          <Link href="/" className="nav-item" aria-current={active === "upload" ? "page" : undefined}>
            <span className="rounded-full px-4 py-1"><Icon name="scan" className="size-[22px]" /></span>
            Scan
          </Link>
          <HomeAction />
          <Link href="/locations" className="nav-item" aria-current={active === "locations" ? "page" : undefined}>
            <span className="rounded-full px-4 py-1"><Icon name="history" className="size-[22px]" /></span>
            Kunjungan
          </Link>
          {role === "dev" && (
            <Link href="/status" className="nav-item" aria-current={active === "status" ? "page" : undefined}>
              <span className="rounded-full px-4 py-1"><Icon name="activity" className="size-[22px]" /></span>
              Status
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
