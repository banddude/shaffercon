import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPinned, Zap } from 'lucide-react';
import DayShift from './DayShift';
import s from './guide.module.css';

const href = '/games/day-shift/';
const preview = '/games/covers/day-shift.webp?v=2';
const title = 'Day Shift LA | Free 3D Electrician Adventure Game';
const description = 'Play a free 3D electrician game with 11 stops across Los Angeles. Skate in Frogtown, race the van and learn how EV charging affects peak demand.';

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
            <p>Half the Shaffer garage is dark. Talk to Jo in Silver Lake and turn the tiles until power flows from the bolt to the city. Then pick your next stop on the map.</p>
            <p>Drive to Hollywood to bring a movie marquee back to life, or head to Echo Park Lake and steer a swan boat through six rings. After ten jobs, balance the grids at City Hall to light up the skyline.</p>
            <p>Take Pancake for a walk after her rescue. Open Pause for postcards and earn a stamp beside each neighbor. For a quick game, pick Side gigs from the title screen. Borrow a board, race the van on three courses or trace a fault in Pip the robot.</p>
            <h3>Field Lab</h3>
            <p>How much energy does a car use in two hours of charging? Try the meter, solve an Ohm’s law puzzle and find the best time to charge on a 15-minute demand graph. Each round lets you check your math.</p>
            <div className={s.tip}>
              <MapPinned size={22} aria-hidden="true" />
              <p><strong>Want the skateboard?</strong> Find Milo at the river skate spot in Frogtown. Land three tricks to keep the board. You can also try a 60-second Street skate run right away in Side gigs.</p>
            </div>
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
            <h3>Land a combo</h3>
            <p>While rolling, flick Trick left for a kickflip, right for a heelflip or down and left for a tre flip. Tap again at the top of your jump for a clean catch. Mix tricks before the bar runs out to earn up to 5× points.</p>
            <p>On a keyboard, try J, L, K, I, U and O. Open Tricks during Street skate to see all seven moves.</p>
            <p className={s.note}>Play free without an account. Progress stays in this browser when storage is available. The map places landmarks by their LA coordinates. Streets are simplified and the businesses and jobs are fictional. The puzzles teach concepts and do not provide instructions for electrical work.</p>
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
