import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/app/components/atoms/Brand";
import { Icon } from "@/app/components/atoms/Icon";
import { buildHomeDirectionsUrl } from "@/app/lib/maps-url";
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
  const links = [
    { key: "upload", href: "/", label: "Foto lokasi", icon: "photo" },
    { key: "locations", href: "/locations", label: "Kunjungan", icon: "history" },
    { key: "status", href: "/status", label: "Sistem", icon: "activity" },
  ] as const;
  const homeUrl = buildHomeDirectionsUrl(
    process.env.WIZZMAPS_HOME_LATITUDE,
    process.env.WIZZMAPS_HOME_LONGITUDE,
  );

  return (
    <div className="min-h-viewport">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:p-4">
        Ke konten utama
      </a>
      <header className="sticky -top-[68px] z-10 border-b border-line bg-white md:top-0">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center px-4 md:grid-cols-[1fr_auto_1fr] md:px-8">
          <Link href="/" className="flex min-h-[68px] w-fit items-center">
            <Brand />
          </Link>
          <nav
            aria-label="Navigasi utama"
            className="col-span-2 row-start-2 -mx-4 flex border-t border-line md:col-span-1 md:col-start-2 md:row-start-1 md:mx-0 md:border-t-0"
          >
            {links.map((link) => {
              if (link.key === "status" && role !== "dev") return null;
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active === link.key ? "page" : undefined}
                  className="flex min-h-12 flex-1 items-center justify-center gap-1.5 border-b-[3px] border-transparent px-1 pt-[3px] text-sm font-semibold whitespace-nowrap text-muted hover:bg-canvas aria-[current=page]:border-brand aria-[current=page]:bg-tint aria-[current=page]:text-brand-dark md:min-h-[72px] md:gap-2 md:px-3 lg:px-5"
                >
                  <Icon
                    name={link.icon}
                    className={homeUrl && role === "dev"
                      ? "hidden size-[18px] md:block"
                      : "hidden size-[18px] min-[352px]:block"}
                  />
                  {link.label}
                </Link>
              );
            })}
            {homeUrl && (
              <a
                href={homeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 flex-1 items-center justify-center border-b-[3px] border-transparent px-2 pt-[3px] text-sm font-semibold text-brand-dark hover:bg-tint md:min-h-[72px] md:px-3 lg:px-5"
              >
                Pulang
              </a>
            )}
          </nav>
          <div className="col-start-2 row-start-1 justify-self-end md:col-start-3">
            {actions}
          </div>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-3xl space-y-6 px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
        {children}
      </main>
    </div>
  );
}
