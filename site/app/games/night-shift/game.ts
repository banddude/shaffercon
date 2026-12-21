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
export type Phase = 'intro'|'run'|'paused'|'clear'|'lost'|'won';
export type Sound = 'start'|'fuse'|'dash'|'miss'|'light'|'hit'|'stun'|'clear'|'lost'|'won';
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
    this.drones=this.job.drones.map(([x,z])=>({x,z,stun:0}));
    this.invuln=1.6;
    this.emit('start',this.player);
  }
  toast(words:string,seconds=1.35){this.alert=words;this.hold=seconds;}
  release(){this.axis={x:0,z:0};this.velocity={x:0,z:0};}
  pause(){
    if(this.phase==='run'){this.phase='paused';this.release();}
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
      this.score+=200+50*this.combo;
      this.toast('Power on!  +'+(200+50*this.combo));
      this.emit('light',b);
      if(this.done===this.boxes.length){
        this.stars=1+Number(this.elapsed<=this.job.par)+Number(this.hearts===3 && !this.misses);
        this.score+=100*this.stars+Math.max(0,Math.ceil((this.job.par-this.elapsed)*5));
        this.phase=this.level===jobs.length-1?'won':'clear';
        this.release();
        this.emit(this.phase,this.player);
      }
    }else if(this.cooldown<=0){
      if(Math.hypot(this.axis.x,this.axis.z)<.1){
        const t=this.target, d=dist(t,this.player)||1;
        this.facing={x:(t.x-this.player.x)/d,z:(t.z-this.player.z)/d};
      }else this.faceAxis();
      this.dash=.21;this.cooldown=1.65;this.invuln=Math.max(.38,this.invuln);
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
    this.hold=Math.max(0,this.hold-dt);
    this.invuln=Math.max(0,this.invuln-dt);
    this.cooldown=Math.max(0,this.cooldown-dt);
    this.lockDelay=Math.max(0,this.lockDelay-dt);
    if(this.active>=0){
      this.needle=.5+.5*Math.sin((this.elapsed-this.since)*Math.PI*(1.35+this.level*.17)-Math.PI/2);
      return;
    }
    const p=this.player;
    this.motion+=dt;
    this.dash=Math.max(0,this.dash-dt);
    if(!this.dash)this.faceAxis();
    const speed=Math.min(1,Math.hypot(this.axis.x,this.axis.z))*5.35;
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
    if(!this.carrying){
      const pickup=this.fuses.find(f=>!f.used&&dist(p,f)<1.05);
      if(pickup){
        this.carrying=pickup.used=true;this.score+=50;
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
    this.drones.forEach((d,i)=>{
      if(this.phase!=='run')return;
      const [x,z,dx,dz,pace]=this.job.drones[i];
      const progress=Math.sin(this.motion*pace*Math.PI/30+i*1.8);
      d.x=x+dx*progress;d.z=z+dz*progress;d.stun=Math.max(0,d.stun-dt);
      if(d.stun>0||dist(p,d)>.99)return;
      if(this.dash){
        d.stun=3;this.score+=125;this.toast('Drone stunned  +125');this.emit('stun',d);
      }else if(!this.invuln){
        this.hearts--;this.combo=0;this.invuln=2.25;this.toast('Drone hit! Move away');
        this.emit('hit',p);
        if(!this.hearts){this.phase='lost';this.release();this.emit('lost',p);}
      }
    });
  }
  private since=0;
  private motion=0;
}
