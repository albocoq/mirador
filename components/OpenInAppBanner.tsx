"use client";

import { useI18n } from "@/components/I18nProvider";
import { PLAY_STORE_URL } from "@/lib/config";
import { androidOpenSpotCustomIntentUrl } from "@/lib/deep-links";

type Props = {
  spotId: string;
};

export function OpenInAppBanner({ spotId }: Props) {
  const { dict } = useI18n();
  // Custom scheme from an in-page tap: Chrome won't "re-open" the same https
  // URL you're already on. package= still pins com.altalaya.app; Play is fallback.
  const intentHref = androidOpenSpotCustomIntentUrl(spotId);

  return (
    <p className="shrink-0 bg-sand px-4 py-3 text-center text-sm font-medium text-black">
      {dict.spot.androidBanner}{" "}
      <a
        href={intentHref}
        className="font-semibold underline underline-offset-2"
      >
        {dict.spot.openInApp}
      </a>
      {" · "}
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        {dict.home.playStoreCta}
      </a>
    </p>
  );
}
