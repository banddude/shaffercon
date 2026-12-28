import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { COMPANY_SHARE_IMAGE } from '@/app/config';
import { BreadcrumbSchema } from '@/app/components/schemas/BreadcrumbSchema';
import { ServiceSchema } from '@/app/components/schemas/ServiceSchema';
import ServiceHero from '@/app/components/ServiceHero';
import JobProof from './JobProof';
import trades from './trades.json';
import s from './Trade.module.css';

type TradeKey = keyof typeof trades;
const photos = {panel:'home',rewire:'wiring',estimate:'commercial',takeoff:'trench',drafting:'wiring'} as const;
export function tradeMetadata(id:TradeKey): Metadata {
  const {title,description,slug} = trades[id];
  const url = '/'+slug+'/';
  const images = [COMPANY_SHARE_IMAGE];
  return {
    title:{absolute:title}, description, alternates:{canonical:url},
    openGraph:{type:'website',url,siteName:'Shaffer Construction',title,description,images},
    twitter:{card:'summary_large_image',title,description,images},
  };
}

export function Choices({items}: {items:string[][]}) {
  return <div className={s.grid}>
    {items.map(([title,body,href],i)=><article key={title}>
      <span aria-hidden="true">0{i+1}</span>
      <h3>{href ? <Link prefetch={false} href={href}>{title} <ArrowUpRight size={19}/></Link> : title}</h3>
      <p>{body}</p>
    </article>)}
  </div>;
}

export default function Trade({id}:{id:TradeKey}) {
  const d = trades[id];
  const isBid = d.slug.startsWith('precon/');
  const quote = '/contact-us/?service='+d.quote;
  return <main className="sc-light">
    <BreadcrumbSchema items={[{label:'Home',href:'/'},...(isBid?[{label:'Pre-construction',href:'/precon/'}]:[]),{label:d.label}]}/>
    <ServiceSchema serviceName={d.heading} description={d.description} areaServed="Los Angeles" url={'https://shaffercon.com/'+d.slug+'/'}/>
    <ServiceHero heading={d.heading} intro={d.intro} photo={photos[id]} quoteHref={quote}/>
    {id==='panel' && <JobProof id="panel"/>}
    <section className="sc-shell sc-section">
      <p className="sc-eyebrow">{isBid?'Contractor services':'Residential electrical'}</p>
      <h2 className="sc-heading">{d.question}</h2>
      <p className={'sc-intro '+s.answer}>{d.answer}</p>
      <Choices items={d.steps}/>
    </section>
    <section className={s.band}>
      <div className={'sc-shell sc-section '+s.pair}>
        <div>
          <p className="sc-eyebrow">Example scope</p>
          <h2 className="sc-heading">{d.example}</h2>
        </div>
        <div>
          <p>{d.detail}</p>
          <Link prefetch={false} className="sc-link mt-5" href={d.tool[0]}>{d.tool[1]} <ArrowRight size={17}/></Link>
        </div>
      </div>
    </section>
    <section className={'sc-shell sc-section '+s.pair}>
      <div>
        <p className="sc-eyebrow">Request pricing</p>
        <h2 className="sc-heading">What to send us</h2>
        <p className="sc-intro">{d.request}</p>
        <div className="sc-actions"><Link prefetch={false} className="sc-button" href={quote}>Request an estimate <ArrowRight size={18}/></Link></div>
      </div>
      <nav className={s.list} aria-label="Related services and tools">
        {d.links.map(([href,label])=><Link key={href} href={href} prefetch={false}>{label}<ArrowUpRight size={18}/></Link>)}
      </nav>
    </section>
  </main>;
}
