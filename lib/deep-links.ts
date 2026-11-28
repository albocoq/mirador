import { PLAY_STORE_URL } from "@/lib/config";
import { ANDROID_PACKAGE, SITE_URL } from "@/lib/seo";

/** Canonical share / App Link path (no locale prefix). */
export function spotAppPath(spotId: string) {
  return `/spot/${spotId}`;
}

export function spotWebUrl(spotId: string) {
  return `${SITE_URL}${spotAppPath(spotId)}`;
}

/**
 * Chrome Android Intent URL: opens the installed app on this spot,
 * otherwise falls back to Play Store (or a custom URL).
 *
 * Resolves to https://www.altalaya.app/spot/{id} for App Links,
 * and altalaya://spot/{id} as a secondary scheme attempt isn't needed —
 * package= pins com.altalaya.app.
 */
export function androidOpenSpotIntentUrl(
  spotId: string,
  fallbackUrl: string = PLAY_STORE_URL,
) {
  const host = new URL(SITE_URL).host;
  const path = spotAppPath(spotId).replace(/^\//, "");
  return `intent://${host}/${path}#Intent;scheme=https;package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`;
}

/** Custom-scheme Intent — useful when https App Links aren't verified on-device. */
export function androidOpenSpotCustomIntentUrl(
  spotId: string,
  fallbackUrl: string = PLAY_STORE_URL,
) {
  const path = spotAppPath(spotId).replace(/^\//, "");
  return `intent://${path}#Intent;scheme=altalaya;package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`;
}
