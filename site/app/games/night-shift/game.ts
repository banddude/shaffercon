// World coordinates in rooftop units. The simulation has no renderer or DOM
// dependency, so keyboard, touch, WebGL and the light 2D mode use one game.
export type Point = { x: number; z: number };
type Pair = [number, number];
type Route = [number,number,number,number,number]; // midpoint, sweep, cycles / minute
type Job = {place:string; fuses:Pair[]; boxes:Pair[]; drones:Route[]; vents:Pair[]; par:number};
export const jobs:Job[] = [
  { place:'Silver Lake', par:48,
    fuses:[[-2.6,2.4],[5,1.7],[-6,-3.5]], boxes:[[-6.5,2.5],[6,-4],[0,-4.7]],
    vents:[[1.4,-1.2]], drones:[[0,.1,6,0,8]] },
  { place:'Echo Park', par:51,
    fuses:[[0,1.5],[-7.3,4.6],[6.3,-4.5]], boxes:[[7.2,3.5],[-7.1,-4.6],[0,-4.9]],
    vents:[[-4,-1.2],[3,-2]], drones:[[-3,0,0,4.3,9],[4.8,0,0,-4.6,10]] },
  { place:'Arts District', par:66,
    fuses:[[-3.2,2.5],[4,3.2],[0,-4],[-7.9,-.8]], boxes:[[8.1,-4.6],[-7,4.8],[-6.4,-4.8],[7,1.2]],
    vents:[[-2,0],[3,-1.5],[.5,1.3]], drones:[[-2,-2.1,5.6,2,9],[2.6,.6,-5.2,2.4,9]] },
  { place:'Hollywood', par:72,
    fuses:[[1.4,2.4],[-7.9,-2.6],[-5,4.3],[4.2,-5]], boxes:[[-1.2,-4.6],[7.5,4],[7,-3.2],[-7,1]],
    vents:[[2,0],[-3.2,1.5],[-4,-2.8]], drones:[[.2,1.5,6.4,0,11],[-5.1,0,0,4,10],[5.2,-.6,0,-4,10]] },
  { place:'Downtown LA', par:90,
    fuses:[[-3,3.5],[7.6,-.7],[-8,1.3],[0,-3.7],[5.4,4.7]],
    boxes:[[2,1.3],[8,-4.5],[-5.9,4.6],[-6.6,-4.6],[2.6,-5.4]],
    vents:[[-2,-.3],[4.9,-1.8],[-4,-2.6]], drones:[[0,0,7,0,8],[0,-2.5,-4.5,2.5,11],[4.1,.5,0,4,12],[-5,.1,0,4,11]] },
];
// Bonus cells are off the shortest route. They charge a surge without
// forcing anyone to collect them in order to solve the rooftop.
const bonuses: Pair[][]=[
  [[-5,4.6],[3.3,-1.3],[-8,-1.8]],
  [[5.5,1.1],[-3.6,3],[-2.3,-5.6]],
  [[-7.4,1.5],[2.1,3.8],[-3,-4.7]],
  [[0,2.4],[-4,3],[5.6,-4.8]],
  [[-4.2,.3],[6.6,4.5],[-2,-5.6]],
];
export type Phase = 'lab'|'intro'|'run'|'paused'|'clear'|'lost'|'won';
export type Sound = 'perfect'|'surge'|'warning'|'blast'|'chip'|'boost'|'start'|'fuse'|'dash'|'miss'|'light'|'hit'|'stun'|'clear'|'lost'|'won';
export const clamp = (x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
const point=([x,z]:Pair)=>({x,z});
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const spawn=()=>({x:0,z:4.65});
export const saveKey='shaffer-night-shift-v1';
export type RecordData={best:number;level:number;finished:boolean};
export function getRecord():RecordData {
  try {
    const data=JSON.parse(localStorage.getItem(saveKey)||'{}');
    return {best:Number.isSafeInteger(data.best)?clamp(data.best,0,9999999):0,
      level:Number.isInteger(data.level)?clamp(data.level,0,jobs.length-1):0,finished:data.finished===true};
  } catch { return {best:0,level:0,finished:false}; }
}

// Only dynamic simulation state belongs in a save. Route inputs and button
// states are intentionally transient. Masks index the immutable level tables.
export type RunSave={
  v:1; level:number; phase:'run'|'lab'; score:number; checkpoint:number;
  elapsed:number; done:number; carrying:boolean; hearts:number;
  player:Point; angle:number; facing:Point; combo:number; misses:number; perfects:number;
  invuln:number; cooldown:number; dash:number; energy:number; overdrive:number;
  surgePulse:number; bossHit:number; active:number; needle:number; lockDelay:number;
  motion:number; since:number; strikeTimer:number;
  strike:(Point & {remaining:number;radius:number})|null;
  boxes:number; fuses:number; chips:number; drones:[number,number,number][];
};
const within=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const whole=(x:number,min:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&within(x,min,max);
const onRoof=(p:Point)=>p!=null&&within(p.x,-9.48,9.48)&&within(p.z,-6.46,6.46);
const mask=(flags:boolean[])=>flags.reduce((m,flag,i)=>flag?m|(1<<i):m,0);
const marked=(bits:number,i:number)=>Boolean(bits&(1<<i));

export class Shift {
  level=0;
  phase:Phase='intro';
  player=spawn();
  angle=0;
  axis={x:0,z:0};
  velocity={x:0,z:0};
  facing={x:0,z:-1};
  hearts=3;
  elapsed=0;
  score=0;
  checkpoint=0;
  stars=0;
  combo=0;
  invuln=0;
  cooldown=0;
  dash=0;
  carrying=false;
  misses=0;
  active=-1;
  lockDelay=0;
  needle=0;
  perfects=0;
  energy=45;
  overdrive=0;
  surgePulse=0;
  bossHit=0;
  chips=bonuses[0].map(p=>({...point(p),used:false}));
  strike: (Point & {remaining:number;radius:number})|null=null;
  private strikeTimer=3.8;
  get bossX(){return Math.sin(this.motion*.78)*4.15;}
  get bossCharge(){return this.strike ? clamp(1-this.strike.remaining/1.8,0,1) : 0;}
  get perfect(){return Math.abs(this.needle-.5)<=.07;}
  route:Point[]=[];
  get boost(){return this.overdrive>0;}
  get labReady(){return this.done===this.boxes.length;}
  alert='';
  hold=0;
  boxes=jobs[0].boxes.map(p=>({...point(p),lit:false}));
  fuses=jobs[0].fuses.map(p=>({...point(p),used:false}));
  drones=jobs[0].drones.map(([x,z])=>({x,z,stun:0}));
  vents=jobs[0].vents.map(point);
  emit:(s:Sound,pos:Point)=>void=()=>{};
  get job(){return jobs[this.level];}
  get done(){return this.boxes.filter(b=>b.lit).length;}
  get band(){return .21-.016*this.level;}
  get hit(){return Math.abs(this.needle-.5)<=this.band;}
  get target(){
    const points:Point[]=this.carrying?this.boxes.filter(b=>!b.lit):this.fuses.filter(f=>!f.used);
    return points.reduce((best,p)=>dist(this.player,p)<dist(this.player,best)?p:best,points[0]||this.player);
  }
  begin(level:number,previous=0) {
    const emit=this.emit;
    Object.assign(this,new Shift());
    this.emit=emit;
    this.level=clamp(Math.floor(level),0,jobs.length-1);
    this.phase='run';
    this.score=this.checkpoint=previous;
    this.fuses=this.job.fuses.map(p=>({...point(p),used:false}));
    this.boxes=this.job.boxes.map(p=>({...point(p),lit:false}));
    this.vents=this.job.vents.map(point);
    this.chips=bonuses[this.level].map(b=>({...point(b),used:false}));
    this.drones=this.job.drones.map(([x,z])=>({x,z,stun:0}));
    this.invuln=1.6;
    this.emit('start',this.player);
  }
  snapshot():RunSave|null {
    if(this.phase!=='run' && this.phase!=='paused' && this.phase!=='lab')return null;
    return {
      v:1,level:this.level,phase:this.labReady?'lab':'run',
      score:this.score,checkpoint:this.checkpoint,elapsed:this.elapsed,
      done:this.done,carrying:this.carrying,hearts:this.hearts,
      player:{...this.player},angle:this.angle,facing:{...this.facing},
      combo:this.combo,misses:this.misses,perfects:this.perfects,
      invuln:this.invuln,cooldown:this.cooldown,dash:this.dash,energy:this.energy,
      overdrive:this.overdrive,surgePulse:this.surgePulse,bossHit:this.bossHit,
      active:this.active,needle:this.needle,lockDelay:this.lockDelay,
      motion:this.motion,since:this.since,strikeTimer:this.strikeTimer,
      strike:this.strike && {...this.strike},
      boxes:mask(this.boxes.map(b=>b.lit)),fuses:mask(this.fuses.map(f=>f.used)),
      chips:mask(this.chips.map(c=>c.used)),drones:this.drones.map(d=>[d.x,d.z,d.stun]),
    };
  }
  restore(raw:unknown):boolean {
    // Decode into a separate simulation. Neither a malformed save nor the
    // throwaway begin() may mutate the live run or notify its event handler.
    if(!raw || typeof raw!=='object' || Array.isArray(raw))return false;
    const s=raw as RunSave;
    if(s.v!==1 || !whole(s.level,0,jobs.length-1) || (s.phase!=='run' && s.phase!=='lab'))return false;
    const next=new Shift();
    next.begin(s.level);
    const count=next.boxes.length;
    if(!whole(s.score,0,Number.MAX_SAFE_INTEGER-10000) || !whole(s.checkpoint,0,s.score) ||
       !whole(s.done,0,count) || !whole(s.hearts,1,3) || typeof s.carrying!=='boolean' ||
       !whole(s.misses,0) || !whole(s.perfects,0,s.done) || !whole(s.combo,0,s.done) ||
       !within(s.elapsed,0,1e9) || !within(s.since,0,s.elapsed) || !within(s.motion,0,s.elapsed) ||
       !onRoof(s.player) || !within(s.angle,-Math.PI,Math.PI) ||
       !s.facing || !within(s.facing.x,-1,1) || !within(s.facing.z,-1,1) ||
       Math.hypot(s.facing.x,s.facing.z)>1.000001 ||
       !within(s.invuln,0,2.25) || !within(s.cooldown,0,1.12) || !within(s.dash,0,.21) ||
       !whole(s.energy,0,100) || !within(s.overdrive,0,4) || !within(s.surgePulse,0,.72) ||
       !within(s.bossHit,0,1) || !whole(s.active,-1,count-1) || !within(s.needle,0,1) ||
       !within(s.lockDelay,0,.22) || !within(s.strikeTimer,-1/90,4) ||
       !whole(s.boxes,0,(1<<count)-1) || !whole(s.fuses,0,(1<<next.fuses.length)-1) ||
       !whole(s.chips,0,(1<<next.chips.length)-1) || !Array.isArray(s.drones) ||
       s.drones.length!==next.drones.length)return false;
    next.boxes.forEach((b,i)=>b.lit=marked(s.boxes,i));
    next.fuses.forEach((f,i)=>f.used=marked(s.fuses,i));
    next.chips.forEach((c,i)=>c.used=marked(s.chips,i));
    if(next.done!==s.done || next.labReady!==(s.phase==='lab') ||
       next.fuses.filter(f=>f.used).length!==s.done+Number(s.carrying) ||
       (s.active>=0 && (!s.carrying || next.boxes[s.active].lit ||
        dist(s.player,next.boxes[s.active])>=1.84 || s.dash!==0)))return false;
    for(let i=0;i<next.drones.length;i++){
      const d=s.drones[i];
      if(!Array.isArray(d) || d.length!==3 || !within(d[2],0,4))return false;
      const [x,z,dx,dz]=next.job.drones[i];
      if(!within(d[0],x-Math.abs(dx),x+Math.abs(dx)) ||
         !within(d[1],z-Math.abs(dz),z+Math.abs(dz)))return false;
      next.drones[i]={x:d[0],z:d[1],stun:d[2]};
    }
    if(s.strike!==null){
      const a=s.strike;
      if(s.level!==4 || !onRoof(a) || !within(a.remaining,0,1.8) || !within(a.radius,1.9,2.46))return false;
      next.strike={x:a.x,z:a.z,remaining:a.remaining,radius:a.radius};
    }
    next.phase=s.phase;
    next.player={x:s.player.x,z:s.player.z};
    next.facing={x:s.facing.x,z:s.facing.z};
    next.carrying=s.carrying;
    for(const key of ['score','checkpoint','elapsed','hearts','angle','combo','misses',
      'perfects','invuln','cooldown','dash','energy','overdrive','surgePulse','bossHit',
      'active','needle','lockDelay'] as const)next[key]=s[key];
    next.motion=s.motion;
    next.since=s.since;
    next.strikeTimer=s.strikeTimer;
    next.resumeGrace=2;
    next.emit=this.emit;
    Object.assign(this,next);
    return true;
  }
  toast(words:string,seconds=1.35){this.alert=words;this.hold=seconds;}
  release(){this.route=[];this.axis={x:0,z:0};this.velocity={x:0,z:0};}
  pause(){
    if(this.phase==='run'){this.phase='paused';this.release();}
  }
  completeLab(mistakes:number){
    if(this.phase!=='lab'||!this.labReady)return;
    this.stars=1+Number(this.elapsed<=this.job.par)+Number(this.hearts===3 && !this.misses && mistakes===0);
    this.score+=100*this.stars+Math.max(0,Math.ceil((this.job.par-this.elapsed)*5));
    this.phase=this.level===jobs.length-1?'won':'clear';
    this.emit(this.phase,this.player);
  }
  surge(){
    if(this.phase!=='run'||this.active>=0||this.energy<100)return;
    this.energy=0;
    this.surgePulse=.72;
    this.invuln=Math.max(this.invuln,2);
    this.cooldown=0;
    this.drones.forEach(d=>d.stun=4);
    this.strike=null;
    this.strikeTimer=4;
    this.toast('Surge! Drones disabled',1.2);
    this.emit('surge',this.player);
  }
  private charge(n:number){this.energy=Math.min(100,this.energy+n);}
  private damage(message:string){
    if(this.resumeGrace>0||this.invuln>0||this.phase!=='run'||this.dash||this.boost)return;
    this.hearts--;this.combo=0;this.invuln=2.25;this.toast(message);
    this.emit('hit',this.player);
    if(!this.hearts){this.phase='lost';this.release();this.emit('lost',this.player);}
  }
  action(){
    if(this.phase!=='run')return;
    if(this.active>=0){
      if(this.lockDelay>0)return;
      if(!this.hit){
        this.misses++;this.combo=0;this.lockDelay=.22;
        this.toast('Aim for the center',.75);
        this.emit('miss',this.player);
        return;
      }
      const b=this.boxes[this.active];
      b.lit=true;
      this.carrying=false;
      this.active=-1;
      this.combo++;
      this.invuln=1.6;
      this.cooldown=0;
      const amount=200+50*this.combo+(this.perfect?200:0);
      this.score+=amount;
      this.charge(this.perfect?55:30);
      this.bossHit=1;
      if(this.perfect){
        this.overdrive=4;
        this.perfects++;
      }
      this.toast((this.perfect?'Perfect!  ':this.combo>1?'Chain ×'+this.combo+'  ':'Power on!  ')+'+'+amount);
      this.emit(this.perfect?'perfect':'light',b);
      if(this.labReady){
        this.phase='lab';
        this.release();
      }
    }else if(this.cooldown<=0){
      if(Math.hypot(this.axis.x,this.axis.z)<.1){
        const t=this.route[0]||this.target, d=dist(t,this.player)||1;
        this.facing={x:(t.x-this.player.x)/d,z:(t.z-this.player.z)/d};
      }else this.faceAxis();
      this.dash=.21;this.cooldown=this.boost?.48:1.12;this.invuln=Math.max(.38,this.invuln);
      this.emit('dash',this.player);
    }
  }
  faceAxis(){
    const length=Math.hypot(this.axis.x,this.axis.z);
    if(length>.06)this.facing={x:this.axis.x/length,z:this.axis.z/length};
  }
  tick(delta:number){
    let t=clamp(delta,0,.15);
    while(this.phase==='run' && t>0){
      const d=Math.min(t,1/90);
      t-=d;
      this.step(d);
    }
  }
  private step(dt:number){
    this.elapsed+=dt;
    this.bossHit=Math.max(0,this.bossHit-dt*1.5);
    this.surgePulse=Math.max(0,this.surgePulse-dt);
    this.hold=Math.max(0,this.hold-dt);
    this.invuln=Math.max(0,this.invuln-dt);
    this.cooldown=Math.max(0,this.cooldown-dt);
    this.lockDelay=Math.max(0,this.lockDelay-dt);
    if(this.active>=0){
      this.needle=.5+.5*Math.sin((this.elapsed-this.since)*Math.PI*(1.35+this.level*.17)-Math.PI/2);
      return;
    }
    const p=this.player;
    this.resumeGrace=Math.max(0,this.resumeGrace-dt);
    this.motion+=dt;
    this.overdrive=Math.max(0,this.overdrive-dt);
    if(this.route.length){
      while(this.route.length && dist(p,this.route[0])<.17)this.route.shift();
      const next=this.route[0];
      if(next){
        const d=Math.max(.32,dist(p,next));
        this.axis={x:(next.x-p.x)/d,z:(next.z-p.z)/d};
      }else this.axis={x:0,z:0};
    }
    this.dash=Math.max(0,this.dash-dt);
    if(!this.dash)this.faceAxis();
    const speed=Math.min(1,Math.hypot(this.axis.x,this.axis.z))*(this.boost?6.7:5.35);
    const move=this.dash?14.3:speed;
    const f=this.dash?1:1-Math.exp(-dt*24);
    const v=this.velocity;
    v.x+=(move*this.facing.x-v.x)*f;v.z+=(move*this.facing.z-v.z)*f;
    if(move>.05)this.angle=Math.atan2(this.facing.x,this.facing.z);
    p.x=clamp(p.x+v.x*dt,-9.48,9.48);p.z=clamp(p.z+v.z*dt,-6.46,6.46);
    for(const obstacle of [...this.vents,...this.boxes]){
      const dx=p.x-obstacle.x,dz=p.z-obstacle.z;
      const width='lit' in obstacle?1.02:1.37,depth='lit' in obstacle ? .83:1.04;
      if(Math.abs(dx)<width && Math.abs(dz)<depth){
        if(width-Math.abs(dx)<depth-Math.abs(dz))p.x=obstacle.x+Math.sign(dx||1)*width;
        else p.z=obstacle.z+Math.sign(dz||1)*depth;
      }
    }
    for(const chip of this.chips)if(!chip.used && dist(chip,p)<(this.boost?1.45:.92)){
      chip.used=true;this.charge(45);this.score+=100;
      this.toast(this.energy===100?'Surge ready!  +100':'Charge cell  +100',.85);
      this.emit('chip',chip);
    }
    if(!this.carrying){
      const pickup=this.fuses.find(f=>!f.used&&dist(p,f)<(this.boost?1.75:1.05));
      if(pickup){
        this.carrying=pickup.used=true;this.score+=50;this.charge(10);
        this.toast('Fuse collected  +50',.85);this.emit('fuse',pickup);
      }
    }
    if(this.carrying){
      const i=this.boxes.findIndex(b=>!b.lit && dist(p,b)<1.84);
      if(i>=0){
        this.active=i;this.since=this.elapsed;this.needle=0;
        const b=this.boxes[i];
        this.angle=Math.atan2(b.x-p.x,b.z-p.z);this.dash=0;this.release();
        this.hold=0;return;
      }
    }
    // The boss marks the player's position before each strike. The target
    // stays fixed, never tracks mid-warning, and freezes during a repair.
    if(this.level===4){
      if(this.strike){
        this.strike.remaining-=dt;
        if(this.strike.remaining<=0){
          const spot=this.strike;
          this.emit('blast',spot);
          if(dist(p,spot)<=spot.radius)this.damage('Strike! Escape the red circle');
          this.strike=null;
          this.strikeTimer=3.45-this.done*.36;
        }
      }else if((this.strikeTimer-=dt)<=0){
        this.strike={x:p.x,z:p.z,remaining:1.8-this.done*.11,radius:1.9+this.done*.14};
        this.emit('warning',p);
      }
    }
    this.drones.forEach((d,i)=>{
      if(this.phase!=='run')return;
      const [x,z,dx,dz,pace]=this.job.drones[i];
      const progress=Math.sin(this.motion*pace*Math.PI/30+i*1.8);
      d.x=x+dx*progress;d.z=z+dz*progress;d.stun=Math.max(0,d.stun-dt);
      if(d.stun>0||dist(p,d)>.99)return;
      if(this.dash||this.boost){
        this.charge(30);d.stun=3;this.score+=125;this.toast('Drone stunned  +125');this.emit('stun',d);
      }else this.damage('Drone hit! Dash through it');
    });
  }
  private resumeGrace=0;
  private since=0;
  private motion=0;
}
