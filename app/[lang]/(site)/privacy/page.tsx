import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getLegalMarkdown } from "@/lib/legal";
import { buildPageMetadata } from "@/lib/seo";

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
    path: "/privacy",
    title: dict.meta.privacyTitle,
    description: dict.meta.privacyDescription,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const source = await getLegalMarkdown("privacy", lang);

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
      <Link
        href={localePath(lang)}
        className="text-sm text-mist/80 transition hover:text-sand"
      >
        {dict.legal.back}
      </Link>
      <div className="mt-8 border-t border-white/[0.07] pt-8">
        <Markdown source={source} />
      </div>
      <p className="mt-14 border-t border-white/[0.07] pt-8 text-sm text-mist/70">
        {dict.legal.alsoSeeTerms}{" "}
        <Link
          href={localePath(lang, "/terms")}
          className="text-ember underline decoration-ember/40 underline-offset-2 transition hover:decoration-ember"
        >
          {dict.legal.termsLink}
        </Link>
        {dict.legal.period}
      </p>
    </section>
  );
}
