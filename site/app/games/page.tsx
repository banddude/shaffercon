import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Gamepad2, Play } from 'lucide-react';
import { withBasePath } from '../config';
import Scores from './Scores';
import s from './arcade.module.css';

const games = [
  {id:'sparky-bros',key:'sparkybros',name:'Sparky Bros',genre:'Platformer',desc:'Leap over sparks, collect wire nuts and find a shortcut through the conduit.'},
  {id:'zappy-bird',key:'zappybird',name:'Zappy Bird',genre:'One touch',desc:'Tap to keep a tiny transformer airborne. Slip between the pipes as the sun goes down.'},
  {id:'electrician-doom',key:'doom',name:'Breaker Run',genre:'First person',desc:'Find the keys and outsmart the machines through nine floors of a runaway power plant.'},
  {id:'sparky-hopscotch',key:'hopscotch',name:'Sparky’s Hopscotch',genre:'Precision',desc:'Time each jump to land on the next numbered junction box. How high can you climb?'},
  {id:'classic-hopscotch',key:'classic-hopscotch',name:'Classic Hopscotch',genre:'Balance',desc:'Toss your marker, skip its square and keep your balance through all ten rounds.'},
];

export default function Arcade(){
  return <main className="sc-light">
    <section className={'sc-shell '+s.wrap}>
      <div className={s.cap}>
        <div><p className="sc-eyebrow">Shaffer Construction · Los Angeles</p><h1 className="sc-display">Electrician arcade</h1></div>
        <p><Gamepad2 size={25}/> Six free games · Touch or keyboard</p>
      </div>
      <Link className={s.banner} href="/games/night-shift/" prefetch={false}>
        <img alt="An electrician on a rooftop above Silver Lake in Night Shift LA" width={1248} height={736} src={withBasePath('/games/covers/night-shift.webp')} fetchPriority="high" />
        <div><span>Featured · 3D adventure</span><h2 className="sc-display">Night Shift LA</h2>
          <p>Five roofs went dark. Race across LA, dodge patrol drones and restore the lights before sunrise.</p>
          <strong><Play size={16} fill="currentColor"/> Play Night Shift</strong>
        </div>
      </Link>
      <Scores game="night-shift"/>
      <div className={s.grid}>
        {games.map(({id,key,name,genre,desc})=>(
          <article className={s.card} key={id}>
            <Link href={withBasePath('/games/'+id+'.html')} prefetch={false}>
              <div className={s.art}><img loading="lazy" src={withBasePath('/games/covers/'+id+'.webp')} width={620} height={350} alt=""/>
                <strong aria-hidden="true"><Play size={17} fill="currentColor"/></strong>
              </div>
              <span>{genre}</span><h2>{name} <ArrowUpRight size={20}/></h2>
              <p>{desc}</p>
            </Link>
            <Scores game={key}/>
          </article>
        ))}
        <aside className={s.tools}>
          <p className="sc-eyebrow">Real projects</p>
          <h2 className="sc-heading">Off the clock?</h2>
          <p>Try an EV charging cost comparison or build a printable panel directory for your home.</p>
          <Link className="sc-link" href="/tools/" prefetch={false}>Free electrical tools <ArrowRight size={18}/></Link>
        </aside>
      </div>
      <p className={s.note}>Your scores stay in this browser when storage is available. No sign-in or email required.</p>
    </section>
  </main>;
}
