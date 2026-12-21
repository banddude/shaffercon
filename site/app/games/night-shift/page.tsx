import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, BatteryMedium, ChevronDown, Star, Zap } from 'lucide-react';
import NightShift from './NightShift';
import PrintActivity from './PrintActivity';
import s from './guide.module.css';

const preview = '/games/covers/night-shift.webp?v=2';
const href = '/games/night-shift/';
const url = 'https://shaffercon.com' + href;
const title = 'Night Shift LA | Free 3D Electrician Game';
const description = 'Play a free 3D electrician game across five LA rooftops. Solve power puzzles, dodge drones and try a printable classroom challenge about kW and kWh.';
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: href },
  openGraph: { title, description, url: href, images: [preview] },
  twitter: { card: 'summary_large_image', title, description, images: [preview] },
};

const game = {
  '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Night Shift LA', description, url,
  image: 'https://shaffercon.com' + preview,
  gamePlatform: 'Web browser', applicationCategory: 'GameApplication', genre: 'Arcade', isAccessibleForFree: true,
  author: { '@type': 'Organization', name: 'Shaffer Construction, Inc.', url: 'https://shaffercon.com/' },
  operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  hasPart: {
    '@type': 'LearningResource', name: 'Can you light both signs?', url: url + '#activity',
    learningResourceType: 'Worksheet', educationalUse: 'Practice', timeRequired: 'PT5M',
    teaches: 'Compare peak power in kilowatts with energy in kilowatt-hours.',
    isAccessibleForFree: true, inLanguage: 'en-US',
  },
};

export default function GamePage() {
  return (
    <main className={'sc-light ' + s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(game) }} />
      <NightShift />
      <div data-shift-guide="">
        <section className={'sc-shell sc-section ' + s.guide} aria-labelledby="how-to-play">
          <div>
            <p className="sc-eyebrow">5 rooftops · 19 repairs</p>
            <h2 id="how-to-play" className="sc-heading">How to play</h2>
            <p>Start in Silver Lake and light your way to Downtown LA. Try the daily challenge or practice routing, power balancing or energy storage.</p>
            <Link href="#activity" className="sc-link" prefetch={false}>Jump to the classroom challenge <ArrowDown size={17} aria-hidden="true" /></Link>
          </div>
          <div>
            <ol>
              <li><strong>Pick up a fuse.</strong> Tap the roof or map, drag the stick, or use WASD or the arrow keys. Follow the arrow to a blue fuse and carry it to an amber cabinet.</li>
              <li><strong>Time the lock.</strong> Tap Lock or press Space as the line crosses the blue zone. A perfect hit near the center triggers overdrive.</li>
              <li><strong>Get past the drones.</strong> Tap Dash or press Space. Stop steering for a guided dash. Repairs and bonus pickups charge Surge. When it’s ready, tap Surge or press Shift to stun drones.</li>
              <li><strong>Restore the roof.</strong> Solve the puzzle at the last cabinet. The clock pauses while you think. On the final roof, dash out of the transformer’s target zones.</li>
            </ol>
            <p className={s.tip}><Star size={20} aria-hidden="true" /> <span>Earn one star for clearing a roof, one for meeting the target time and one for avoiding hits, missed locks and puzzle hints. Pause with P or the pause button.</span></p>
            <p className={s.note}>Repairs are fictional. Choose Continue to return to your last roof. Repairs, points and unfinished puzzles save in this browser when storage is available.</p>
          </div>
        </section>

        <section className={s.activity} id="activity" aria-labelledby="activity-title">
          <div className={'sc-shell sc-section ' + s.sheet}>
            <div>
              <p className="sc-eyebrow">Night Shift LA · 5-minute classroom activity</p>
              <h2 className="sc-heading" id="activity-title">Can you light both signs?</h2>
              <p className={s.intro}>It’s 7 PM in Hollywood. You have until 10 PM to run two signs on one full battery. The theater needs one hour of light and the diner needs two hours in a row.</p>
              <div className={s.limits}>
                <div><Zap size={24} aria-hidden="true" /><span><strong>5 kW</strong>Maximum power at any moment</span></div>
                <div><BatteryMedium size={24} aria-hidden="true" /><span><strong>10 kWh</strong>Total energy available tonight</span></div>
              </div>
              <p>Power is the rate of energy use. Multiply kilowatts (kW) by hours to find kilowatt-hours (kWh). For this puzzle, ignore losses and assume the battery cannot recharge.</p>
              <div className={s.paperAction}>
                <PrintActivity />
                <span>In pairs, have one person plan the hours and the other check both limits. Then swap.</span>
              </div>
            </div>
            <div>
              <table className={s.chart}>
                <caption>First try · Both start at 7 PM</caption>
                <thead><tr><th scope="col">Sign</th><th scope="col">7–8 PM</th><th scope="col">8–9 PM</th><th scope="col">9–10 PM</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Theater</th><td><b>4 kW</b></td><td>Off</td><td>Off</td></tr>
                  <tr><th scope="row">Diner</th><td><b>3 kW</b></td><td><b>3 kW</b></td><td>Off</td></tr>
                </tbody>
              </table>
              <ol className={s.questions}>
                <li>How many kWh do the signs need for the whole evening?</li>
                <li>What is the highest power demand in the first try? Can the battery supply it?</li>
                <li>Change one start time so both signs get their full hours. What happens to the peak and the total energy?</li>
              </ol>
              <p className={s.discuss}><strong>Talk it over.</strong> Would a bigger battery with 12 kWh of energy and the same 5 kW power limit make the first try work?</p>
              <details className={s.answer} id="answer">
                <summary>Check your answer <ChevronDown size={19} aria-hidden="true" /></summary>
                <p><strong>Energy needed is 10 kWh.</strong> The theater uses 4 kW × 1 hour = 4 kWh. The diner uses 3 kW × 2 hours = 6 kWh.</p>
                <p><strong>The first try peaks at 7 kW.</strong> Both signs together draw 4 + 3 = 7 kW, above the 5 kW limit. Even 12 kWh of stored energy cannot change that limit.</p>
                <p><strong>Start the diner at 8 PM.</strong> Run the theater from 7 to 8 and the diner from 8 to 10. The hourly loads are 4, 3 and 3 kW. The peak drops to 4 kW and the energy stays at 10 kWh.</p>
              </details>
            </div>
            <p className={s.paperOnly}>Night Shift LA · Shaffer Construction, Inc. · Check your answers at shaffercon.com/games/night-shift/#activity</p>
          </div>
        </section>

        <nav className={'sc-shell ' + s.more} aria-label="More from Shaffer">
          <Link href="/tools/interval-data-analyzer/" prefetch={false}>Try shifting a building’s peak <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link href="/tools/ev-charger-capacity/" prefetch={false}>Share power between EV chargers <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link href="/tools/" prefetch={false}>All electrical tools <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link href="/games/" prefetch={false}>More games <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </nav>
      </div>
    </main>
  );
}
