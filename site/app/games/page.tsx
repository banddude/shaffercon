import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Gamepad2, Play } from 'lucide-react';
import { withBasePath } from '../config';
import Scores,{DayShiftLabel} from './Scores';
import s from './arcade.module.css';

const games = [
  {id:'night-shift',key:'night-shift',href:'/games/night-shift/',cover:'/games/covers/night-shift.webp?v=2',name:'Night Shift LA',genre:'3D rooftop adventure',desc:'Dash past drones, solve power puzzles and face a giant transformer above Downtown LA.'},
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
        <p><Gamepad2 size={25}/> Seven free games · Touch or keyboard</p>
      </div>
      <Link className={s.banner} href="/games/day-shift/" prefetch={false}>
        <img alt="An electrician and a dog beside a work van at Shaffer’s Silver Lake garage" width={1248} height={736} src={withBasePath('/games/covers/day-shift.webp?v=2')} fetchPriority="high" />
        <div><span>Featured · 3D adventure</span><h2 className="sc-display">Day Shift LA</h2>
          <p>Bend conduit in Silver Lake, run an EV depot or solve the City Hall blackout. Land a tre flip in Frogtown and grab tacos for a boost.</p>
          <strong><Play size={16} fill="currentColor"/> <DayShiftLabel/></strong>
        </div>
      </Link>
      <div className={s.grid}>
        {games.map(({id,key,href,cover,name,genre,desc})=>(
          <article className={s.card} key={id}>
            <Link href={withBasePath(href??'/games/'+id+'.html')} prefetch={false}>
              <div className={s.art}><img loading="lazy" src={withBasePath(cover??'/games/covers/'+id+'.webp')} width={620} height={350} alt=""/>
                <strong aria-hidden="true"><Play size={17} fill="currentColor"/></strong>
              </div>
              <span>{genre}</span><h2>{name} <ArrowUpRight size={20}/></h2>
              <p>{desc}</p>
            </Link>
            <Scores game={key}/>
          </article>
        ))}
      </div>
      <aside className={s.tools}>
        <p className="sc-eyebrow">Real projects</p>
        <h2 className="sc-heading">Off the clock?</h2>
        <p>Try an EV charging cost comparison or build a printable panel directory for your home.</p>
        <Link className="sc-link" href="/tools/" prefetch={false}>Free electrical tools <ArrowRight size={18}/></Link>
      </aside>
      <p className={s.note}>Your scores and progress stay in this browser when storage is available. No sign-in or email required.</p>
    </section>
  </main>;
}
