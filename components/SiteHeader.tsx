"use client";

import Image from "next/image";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PlayStoreButton } from "@/components/PlayStoreButton";
import { TrackedLink } from "@/components/TrackedLink";
import { useI18n } from "@/components/I18nProvider";
import { localePath } from "@/lib/i18n/config";

export function SiteHeader() {
  const { locale, dict } = useI18n();
  const links = [
    { href: localePath(locale, "/privacy"), label: dict.nav.privacy, to: "/privacy" },
    { href: localePath(locale, "/terms"), label: dict.nav.terms, to: "/terms" },
  ] as const;

  return (
    <header className="relative z-20 shrink-0 border-b border-white/[0.06] surface-glass">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-6 py-3.5 sm:gap-4 sm:py-4">
        <TrackedLink
          href={localePath(locale)}
          event="navigate"
          eventParams={{ to: "/", location: "header" }}
          className="group flex min-w-0 items-center gap-3 text-sand transition"
        >
          <Image
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 transition duration-300 group-hover:brightness-110"
            priority
          />
          <span className="font-display text-lg tracking-tight transition group-hover:text-ember">
            Altalaya
          </span>
        </TrackedLink>
        <div className="flex items-center gap-3 sm:gap-5">
          <nav className="hidden items-center gap-1 text-sm text-mist sm:flex">
            {links.map((link) => (
              <TrackedLink
                key={link.href}
                href={link.href}
                event="navigate"
                eventParams={{ to: link.to, location: "header" }}
                className="px-3 py-1.5 transition hover:bg-white/[0.04] hover:text-sand"
              >
                {link.label}
              </TrackedLink>
            ))}
          </nav>
          <PlayStoreButton location="header" variant="header" />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
