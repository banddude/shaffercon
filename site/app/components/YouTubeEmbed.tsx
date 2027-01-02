import { ArrowUpRight } from "lucide-react";
import s from "./YouTubeEmbed.module.css";

export interface YouTubeVideoItem {
  id: string;
  title: string;
  description: string;
  /** Must be an approved https://shaffercon.com/images/... asset URL */
  thumbnailUrl: string;
  uploadDate: string;
  /** ISO-8601 duration, e.g. "PT1M8S" */
  duration: string;
  durationLabel: string;
}

export function YouTubeVideoSection({
  id = "videos",
  eyebrow = "Watch on @shaffercon",
  heading,
  intro,
  videos,
  band = false,
}: {
  id?: string;
  eyebrow?: string;
  heading: string;
  intro?: string;
  videos: YouTubeVideoItem[];
  band?: boolean;
}) {
  return (
    <section id={id} className={band ? "sc-section" : "sc-section sc-shell"}>
      <div className={band ? "sc-shell" : undefined}>
        <p className="sc-eyebrow">{eyebrow}</p>
        <h2 className="sc-heading">{heading}</h2>
        {intro && <p className="sc-intro">{intro}</p>}
        <div className={s.grid}>
          {videos.map((v) => {
            const watchUrl = `https://www.youtube.com/watch?v=${v.id}`;
            const embedUrl = `https://www.youtube-nocookie.com/embed/${v.id}?rel=0`;
            const schema = {
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: v.title,
              description: v.description,
              thumbnailUrl: [v.thumbnailUrl],
              uploadDate: v.uploadDate,
              duration: v.duration,
              contentUrl: watchUrl,
              embedUrl,
              publisher: {
                "@type": "Organization",
                name: "Shaffer Construction, Inc.",
                url: "https://shaffercon.com",
                logo: {
                  "@type": "ImageObject",
                  url: "https://shaffercon.com/images/shaffer-logo-mini.png",
                },
              },
            };
            return (
              <article key={v.id} className={s.card}>
                <script
                  type="application/ld+json"
                  dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
                />
                <div className={s.frame}>
                  <iframe
                    src={embedUrl}
                    title={v.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <h3>{v.title}</h3>
                <p>{v.description}</p>
                <div className={s.meta}>
                  <span>{v.durationLabel}</span>
                  <a href={watchUrl} target="_blank" rel="noopener noreferrer">
                    Watch on YouTube <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
