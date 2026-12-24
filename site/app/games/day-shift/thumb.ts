// One thumb on one board. The touch screen, the right stick of a controller and the space bar all
// end up here, so a flick is a flick no matter what you play on.
import type {Adventure} from './adventure';
import {flick,trickIndex} from './skate';

/** How far a thumb travels before it means something, and how slow a drag stops being a flick. */
const far=30,slow=.26,settle=135;
export class Thumb{
 on=false;nose=false;
 /** Where the thumb came down, or where it last stopped. */
 private ax=0;private ay=0;x=0;y=0;private t=0;private pt=0;private from=0;
 /** `used` means this touch already did something, so letting go does nothing more. */
 private used=false;private spent=false;private dir=0;private dirAt=0;private holding=false;private riding=false;private my=0;private loaded=false;
 /** `stick` is a controller, where down and hold means crouch. */
 constructor(private game:Adventure,private stick=false){}
 /** 0 for a tap, up to 1 for a pop you waited for. */
 load(now:number){return !this.on||this.spent&&!this.loaded||this.riding?0:Math.min(1,Math.max(0,(now-this.t-90)/300));}
 press(x:number,y:number,now:number,nose=false){
  this.on=true;this.nose=nose;this.ax=this.x=x;this.ay=this.y=y;this.t=this.pt=this.from=now;this.dir=0;this.used=this.spent=this.holding=this.riding=this.loaded=false;
  this.game.route=[];this.crouch(now);
 }
 private crouch(now:number){const st=this.game.skate;if(this.stick&&!this.loaded||st.charging||!st.grounded||st.balancing||st.bailed)return;st.charging=true;this.t=now;}
 private pop(dir:number,power:number){const st=this.game.skate;st.charging=false;this.game.jumpNow(trickIndex(dir===4&&!st.airborne?0:dir,this.nose,st.switched),power);}
 /** A stick always comes back to the middle, so everything is measured from there. */
 private centered=0;
 push(x:number,y:number,now:number){
  const st=this.game.skate,d=Math.hypot(x,y);
  if(!this.on){if(d>8)this.press(0,0,now);else return;}
  if(d<9){this.from=now;if(!this.holding&&!this.dir&&!this.loaded)this.spent=false;}
  if(d<5){
   // Crouched, the way up goes through the middle. Give it a moment before standing up.
   if(!this.centered)this.centered=now;if(!this.loaded||now-this.centered>150){this.centered=0;this.lift(now);}return;
  }
  this.centered=0;this.x=x;this.y=y;this.pt=now;
  if(this.riding){if(st.manual)st.press=Math.max(-1,Math.min(1,(y-this.my)/34))*st.manual;return;}
  if(this.holding||d<far||this.spent&&!this.loaded)return;
  const dir=flick(x,y),down=dir===3||dir===5||dir===6;
  if(this.loaded){if(down)return;const power=Math.min(1,(now-this.t)/300);this.loaded=false;this.spent=this.used=true;this.pop(dir,power);return;}
  if(st.airborne||down){this.dir=dir;this.dirAt=now;this.spent=this.used=true;return;}
  if(dir===4&&d/Math.max(1,now-this.from)<slow&&!st.balancing&&this.game.speed>1.4){st.toggleManual(-1);this.riding=this.used=true;this.my=y;st.press=0;return;}
  this.spent=this.used=true;this.pop(dir,0);
 }
 move(x:number,y:number,now:number){
  if(this.stick){this.push(x,y,now);return;}
  if(!this.on)return;const st=this.game.skate,pause=now-this.pt,pace=Math.hypot(x-this.x,y-this.y)/Math.max(1,pause);
  // A resting thumb sends nothing at all, so a flick starts when the news starts.
  if(Math.hypot(this.x-this.ax,this.y-this.ay)<9)this.from=pause>70?now-14:this.pt;
  this.x=x;this.y=y;this.pt=now;
  // Riding a manual, the thumb is your weight.
  if(this.riding){if(st.manual)st.press=Math.max(-1,Math.min(1,(y-this.my)/42))*st.manual;return;}
  if(this.holding){st.reach=Math.min(1,Math.max(0,(Math.hypot(x-this.ax,y-this.ay)-far-8)/42));return;}
  // A thumb that slows down can flick again from wherever it is.
  if(pace<.12&&this.spent&&!this.dir){this.ax=x;this.ay=y;this.from=now;this.spent=false;this.t=now;this.crouch(now);return;}
  const dx=x-this.ax,dy=y-this.ay,d=Math.hypot(dx,dy);
  if(d<far||this.spent)return;
  const dir=flick(dx,dy);
  if(st.airborne){
   // In the air a flick is a flip and a hold is a grab. Wait a moment to see which one this is, unless it is already slow.
   this.dir=dir;this.dirAt=d/Math.max(1,now-this.from)<slow?now-settle-1:now;this.spent=this.used=true;return;
  }
  if(d/Math.max(1,now-this.from)<slow&&!st.balancing){
   // A slow drag is weight, not a flick: back for a manual, forward for the nose.
   if(Math.abs(dy)>Math.abs(dx)*1.15&&this.game.speed>1.4){st.charging=false;st.queued=0;st.toggleManual(dy>0?1:-1);this.riding=this.used=true;this.my=y;st.press=0;}
   else{this.ax=x;this.ay=y;this.from=now;}
   return;
  }
  const power=this.load(now);this.spent=this.used=true;this.pop(dir,power);
 }
 lift(now:number){
  if(!this.on)return;const st=this.game.skate,power=this.load(now),d=Math.hypot(this.x-this.ax,this.y-this.ay);this.on=false;
  if(this.riding){if(st.manual)st.toggleManual(st.manual);st.queued=0;st.press=0;}
  else if(this.dir)this.pop(this.dir,0);
  else if(this.holding)st.release();
  else if(!this.used&&!this.stick)this.pop(d>=14?flick(this.x-this.ax,this.y-this.ay):0,power);
  st.charging=false;this.dir=0;this.riding=this.holding=this.loaded=false;
 }
 cancel(){if(!this.on)return;const st=this.game.skate;this.on=false;if(this.riding&&st.manual)st.toggleManual(st.manual);st.queued=0;st.press=0;st.charging=false;st.release();this.dir=0;this.riding=this.holding=this.loaded=false;}
 /** Holding still is a move too, so somebody has to watch the clock. */
 tick(now:number){
  if(!this.on)return;const st=this.game.skate,g=this.game;
  if(this.riding){if(!st.manual&&!st.queued){this.riding=false;this.spent=true;st.press=0;}return;}
  if(this.holding&&!st.airborne){this.holding=false;this.spent=true;this.ax=this.x;this.ay=this.y;}
  if(this.dir&&now-this.dirAt>settle){
   const dir=this.dir;this.dir=0;
   if(!st.airborne){if(this.stick){this.loaded=true;this.t=now;this.crouch(now);}else this.spent=true;return;}
   // About to land on an edge, a hold calls the grind. Anywhere else it is a hand on the board.
   if(!st.near(g.player,g.data.angle,g.jump,g.speed)||!st.call(dir,g.player,g.data.angle,g.jump,g.speed)){st.grab(dir);this.holding=true;}
   g.feedback('light');return;
  }
  if(!this.spent||this.loaded)this.crouch(now);
 }
}
