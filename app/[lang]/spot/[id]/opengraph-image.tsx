import { ImageResponse } from "next/og";
import { getPublicSpot, spotPhotoForOg } from "@/lib/spots/public";
import { SITE_NAME } from "@/lib/seo";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function resolvePhotoUrl(raw: string): Promise<string | null> {
  const candidates = [spotPhotoForOg(raw), raw];
  for (const src of candidates) {
    try {
      const res = await fetch(src, {
        method: "HEAD",
        signal: AbortSignal.timeout(5_000),
        next: { revalidate: 3600 },
      });
      if (res.ok) return src;
    } catch {
      // try next candidate
    }
  }
  // HEAD may be blocked — still attempt the transformed URL in <img>.
  return spotPhotoForOg(raw);
}

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { id } = await params;
  const spot = await getPublicSpot(id);
  const title = spot?.title?.trim() || SITE_NAME;
  const rawPhoto = spot?.image_urls?.find(Boolean) ?? null;
  const photoSrc = rawPhoto ? await resolvePhotoUrl(rawPhoto) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#10100f",
          color: "#f3ebe2",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        {photoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- OG canvas
          <img
            src={photoSrc}
            alt=""
            width={1200}
            height={630}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: photoSrc
              ? "linear-gradient(180deg, rgba(16,16,15,0.15) 0%, rgba(16,16,15,0.75) 100%)"
              : "linear-gradient(160deg, #1a1612 0%, #10100f 45%, #0c0b0a 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "56px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: "#ff7a00",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              marginBottom: 16,
            }}
          >
            {SITE_NAME}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 42 ? 52 : 64,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              fontWeight: 700,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
