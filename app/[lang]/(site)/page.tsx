import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { DiscordJoin } from "@/components/DiscordJoin";
import { PlayStoreButton } from "@/components/PlayStoreButton";
import { SocialLinks } from "@/components/SocialLinks";
import { TrackedLink } from "@/components/TrackedLink";
import { PLAY_STORE_URL, SOCIAL_LINKS } from "@/lib/config";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import {
  absoluteUrl,
  ANDROID_PACKAGE,
  buildPageMetadata,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);

  return buildPageMetadata({
    locale: lang,
    path: "/",
    title: dict.meta.title,
    description: dict.meta.description,
    keywords: dict.meta.keywords,
    absoluteTitle: true,
  });
}

function jsonLdForHome(locale: Locale, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        email: "privacy@altalaya.app",
        sameAs: SOCIAL_LINKS.map((link) => link.href),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description,
        inLanguage: locale,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(locale)}#webpage`,
        url: absoluteUrl(locale),
        name: SITE_NAME,
        description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#mobileapp` },
        inLanguage: locale,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#mobileapp`,
        name: SITE_NAME,
        operatingSystem: "Android",
        applicationCategory: "TravelApplication",
        description,
        url: PLAY_STORE_URL,
        downloadUrl: PLAY_STORE_URL,
        installUrl: PLAY_STORE_URL,
        image: `${SITE_URL}/icon-512x512.png`,
        author: { "@id": `${SITE_URL}/#organization` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "EUR",
        },
        applicationSuite: SITE_NAME,
        softwareVersion: "1",
        sameAs: [PLAY_STORE_URL],
        additionalProperty: {
          "@type": "PropertyValue",
          name: "package",
          value: ANDROID_PACKAGE,
        },
      },
    ],
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const privacyHref = localePath(lang, "/privacy");
  const termsHref = localePath(lang, "/terms");
  const jsonLd = jsonLdForHome(lang, dict.meta.description);

  return (
    <section className="relative mx-auto flex min-h-full w-full max-w-5xl flex-col justify-center px-6 py-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="logo-halo reveal w-fit">
        <Image
          src="/logo.png"
          alt={dict.home.logoAlt}
          width={120}
          height={120}
          className="size-20 sm:size-28"
          priority
          sizes="112px"
        />
      </div>

      <h1 className="reveal reveal-delay-1 mt-5 font-display text-5xl leading-[0.92] tracking-[-0.03em] text-sand sm:mt-6 sm:text-6xl md:text-7xl">
        Altalaya
      </h1>

      <p className="reveal reveal-delay-2 mt-5 max-w-xl text-base leading-7 text-mist/90 sm:text-lg sm:leading-8">
        {dict.home.tagline}
      </p>

      <div className="reveal reveal-delay-3 mt-7 flex flex-wrap items-start gap-3">
        <PlayStoreButton location="home_cta" />
        <DiscordJoin />
        <TrackedLink
          href={privacyHref}
          event="navigate"
          eventParams={{ to: "/privacy", location: "home_cta" }}
          className="btn-ghost border border-white/12 px-6 py-3 text-sm font-semibold tracking-wide text-sand transition duration-300 hover:border-ember/45 hover:text-ember"
        >
          {dict.home.privacyCta}
        </TrackedLink>
        <TrackedLink
          href={termsHref}
          event="navigate"
          eventParams={{ to: "/terms", location: "home_cta" }}
          className="btn-ghost border border-white/12 px-6 py-3 text-sm font-semibold tracking-wide text-sand transition duration-300 hover:border-ember/45 hover:text-ember"
        >
          {dict.home.termsCta}
        </TrackedLink>
      </div>

      <div className="reveal reveal-delay-4 mt-10 max-w-xl border-t border-white/[0.07] pt-8">
        <p className="text-sm leading-6 text-mist/75 sm:text-[0.95rem] sm:leading-7">
          {dict.home.about}
        </p>
        <ul className="mt-5 space-y-2.5 text-sm leading-6 text-mist/70">
          {dict.home.features.map((feature) => (
            <li key={feature} className="flex gap-3">
              <span
                className="mt-[0.55em] h-px w-4 shrink-0 bg-gradient-to-r from-ember to-ember/20"
                aria-hidden
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="reveal reveal-delay-5 mt-10">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-mist/55">
          {dict.home.followUs}
        </p>
        <SocialLinks className="mt-3.5" />
      </div>
    </section>
  );
}
