import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPinned, Zap } from 'lucide-react';
import Updates from './Updates';
import Start from './Start';
import { deeds } from './deeds';
import s from './guide.module.css';

const href = '/games/day-shift/';
const preview = '/games/covers/day-shift.webp?v=4';
const title = 'Day Shift LA | Free 3D Electrician Adventure Game';
const description = 'Start as an apprentice and earn your electrical license in a free 3D game. Wire homes by hand, pass inspections and skate across Los Angeles.';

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
  genre: ['Adventure', 'Simulation', 'Educational'],
  playMode: 'https://schema.org/SinglePlayer',
  inLanguage: 'en-US',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
};

export default function GamePage() {
  return (
    <main className="sc-light">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(game) }} />
      {/* The game is its own bundle. scripts/tune-day-shift.cjs writes the title screen in here after the build. */}
      <div id="day-shift" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <Start />
      <div data-shift-guide="">
        <section className={'sc-shell sc-section ' + s.guide} aria-labelledby="how-to-play">
          <div>
            <p className="sc-eyebrow">Apprentice to contractor · Los Angeles</p>
            <h2 className="sc-heading" id="how-to-play">Your first day</h2>
            <p>You’re the new apprentice at Shaffer’s Silver Lake garage. Jo runs the shop. She has three rules, and two of them are about testing before you touch.</p>
            <p>Every call works like a real one. Meet the customer, look around and find what’s wrong. Then carry in your materials and do the work with your own hands: lock out the breaker, drill the studs, pull cable, strip wire, land each terminal and turn it on. Cross two wires and the breaker trips. Leave a screw loose and Inspector Pell will notice.</p>
            <p>Some jobs fight back. Fish a cable down a dark wall and see what else is in there. Cross an attic on the joists without putting a boot through the ceiling. Then stuff all those wires back into a box that was bigger at the store. Do every step perfectly and the bonus grows.</p>
            <h3>Climb the ladder</h3>
            <p>Hours on the job count toward your license. Pass the state exam to make journey electrician, then become foreman, write your own estimates and pull your own permits. Pass the C-10 exams and the shop is yours, along with the payroll and the rent.</p>
            <p>Along the way you’ll wire a dryer, size a car charger, save a building from a $180,000 upgrade it didn’t need and find out who keeps leaving all that pink tape.</p>
            <h3>Off the clock</h3>
            <p>Press Free roam on the first screen and the whole city is yours, no job required. Walk it, skate it or take the van. The traffic is real, and it has opinions. A day takes about eighteen minutes, so stick around for the sunset, the city lights and, once in a while, actual rain.</p>
            <p>If you want something dumb to do, the LA list has {deeds.length} ideas. Take the van off a ramp. Pop a fire hydrant. Wait for a walk signal, like nobody in Los Angeles ever has. Each one pays. When you find a good spot, open the camera, strike a pose, pick your light and send somebody a postcard.</p>
            <p>One more thing. People think the van is a taxi. If somebody yells, stop next to them and drive them across town. Some of them want it smooth. Some of them want ramps. Nana Dot wants ramps.</p>
            <p>And there’s a magnet on a rope. Look for the magnet signs at Echo Park Lake, the reservoir and the river. Throw it in, hold to pull and see what Los Angeles dropped. Steel sticks. Copper and gold don’t. That’s the lesson.</p>
            <p>Ten front porches have a dead string of lights. One bad bulb turns off all sixteen. Touch a bulb with the tester and it beeps if power got that far. Start in the middle.</p>
            <p>Also, you can pet the dog.</p>
            <p>All that money has to go somewhere. Tap it to visit the van shop: new paint, a new horn, and a disco ball for the roof if that is the kind of contractor you are.</p>
            <p>Somebody under a blue exclamation point needs a hand: a coffee cart with no power, a busker with a dead amp, a shed with very big plans. You can also rescue a dog named Pancake, steer a swan boat in Echo Park or run a taco cart. Side gigs like <a href="#shop">Bend Bench</a>, <a href="#lake">Charge Rush</a>, <a href="#downtown">Blackout Detective</a> and <a href="#tacos">Taco Break</a> pay cash and count toward your license too.</p>
            <div className={s.tip}>
              <MapPinned size={22} aria-hidden="true" />
              <p><strong>Want the skateboard?</strong> Free roam comes with one. In the story, finish your first job. Jo has her nephew’s old one, and he’s a dentist now. To practice on the rails, open <a href="#skate">Free skate</a>.</p>
            </div>
            <Updates/>
          </div>
          <div>
            <h3>How to play</h3>
            <p>Drag anywhere on the left side of the screen to move, or tap a street to walk there. Drag the right side to look around and pinch to zoom. The blue pin marks today’s job. In a room, tap anything to walk over and use it. On the workbench your finger is your hand: drag wires, tap screws, hold to tighten.</p>
            <dl className={s.controls}>
              <div><dt>Move or steer</dt><dd><kbd>WASD</kbd> or arrow keys</dd></div>
              <div><dt>Run</dt><dd>Hold <kbd>Shift</kbd></dd></div>
              <div><dt>Look around</dt><dd>Drag the mouse, scroll to zoom</dd></div>
              <div><dt>Talk, knock or use</dt><dd><kbd>E</kbd></dd></div>
              <div><dt>Call, enter or exit the van</dt><dd><kbd>V</kbd></dd></div>
              <div><dt>Slide the van, or honk</dt><dd>Hold <kbd>Space</kbd>, or <kbd>H</kbd></dd></div>
              <div><dt>Jump, ollie or boost in a rally</dt><dd><kbd>Space</kbd></dd></div>
              <div><dt>Skate after unlocking the board</dt><dd><kbd>B</kbd></dd></div>
              <div><dt>Take a picture</dt><dd><kbd>F</kbd></dd></div>
              <div><dt>Side gigs</dt><dd><kbd>G</kbd></dd></div>
              <div><dt>Open the city map</dt><dd><kbd>M</kbd></dd></div>
              <div><dt>Pause</dt><dd><kbd>P</kbd></dd></div>
            </dl>
            <p>Got a game controller? Plug it in. The left stick moves, the right stick looks and the buttons do the rest.</p>
            <h3>Skating</h3>
            <p>Tap Push, then let it roll. The board carries its own speed, so your thumbs are free. The stick leans you left and right, and pulling it back stops you.</p>
            <p>The skateboard on the screen is for your right thumb. Hold it to crouch and let go to ollie. The longer you crouch, the higher you go. Flick the bottom half to flip it off the tail, or the top half to pop off the nose. Drag it back slowly and hold it there for a manual.</p>
            <p>Still in the air? Flick again for a late flip, or swipe and hold to grab. Keep holding and a melon turns into a judo, and an indy into a nosebone. Hold the stick to the side to spin. Every extra trick in the same jump counts in your line.</p>
            <p>Jump at any curb, bench, planter, ledge or rail and the board finds the edge. Right before you come down on it, swipe and hold to choose how: down for a 5-0, up for a nosegrind, sideways for a slide, corners for smiths, feebles and crooked grinds. Keep the needle in the middle with the stick.</p>
            <p>Blue arrows on the ground point at ramps. Hit one with some speed and pop right at the lip to go twice as high. String tricks together before the bar runs out to build a 10× line. Milo’s list has 26 things to try, and each one pays.</p>
            <p>On a keyboard, W pushes, S stops, and A and D lean. Hold Space and let go to ollie. J is a kickflip, L is a heelflip and U is a tre flip, on the ground or in the air. G grabs. Hold Shift to pop off the nose. Number keys pick a grind, F starts a manual and R lines you up for another try. On a controller, the right stick is the board: hold it down to crouch, then flick.</p>
            <p className={s.note}>Play free without an account. Progress autosaves in this browser. To switch devices, open Game saves, choose Save online and keep your private code. Use Update online before switching again. The map places landmarks by their LA coordinates. Streets are simplified and the people and jobs are fictional. The game teaches ideas, not installation steps. Real electrical work takes a license, a permit and your local code. People walk, run and push a skateboard the way real people do, thanks to recordings. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p>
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
