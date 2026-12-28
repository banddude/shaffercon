import { ASSET_PATH } from '@/app/config';
import jobs from './jobs.json';
import s from './JobProof.module.css';

// Every job price comes from a Shaffer invoice for finished work, every photo from
// the crew on that job, and the review is copied word for word from Google. The usual
// panel upgrade price in the panel intro is the figure the owner quotes.
// Keep customer names, addresses and commercial clients out of this file.
type Job = { title: string; price: string; where?: string; body?: string; note?: string };
type Photo = { image: string; width: number; height: number; large?: boolean; alt: string; caption: string };
type Page = { eyebrow: string; heading: string; intro: string; jobs: Job[]; photos: Photo[] };
export type JobPage = keyof typeof jobs.pages;

export default function JobProof({ id }: { id: JobPage }) {
  const page: Page = jobs.pages[id];
  const { review } = jobs;
  // Two wide photos fill the right column, so the review goes under the jobs instead.
  const wide = page.photos.some(photo => photo.large);
  const quote = (
    <figure className={s.review}>
      <blockquote>{review.text}</blockquote>
      <figcaption><strong>{review.name}</strong> {review.source}</figcaption>
    </figure>
  );
  const src = (image: string, width: number) => ASSET_PATH(`/images/field/${image}-${width}.webp`);
  return (
    <section id="prices" className={s.band}>
      <div className="sc-shell sc-section">
        <p className="sc-eyebrow">{page.eyebrow}</p>
        <h2 className="sc-heading">{page.heading}</h2>
        <p className={'sc-intro ' + s.intro}>{page.intro}</p>
        <div className={s.layout}>
          <div className={s.column}>
            <ul className={s.jobs}>
              {page.jobs.map(job => (
                <li key={job.title}>
                  <div className={s.head}>
                    <h3>{job.title}</h3>
                    <p className={s.price}>{job.price}</p>
                  </div>
                  {job.where && <p className={s.where}>{job.where}</p>}
                  {job.body && <p>{job.body}</p>}
                  {job.note && <p className={s.note}>{job.note}</p>}
                </li>
              ))}
            </ul>
            {wide && quote}
          </div>
          <div className={s.column}>
            <div className={page.photos.length > 1 && !wide ? s.pair : s.photos}>
              {page.photos.map(photo => (
                <figure key={photo.image}>
                  <img src={src(photo.image, photo.large ? 960 : 480)} width={photo.width} height={photo.height}
                    srcSet={photo.large ? `${src(photo.image, 480)} 480w, ${src(photo.image, 960)} 960w` : undefined}
                    sizes={photo.large ? '(max-width: 900px) 90vw, 440px' : undefined}
                    loading="lazy" decoding="async" alt={photo.alt} />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
            {!wide && quote}
          </div>
        </div>
      </div>
    </section>
  );
}
