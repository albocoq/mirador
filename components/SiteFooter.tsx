"use client";

import Link from "next/link";
import { CookieSettingsButton } from "@/components/CookieConsent";
import { PlayStoreButton } from "@/components/PlayStoreButton";
import { useI18n } from "@/components/I18nProvider";
import { trackEvent } from "@/lib/analytics";
import { localePath } from "@/lib/i18n/config";

export function SiteFooter() {
  const { locale, dict } = useI18n();

  return (
    <footer className="relative z-20 shrink-0 border-t border-white/[0.06] surface-glass">
      <div className="mx-auto w-full max-w-5xl px-6 py-4 text-sm text-mist/55">
        <p className="tracking-wide">
          © {new Date().getFullYear()} Altalaya. {dict.footer.tagline}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <PlayStoreButton location="footer" variant="footer" />
          <span>
            {dict.footer.contact}{" "}
            <a
              href="mailto:privacy@altalaya.app"
              className="text-mist/80 underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50"
              onClick={() => trackEvent("contact_email")}
            >
              privacy@altalaya.app
            </a>
          </span>
          <Link
            href={localePath(locale, "/privacy")}
            className="underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50"
          >
            {dict.footer.privacy}
          </Link>
          <Link
            href={localePath(locale, "/terms")}
            className="underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50"
          >
            {dict.footer.terms}
          </Link>
          <Link
            href={localePath(locale, "/delete-account")}
            className="underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50"
          >
            {dict.footer.deleteAccount}
          </Link>
          <CookieSettingsButton className="underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50" />
        </p>
      </div>
    </footer>
  );
}
