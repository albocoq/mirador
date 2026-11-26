"use client";

import { useEffect, useId, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { trackEvent } from "@/lib/analytics";
import { DISCORD_INVITE_URL, PLAY_STORE_URL } from "@/lib/config";

type Props = {
  className?: string;
};

export function DiscordJoin({ className = "" }: Props) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const discordHref = DISCORD_INVITE_URL || "#";

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={`inline-block ${className}`}>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          trackEvent("discord_modal_open");
        }}
        className="btn-ghost inline-flex items-center justify-center border border-white/12 px-6 py-3 text-sm font-semibold tracking-wide text-sand transition duration-300 hover:border-[#5865F2]/45 hover:text-[#aab0ff]"
      >
        {dict.discord.cta}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="presentation"
        >
          <button
            type="button"
            aria-label={dict.discord.close}
            className="absolute inset-0 bg-ink/75 backdrop-blur-md"
            onClick={() => setOpen(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 w-full max-w-md border border-white/[0.1] bg-ridge/95 p-5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-6"
          >
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ember/50 to-transparent"
              aria-hidden
            />
            <h2
              id={titleId}
              className="font-display text-xl tracking-tight text-sand sm:text-2xl"
            >
              {dict.discord.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-mist sm:text-base sm:leading-7">
              {dict.discord.body}
            </p>
            <p className="mt-3 text-sm leading-6 text-mist sm:text-base sm:leading-7">
              {dict.discord.playHint}{" "}
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ember underline decoration-ember/40 underline-offset-2 hover:text-[#ff8f2a]"
                onClick={() =>
                  trackEvent("play_store_click", { location: "discord_modal" })
                }
              >
                {dict.home.playStoreCta}
              </a>
              .
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-mist transition hover:bg-white/[0.08] hover:text-sand sm:w-auto"
              >
                {dict.discord.cancel}
              </button>
              <a
                href={discordHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center bg-[#5865F2] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_-16px_rgba(88,101,242,0.9)] transition hover:bg-[#4752C4] sm:w-auto"
                onClick={() => {
                  trackEvent("discord_join");
                  setOpen(false);
                }}
              >
                {dict.discord.confirm}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
