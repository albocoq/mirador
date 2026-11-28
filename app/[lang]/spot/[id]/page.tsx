import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { OpenInAppBanner } from "@/components/OpenInAppBanner";
import { SpotActions } from "@/components/SpotActions";
import { SpotGallery } from "@/components/SpotGallery";
import { SpotMap } from "@/components/SpotMap";
import { spotWebUrl } from "@/lib/deep-links";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import {
  absoluteUrl,
  ANDROID_PACKAGE,
  localeAlternates,
  ogLocaleByLang,
  SITE_NAME,
} from "@/lib/seo";
import { getPublicSpot, type PublicSpot } from "@/lib/spots/public";

type SpotParams = { lang: string; id: string };

function truncate(text: string, max = 200) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

function spotShareDescription(spot: PublicSpot, fallback: string) {
  const meta: string[] = [];
  if (spot.username) meta.push(spot.username);
  if (spot.rating != null) meta.push(`${spot.rating}/5`);
  if (spot.altitude != null) meta.push(`${Math.round(spot.altitude)} m`);
  const tags = (spot.tags ?? [])
    .filter(Boolean)
    .slice(0, 5)
    .map((tag) => tag.replaceAll("-", " "));
  if (tags.length) meta.push(tags.join(", "));

  const parts: string[] = [];
  if (spot.description?.trim()) parts.push(spot.description.trim());
  if (meta.length) parts.push(meta.join(" · "));
  return truncate(parts.join(" — ") || fallback);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<SpotParams>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) return {};
  const [spot, dict] = await Promise.all([
    getPublicSpot(id),
    getDictionary(lang),
  ]);
  if (!spot) return { title: dict.spot.fallbackTitle };

  const title = spot.title || dict.spot.fallbackTitle;
  const description = spotShareDescription(spot, dict.meta.description);
  const path = `/spot/${id}`;
  const url = absoluteUrl(lang, path);
  const appUrl = spotWebUrl(id);

  // Image comes from ./opengraph-image.tsx (same-origin, sized for WhatsApp).
  // Do NOT point og:image at raw Supabase photos — they're usually too heavy.
  return {
    title,
    description,
    alternates: localeAlternates(lang, path),
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: ogLocaleByLang[lang],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    appLinks: {
      android: {
        package: ANDROID_PACKAGE,
        app_name: SITE_NAME,
        url: appUrl,
      },
      web: {
        url,
        should_fallback: true,
      },
    },
    other: {
      "google-play-app": `app-id=${ANDROID_PACKAGE}`,
      "al:android:url": appUrl,
      "al:android:package": ANDROID_PACKAGE,
      "al:android:app_name": SITE_NAME,
      "al:web:url": url,
    },
  };
}

export default async function SpotPage({
  params,
}: {
  params: Promise<SpotParams>;
}) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();

  const [spot, dict] = await Promise.all([
    getPublicSpot(id),
    getDictionary(lang),
  ]);
  if (!spot) notFound();

  const ua = (await headers()).get("user-agent") ?? "";
  const isAndroid = /android/i.test(ua);
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const title = spot.title || dict.spot.fallbackTitle;
  const images = spot.image_urls?.filter(Boolean) ?? [];
  const tags = spot.tags?.filter(Boolean) ?? [];
  const hasPosition = spot.latitude != null && spot.longitude != null;

  return (
    <div
      data-os={isAndroid ? "android" : isIOS ? "ios" : "desktop"}
      className="flex h-dvh flex-col bg-zinc-950 text-white"
    >
      {isAndroid ? (
        <OpenInAppBanner spotId={spot.id} />
      ) : (
        <p className="shrink-0 bg-sand px-4 py-3 text-center text-sm font-medium text-black">
          {dict.spot.iosBanner}
        </p>
      )}
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1.15fr)_minmax(190px,0.85fr)] overflow-hidden lg:grid-cols-[minmax(340px,460px)_minmax(0,1fr)] lg:grid-rows-1">
        <section className="flex min-h-0 flex-col gap-3 overflow-hidden px-5 py-4 sm:px-6 lg:border-r lg:border-white/10">
          <div className="shrink-0">
            <h1 className="font-display text-3xl leading-tight tracking-tight lg:text-4xl">
              {title}
            </h1>
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-white/70">
              {spot.username ? <span>{spot.username}</span> : null}
              {spot.rating != null ? <span>{spot.rating}/5</span> : null}
              {spot.altitude != null ? (
                <span>{Math.round(spot.altitude)} m</span>
              ) : null}
            </p>
            <div className="mt-3">
              <SpotActions
                title={title}
                url={spotWebUrl(spot.id)}
                latitude={spot.latitude}
                longitude={spot.longitude}
              />
            </div>
            {tags.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="border border-white/15 px-2 py-1 text-xs uppercase tracking-wide text-white/75"
                  >
                    {tag.replaceAll("-", " ")}
                  </li>
                ))}
              </ul>
            ) : null}
            {spot.description ? (
              <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-white/80">
                {spot.description}
              </p>
            ) : null}
          </div>
          {images.length > 0 ? (
            <div className="min-h-0 flex-1">
              <SpotGallery images={images} title={title} />
            </div>
          ) : null}
        </section>
        <div className="min-h-0">
          {hasPosition ? (
            <SpotMap
              latitude={spot.latitude as number}
              longitude={spot.longitude as number}
              title={title}
            />
          ) : (
            <div className="grid h-full place-items-center px-6 text-sm text-white/60">
              {dict.spot.noPosition}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
