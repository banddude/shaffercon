import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPinned, Zap } from 'lucide-react';
import Updates from './Updates';
import DayShift from './DayShift';
import s from './guide.module.css';

const href = '/games/day-shift/';
const preview = '/games/covers/day-shift.webp?v=2';
const title = 'Day Shift LA | Free 3D Electrician Adventure Game';
const description = 'Play a free 3D electrician game with 11 stops across Los Angeles. Grind curbs, benches and rails, race a van and learn about EV charging.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: href },
  openGraph: { title, description, url: href, images: [preview] },
  twitter: { card: 'summary_large_image', title, description, images: [preview] },
};

const game = {
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: 'Day Shift LA',
  url: 'https://shaffercon.com' + href,
  image: 'https://shaffercon.com' + preview,
  description,
  author: { '@type': 'Organization', name: 'Shaffer Construction, Inc.', url: 'https://shaffercon.com/' },
  applicationCategory: 'GameApplication',
  gamePlatform: 'Web browser',
  operatingSystem: 'Any',
  genre: ['Adventure', 'Puzzle'],
  playMode: 'https://schema.org/SinglePlayer',
  inLanguage: 'en-US',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
};

export default function GamePage() {
  return (
    <main className="sc-light">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(game) }} />
      <DayShift />
      <div data-shift-guide="">
        <section className={'sc-shell sc-section ' + s.guide} aria-labelledby="how-to-play">
          <div>
            <p className="sc-eyebrow">11 stops · Los Angeles</p>
            <h2 className="sc-heading" id="how-to-play">Your first call</h2>
            <p>Pick up three conduit orders from Jo in Silver Lake. Mark the bend, work the lever and check each piece against the jig. Then pick your next stop on the map.</p>
            <p>Drive to Hollywood to bring a movie marquee back to life, or head to Echo Park Lake and steer a swan boat through six rings. After ten jobs, track down the fault behind City Hall’s blackout.</p>
            <p>Take Pancake for a walk after her rescue. Open Pause for postcards and earn a stamp beside each neighbor. For a quick game, pick Side gigs from the title screen. Borrow a board, race the van on three courses or trace a fault in Pip the robot.</p>
            <h3>Four jobs to try right now</h3>
            <p>In <a href="#shop">Bend Bench</a>, figure out why bending right on the height mark leaves a stub too tall. In <a href="#lake">Charge Rush</a>, split a depot’s limited power between EVs before the drivers head out.</p>
            <p>In <a href="#downtown">Blackout Detective</a>, compare the voltage clues and lights in series and parallel circuits. For <a href="#tacos">Taco Break</a>, run a food cart without overloading it, then eat lunch for a 90-second speed boost.</p>
            <h3>Field Lab</h3>
            <p>How much energy does a car use in two hours of charging? Try the meter, solve an Ohm’s law puzzle and find the best time to charge on a 15-minute demand graph. Each round lets you check your math.</p>
            <div className={s.tip}>
              <MapPinned size={22} aria-hidden="true" />
              <p><strong>Want the skateboard?</strong> Find Milo at the river skate spot in Frogtown. Land three tricks to keep the board. To borrow one now, open Side gigs. Choose Free skate to practice or Street skate to chase a high score in 60 seconds.</p>
            </div>
            <Updates/>
          </div>
          <div>
            <h3>How to play</h3>
            <p>Tap a destination or drag the joystick to move. On the map, select a numbered pin or a stop in the list to track it.</p>
            <dl className={s.controls}>
              <div><dt>Move or steer</dt><dd><kbd>WASD</kbd> or arrow keys</dd></div>
              <div><dt>Talk to someone</dt><dd><kbd>E</kbd></dd></div>
              <div><dt>Call, enter or exit the van</dt><dd><kbd>V</kbd></dd></div>
              <div><dt>Jump, ollie or boost in a rally</dt><dd><kbd>Space</kbd></dd></div>
              <div><dt>Side gigs</dt><dd><kbd>G</kbd></dd></div>
              <div><dt>Skate after unlocking the board</dt><dd><kbd>B</kbd></dd></div>
              <div><dt>Open the city map</dt><dd><kbd>M</kbd></dd></div>
              <div><dt>Pause</dt><dd><kbd>P</kbd></dd></div>
            </dl>
            <h3>Your first grind</h3>
            <p><strong>Skate with two thumbs.</strong> Tap or hold the right side of the street to push. Use the stick to steer. Swipe anywhere on the left half for rear-foot tricks or the right half for front-foot tricks. Swipe up to ollie or nollie. In the air, tap high on the left for frontside or high on the right for backside. Tap low to catch.</p>
            <p>Roll alongside a curb, park bench, planter or bridge rail. Pop and land on its top edge to lock in. Press either side to balance and swipe to pop out. You can roll over low curbs. Jump over taller obstacles or steer around them.</p>
            <p>Pick Free skate. At the Frogtown rail, tap Tail for an ollie. Both trucks will land on the rail for a 50-50. Nudge the stick to stay centered, then flick Tail left to kickflip out. Tap Line up for another try. For a frontside or backside approach, choose FS or BS before lining up.</p>
            <p>Tap Nose to nollie. Flick Nose left for a nollie heelflip or right for a nollie kickflip. Tail is the reverse. In the air, tap near the top for a clean catch. Tap Manual before landing to roll away on two wheels. Mix moves to build a 5× combo.</p>
            <p>Tap Regular or press C to ride switch. The rear pad now pops switch and the front pad pops fakie. For a kickflip, flick left on Tail or Fakie and right on Nose or Switch. Reverse the flick for a heelflip.</p>
            <p>Choose FS (frontside) or BS (backside), then tap for a 180, flick sideways to add a flip, or flick down for a pop shove-it. Try BS and tap Fakie for a Half Cab. A 180 changes stance. Track all 60 tricks in your trick book.</p>
            <p>Open Tricks for the full move list. On a keyboard, try Space for an ollie, J for a kickflip or U for a tre flip. Use Shift + J for nollie heel or Shift + L for nollie kickflip. Use 1–4 to pick a rail move, R to line up and T to switch practice spots.</p>
            <p className={s.note}>Play free without an account. Progress autosaves in this browser. To switch devices, open Game saves, choose Save online and keep your private code. Use Update online before switching again. The map places landmarks by their LA coordinates. Streets are simplified and the businesses and jobs are fictional. The puzzles teach concepts and do not provide instructions for electrical work.</p>
          </div>
        </section>
        <nav className={'sc-shell ' + s.more} aria-label="More from Shaffer">
          <Link href="/games/night-shift/" className="sc-link" prefetch={false}><Zap size={17} aria-hidden="true" /> Play Night Shift LA</Link>
          <Link href="/games/" className="sc-link" prefetch={false}>All seven games <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link href="/tools/ev-charger-capacity/" className="sc-link" prefetch={false}>See how EV chargers share power <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </nav>
      </div>
    </main>
  );
}
