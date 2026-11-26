import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deleteOwnAccountAction,
  signInWithPasswordAction,
  signOutDeleteAccountAction,
} from "./actions";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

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
    path: "/delete-account",
    title: dict.meta.deleteAccountTitle,
    description: dict.meta.deleteAccountDescription,
  });
}

function errorMessage(
  code: string | undefined,
  dict: Awaited<ReturnType<typeof getDictionary>>,
) {
  if (!code) return null;
  if (code === "confirm") return dict.deleteAccount.errors.confirm;
  if (code === "auth") return dict.deleteAccount.errors.auth;
  if (code === "oauth") return dict.deleteAccount.errors.oauth;
  if (code === "photos") return dict.deleteAccount.errors.photos;
  return code;
}

export default async function DeleteAccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string; deleted?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const { error, deleted } = await searchParams;

  if (deleted === "1") {
    return (
      <section className="mx-auto w-full max-w-lg px-6 py-12 sm:py-16">
        <Link
          href={localePath(lang)}
          className="text-sm text-mist/80 transition hover:text-sand"
        >
          {dict.legal.back}
        </Link>
        <h1 className="mt-8 font-display text-4xl tracking-[-0.02em] text-sand">
          {dict.deleteAccount.doneTitle}
        </h1>
        <p className="mt-4 text-base leading-7 text-mist">
          {dict.deleteAccount.doneBody}
        </p>
        <Link
          href={localePath(lang)}
          className="btn-ghost mt-8 inline-block border border-white/12 px-5 py-2.5 text-sm font-semibold tracking-wide text-sand transition duration-300 hover:border-ember/45 hover:text-ember"
        >
          {dict.deleteAccount.backHome}
        </Link>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let username: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .maybeSingle();
    username = (profile?.username as string | null) ?? null;
  }

  const alert = errorMessage(error, dict);

  return (
    <section className="mx-auto w-full max-w-lg px-6 py-12 sm:py-16">
      <Link
        href={localePath(lang)}
        className="text-sm text-mist/80 transition hover:text-sand"
      >
        {dict.legal.back}
      </Link>

      <h1 className="mt-8 font-display text-4xl tracking-[-0.02em] text-sand sm:text-5xl">
        {dict.deleteAccount.title}
      </h1>
      <p className="mt-4 text-base leading-7 text-mist">
        {dict.deleteAccount.intro}
      </p>

      <ul className="mt-6 space-y-2.5 text-sm leading-6 text-mist">
        {[
          dict.deleteAccount.removesProfile,
          dict.deleteAccount.removesSpots,
          dict.deleteAccount.removesPhotos,
          dict.deleteAccount.keepsReports,
        ].map((item) => (
          <li key={item} className="flex gap-3">
            <span
              className="mt-[0.55em] h-px w-4 shrink-0 bg-gradient-to-r from-ember to-ember/20"
              aria-hidden
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm leading-6 text-mist/80">
        {dict.deleteAccount.inAppHint}{" "}
        <Link
          href={localePath(lang, "/privacy")}
          className="text-ember underline decoration-ember/40 underline-offset-2 transition hover:decoration-ember"
        >
          {dict.deleteAccount.privacyLink}
        </Link>
        {dict.legal.period}
      </p>

      {alert ? (
        <p className="mt-6 text-sm text-ember" role="alert">
          {alert}
        </p>
      ) : null}

      {user ? (
        <div className="mt-10 space-y-6 border border-white/[0.1] bg-ridge/50 p-5 backdrop-blur-sm">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-mist/55">
              {dict.deleteAccount.signedInAs}
            </p>
            <p className="mt-2 text-sand">
              {username ?? user.email ?? user.id}
            </p>
            {username && user.email ? (
              <p className="mt-0.5 text-sm text-mist/70">{user.email}</p>
            ) : null}
          </div>

          <form action={deleteOwnAccountAction} className="space-y-4">
            <input type="hidden" name="lang" value={lang} />
            <label className="block space-y-1.5 text-sm">
              <span className="text-mist">
                {dict.deleteAccount.confirmLabel}{" "}
                <span className="font-mono text-sand">{dict.deleteAccount.confirmWord}</span>
              </span>
              <input
                name="confirm"
                type="text"
                required
                autoComplete="off"
                spellCheck={false}
                placeholder={dict.deleteAccount.confirmWord}
                className="w-full border border-white/12 bg-ink/50 px-3 py-2.5 text-sand outline-none transition focus:border-ember/60"
              />
            </label>
            <button
              type="submit"
              className="btn-primary w-full bg-ember px-4 py-2.5 text-sm font-semibold tracking-wide text-ink transition duration-300 hover:bg-[#ff8f2a]"
            >
              {dict.deleteAccount.deleteCta}
            </button>
          </form>

          <form action={signOutDeleteAccountAction}>
            <input type="hidden" name="lang" value={lang} />
            <button
              type="submit"
              className="text-sm text-mist underline decoration-white/15 underline-offset-2 transition hover:text-sand hover:decoration-ember/50"
            >
              {dict.deleteAccount.signOut}
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-10 space-y-8">
          <GoogleSignInButton
            lang={lang}
            label={dict.deleteAccount.continueGoogle}
            errorLabel={dict.deleteAccount.errors.oauth}
          />

          <p className="text-center text-[0.7rem] uppercase tracking-[0.22em] text-mist/55">
            {dict.deleteAccount.orEmail}
          </p>

          <form action={signInWithPasswordAction} className="space-y-4">
            <input type="hidden" name="lang" value={lang} />
            <label className="block space-y-1.5 text-sm">
              <span className="text-mist">{dict.deleteAccount.email}</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
                className="w-full border border-white/12 bg-ridge/50 px-3 py-2.5 text-sand outline-none transition focus:border-ember/60"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="text-mist">{dict.deleteAccount.password}</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="w-full border border-white/12 bg-ridge/50 px-3 py-2.5 text-sand outline-none transition focus:border-ember/60"
              />
            </label>
            <button
              type="submit"
              className="btn-primary w-full bg-ember px-4 py-2.5 text-sm font-semibold tracking-wide text-ink transition duration-300 hover:bg-[#ff8f2a]"
            >
              {dict.deleteAccount.signIn}
            </button>
          </form>

          <p className="text-sm leading-6 text-mist/70">
            {dict.deleteAccount.emailFallback}{" "}
            <a
              href={`mailto:privacy@altalaya.app?subject=${encodeURIComponent(
                dict.deleteAccount.emailSubject,
              )}`}
              className="text-ember underline decoration-ember/40 underline-offset-2 transition hover:decoration-ember"
            >
              privacy@altalaya.app
            </a>
            {dict.legal.period}
          </p>
        </div>
      )}
    </section>
  );
}
