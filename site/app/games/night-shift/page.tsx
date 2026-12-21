import type { Metadata } from 'next';
import Link from 'next/link';
import NightShift from './NightShift';
import s from './night.module.css';
const preview = '/games/covers/night-shift.webp';

const href = '/games/night-shift/';
const title='Night Shift LA | Free 3D Electrician Game';
const description='Play a free electrician game on your phone or computer. Dodge drones, time repairs and light up five Los Angeles neighborhoods. No login or app needed.';
export const metadata:Metadata={
  title:{absolute:title}, description, alternates:{canonical:href},
  openGraph:{title,description,url:href,images:[preview]},
  twitter:{card:'summary',title,description,images:[preview]},
};
export default function GamePage(){
  return <main className="sc-light">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      '@context':'https://schema.org','@type':'VideoGame',name:'Night Shift LA',description,url:'https://shaffercon.com'+href,
      gamePlatform:'Web browser',applicationCategory:'GameApplication',genre:'Arcade',isAccessibleForFree:true,
      author:{'@type':'Organization',name:'Shaffer Construction, Inc.',url:'https://shaffercon.com/'},
      operatingSystem:'Any',offers:{'@type':'Offer',price:0,priceCurrency:'USD'},
    })}}/>
    <NightShift/>
    <section className={'sc-shell '+s.guide} data-shift-guide="">
      <div>
        <p className="sc-eyebrow">Electrician game</p>
        <h2 className="sc-heading">How to play</h2>
        <p>Start in Silver Lake and finish downtown. A perfect shift earns 15 stars. Your best score and last unlocked roof stay on this device when storage is available.</p>
      </div>
      <div>
        <ol>
          <li><strong>Move.</strong> Drag the stick or use WASD or arrow keys. Follow the white arrow to a blue fuse, then take it to an amber cabinet.</li>
          <li><strong>Restore power.</strong> When the timing meter appears, tap Lock or press Space as the moving line crosses the blue zone. If you miss, try the next pass.</li>
          <li><strong>Dodge or dash.</strong> Tap Dash or press Space to sprint through a drone and stun it. You have three lives per roof. Pause with P or the pause button.</li>
          <li><strong>Chase three stars.</strong> Restore all cabinets, beat the target time, and finish without a hit or a missed lock. This arcade game uses fictional repairs.</li>
        </ol>
        <div className="sc-actions">
          <Link className="sc-link" prefetch={false} href="/games/">All arcade games →</Link>
          <Link className="sc-link" prefetch={false} href="/tools/">Explore free electrical tools →</Link>
        </div>
      </div>
    </section>
  </main>;
}
