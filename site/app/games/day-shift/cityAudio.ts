import type {Ground} from './crew/puffs';
import type {Sound} from '../night-shift/game';
import type {City} from './cityGame';
import type {Sfx} from './bench/bench';
import {grinds} from './skate';

const ratio=(semitones:number)=>2**(semitones/12);
const tau=2*Math.PI;
const clamp=(n:number)=>Math.max(0,Math.min(n,1));

// Render a tiny instrument bank once, after the player enables sound. Voices
// share their samples and mixer channels. No downloads or audio work per pixel.
function instruments(ctx:AudioContext){
  const rate=24000;
  let seed=24191,low=0,body=0,high=0;
  function render(seconds:number,sample:(t:number,noise:number)=>number){
    const b=ctx.createBuffer(1,Math.ceil(rate*seconds),rate),wave=b.getChannelData(0);
    low=body=high=0;
    for(let i=0;i<wave.length;i++){
      const t=i/rate;
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      low+=(noise-low)*.042;body+=(noise-body)*.24;high+=(noise-high)*.77;
      wave[i]=sample(t,noise)*Math.min(1,t*1500,(seconds-t)*120);
    }
    return b;
  }
  const {sin,exp}=Math;
  const make={
    // Pick transient and release of a clean electric guitar. Upper partials
    // damp first and a slight pitch scoop flattens as the string settles.
    strings:()=>render(1.65,t=>{
      const p=tau*329.628*t-.44*exp(-49*t);
      return .46*sin(p)*exp(-2.8*t)+.22*sin(2.002*p)*exp(-5*t)
        +(.23*sin(3.002*p)+.095*sin(5.01*p)+.12*body)*exp(-11*t)
        +(.11*sin(7*p)+.24*(body-low))*exp(-60*t);
    }),
    keys:()=>render(2.2,t=>{
      const p=tau*293.665*t;
      return (.46*sin(p+.71*exp(-13*t)*sin(2*p))+.27*sin(p*1.0027))*exp(-1.9*t)
        +.165*sin(4.016*p)*exp(-9*t);
    }),
    bass:()=>render(1,t=>{
      const p=tau*73.416*t-.4*exp(-57*t);
      return .58*sin(p)*exp(-2.3*t)+.31*sin(2*p)*exp(-5*t)
        +(.14*sin(3*p)+.09*sin(5*p))*exp(-14*t)+.24*low*exp(-42*t);
    }),
    kick:()=>render(.39,t=>.92*sin(tau*53*t-9*exp(-34*t))*exp(-12*t)+.32*body*exp(-175*t)),
    rim:()=>render(.22,t=>.55*sin(tau*196*t-2*exp(-50*t))*exp(-29*t)
        +(.23*sin(tau*441*t)+.7*(high-low))*exp(-22*t)),
    hat:()=>render(.19,(t,n)=>(n-body)*(.48*exp(-34*t)+.22*exp(-125*t))),
    step:()=>render(.14,t=>.61*sin(tau*113*t-3*exp(-40*t))*exp(-35*t)+1.2*(body-high)*exp(-32*t)),
    // The same boot on a hollow floor, on something glazed and on a lawn.
    plank:()=>render(.19,t=>.74*sin(tau*88*t-2.6*exp(-46*t))*exp(-27*t)+.34*sin(tau*203*t)*exp(-38*t)+.13*sin(tau*467*t)*exp(-60*t)+.85*(body-high)*exp(-62*t)),
    glaze:()=>render(.12,t=>.46*sin(tau*141*t-2.4*exp(-60*t))*exp(-48*t)+.95*(high-low)*exp(-96*t)+.17*sin(tau*1730*t)*exp(-74*t)),
    lawn:()=>render(.2,(t,n)=>(1.0*body+.42*(n-high)+.8*low)*exp(-23*t)*Math.min(1,t*70)),
    roll:()=>render(1.37,t=>(.55*body+low*1.45+.09*(high-body))
      *(.88+.08*sin(tau*19*t)+.06*sin(tau*32*t)+.12*sin(tau*3*t))),
    splash:()=>render(.51,t=>(body+2.5*low)*exp(-8*t)*Math.min(1,t*22)
        +.11*sin(tau*(270*t+220*t*t))*exp(-13*t)),
    motor:()=>render(1,t=>(.44*sin(tau*48*t)+.2*sin(tau*96*t)+.15*sin(tau*144*t)
        +.075*sin(tau*288*t))*(.9+.1*sin(tau*8*t))+.36*low),
    // A V8 with opinions, tires that disagree, and the horn off a work van.
    skid:()=>render(1,t=>(.24*sin(tau*883*t+7*sin(tau*11*t))+.17*sin(tau*1327*t+9*sin(tau*13*t))+.30*(high-body)+.25*body)*(.78+.22*sin(tau*23*t))),
    // Los Angeles with the sound turned down: a freeway somewhere, always.
    air:()=>render(2.6,t=>(low*1.5+.10*body)*(.86+.14*sin(tau*t/1.3))),
    // Steady hiss with fat drops in it.
    rain:()=>{let d=0,f=900;return render(4.6,(t,n)=>{if(n>.9991){d=.35+.65*Math.abs(high);f=700+2600*Math.abs(body);}d*=.9945;return (.34*(high-body)+.50*(body-low)+.25*low)*(.90+.10*sin(tau*t/2.3))+d*.20*sin(tau*f*t);});},
    horn:()=>render(.62,t=>{const q=(f:number)=>Math.tanh(3.2*sin(tau*f*t)+.7*sin(tau*2*f*t));return .30*(q(349.2)+q(440))*Math.min(1,t*60);}),
    bell:()=>render(.85,t=>{
      const p=tau*587.33*t;
      return .58*sin(p)*exp(-5*t)+.26*sin(2.015*p)*exp(-10*t)+.11*sin(3.5*p)*exp(-17*t);
    }),
    chirp:()=>render(.23,t=>sin(tau*(1150*t+1700*t*t))*.48*sin(t*pi/.23)**2),
    // A maple deck rings briefly after the initial tail strike. The softer
    // wheel impacts have a lower resonance and a short loose bearing rattle.
    deck:()=>render(.17,t=>.72*(high-low)*exp(-123*t)+.39*sin(tau*267*t)*exp(-33*t)
      +.24*sin(tau*637*t)*exp(-52*t)+.18*sin(tau*1411*t)*exp(-88*t)),
    wheel:()=>render(.13,t=>.52*sin(tau*138*t-2.2*exp(-85*t))*exp(-46*t)
      +(.72*body+.25*high)*exp(-73*t)+.23*(high-body)*exp(-41*Math.abs(t-.024))),
    rail:()=>render(.32,t=>.63*(high-low)*exp(-96*t)+.34*sin(tau*493*t)*exp(-15*t)
      +.24*sin(tau*1253*t)*exp(-21*t)+.16*sin(tau*2131*t)*exp(-34*t)),
    // Truck chatter over steel has a much sharper edge than wood sliding.
    grind:()=>render(1.23,t=>(.54*(high-body)+.45*body+.36*low)
      *(.67+.22*sin(tau*51*t+sin(tau*7*t))+.12*sin(tau*87*t))),
    slide:()=>render(1.41,t=>(1.25*low+.5*body+.17*(high-body))
      *(.86+.13*sin(tau*16*t)+.11*sin(tau*5*t))),
    // Four soft wheels going sideways: all scrape, no squeal.
    scrub:()=>render(1.33,t=>(.44*(high-body)+.62*body+.30*low)
      *(.80+.15*sin(tau*27*t+sin(tau*6*t))+.10*sin(tau*41*t))),
    // Tools, voices and a drum kit for the workbench and the skate sessions.
    snare:()=>render(.24,(t,n)=>.5*sin(tau*186*t-1.6*exp(-40*t))*exp(-26*t)+.62*(n-low)*exp(-19*t)),
    crash:()=>render(1.5,(t,n)=>(n-body)*(.34*exp(-3.1*t)+.3*exp(-20*t))+.05*sin(tau*5211*t)*exp(-4*t)),
    drill:()=>render(.55,t=>(.30*sin(tau*(118*t+70*t*t))+.22*sin(tau*(354*t+210*t*t))+.34*(body-low)*(.6+.4*sin(tau*41*t)))*Math.min(1,t*14)*Math.min(1,(.55-t)*9)),
    saw:()=>render(.2,(t,n)=>(.7*(n-high)+.5*(high-body))*Math.sin(Math.PI*t/.2)**1.4),
    buzz:()=>render(.42,t=>{const x=sin(tau*60*t);return .5*Math.sign(x)*Math.abs(x)**.3*(.75+.25*sin(tau*120*t))*exp(-2.6*t)+.2*(high-body)*exp(-6*t);}),
    boom:()=>render(1.1,t=>.95*sin(tau*46*t-14*exp(-13*t))*exp(-4.2*t)+(1.5*low+.7*body)*exp(-6.5*t)+.5*(high-body)*exp(-26*t)),
    whoosh:()=>render(.42,t=>(body-low)*1.5*Math.sin(Math.PI*Math.min(1,t/.42))**2),
    squeak:()=>render(.19,t=>.4*sin(tau*(820*t+1500*t*t))*Math.sin(Math.PI*t/.19)),
    clank:()=>render(.6,t=>.34*sin(tau*1187*t)*exp(-9*t)+.27*sin(tau*2741*t)*exp(-13*t)+.2*sin(tau*4313*t)*exp(-21*t)+.7*(high-low)*exp(-120*t)),
    crowd:()=>render(1.7,t=>(.9*(body-low)+.35*low)*(.6+.4*sin(tau*(5*t+sin(tau*2.3*t))))*Math.min(1,t*7)*exp(-1.6*t)+.06*sin(tau*(610*t+90*sin(tau*1.9*t)))*exp(-2*t)),
    marimba:()=>render(.7,t=>.62*sin(tau*293.665*t)*exp(-7*t)+.2*sin(tau*1174.7*t)*exp(-22*t)+.1*sin(tau*2937*t)*exp(-46*t)),
    voice:()=>render(.105,t=>{const p=tau*196*t,e=Math.sin(Math.PI*t/.105)**.7;return e*(.42*sin(p)+.34*sin(2*p)+.30*sin(3*p)*(.6+.4*sin(tau*9*t))+.15*sin(5*p)+.10*sin(7*p));})
  };
  // Each one is made the first time it's heard. The rest get made a moment later, one at a time.
  const bank={} as {[K in keyof typeof make]:AudioBuffer},names=Object.keys(make) as (keyof typeof make)[];
  for(const k of names)Object.defineProperty(bank,k,{configurable:true,get(){const value=make[k]();Object.defineProperty(bank,k,{value});return value;}});
  const next=()=>{const k=names.shift();if(!k||ctx.state==='closed')return;void bank[k];setTimeout(next,90);};setTimeout(next,3200);
  return bank;
}
const pi=Math.PI;
type Bank=ReturnType<typeof instruments>;
type Loop='motor'|'roll'|'grind'|'slide'|'scrub'|'skid'|'air'|'rain';

// Right-hand stabs, soft keys, lead and drums share a short room. The lead
// also hits a pair of discrete repeats. The sends have no feedback cycle.
class Mixer {
  private master:GainNode;
  private track:GainNode;
  private channels:Record<'center'|'left'|'right'|'lead'|'fx',GainNode>;
  private beds:({kind:Loop;voice:AudioBufferSourceNode;gain:GainNode}|undefined)[]=[];
  private duckUntil=0;
  private volume=-1;
  constructor(private a:AudioContext,private kit:Bank){
    const gain=(out:AudioNode,volume=1,pan=0)=>{
      const node=a.createGain();
      node.gain.value=volume;
      if(pan&&a.createStereoPanner){
        const p=a.createStereoPanner();p.pan.value=pan;
        node.connect(p).connect(out);
      }else node.connect(out);
      return node;
    };
    const limiter=a.createDynamicsCompressor();
    limiter.threshold.value=-11;limiter.ratio.value=5;
    limiter.attack.value=.004;limiter.release.value=.17;limiter.knee.value=10;
    limiter.connect(a.destination);
    this.master=gain(limiter,.86);this.track=gain(this.master);
    this.channels={
      center:gain(this.track),left:gain(this.track,1,-.32),right:gain(this.track,1,.33),
      lead:gain(this.track,1,-.1),fx:gain(this.master)
    };
    const tap=(time:number,amount:number,pan:number)=>{
      const delay=a.createDelay(1);delay.delayTime.value=time;
      this.channels.lead.connect(delay).connect(gain(this.track,amount,pan));
    };
    tap(.086,.145,.48);tap(.418,.16,.32);tap(.836,.065,-.6);
  }
  hit(t:number,key:keyof Bank,rate:number,volume:number,length:number,channel:keyof Mixer['channels']='fx',bend=0){
    const a=this.a,v=a.createBufferSource(),env=a.createGain();
    v.buffer=this.kit[key];
    v.playbackRate.setValueAtTime(rate,t);
    if(bend)v.playbackRate.exponentialRampToValueAtTime(rate*ratio(bend),t+length*.78);
    env.gain.setValueAtTime(volume,t);
    env.gain.setValueAtTime(volume,t+length*.7);
    env.gain.linearRampToValueAtTime(0,t+length);
    v.connect(env).connect(this.channels[channel]);
    v.start(t);v.stop(t+length+.006);
  }
  duck(t:number,seconds:number){this.duckUntil=t+seconds;this.mix(t,1);}
  mix(t:number,level:number){
    const next=level*(t<this.duckUntil?.42:1);
    if(next===this.volume)return;
    this.track.gain.setTargetAtTime(next,t,next<this.volume?.022:.22);
    this.volume=next;
  }
  drive(t:number,kind:Loop|null,rate=1,volume=0,slot=0){
    let bed=this.beds[slot];
    if(bed&&bed.kind!==kind){
      bed.gain.gain.setTargetAtTime(0,t,.024);
      bed.voice.stop(t+.12);this.beds[slot]=bed=undefined;
    }
    if(!kind)return;
    if(!bed){
      const voice=this.a.createBufferSource(),gain=this.a.createGain();
      voice.buffer=this.kit[kind];voice.loop=true;
      voice.playbackRate.value=rate;gain.gain.value=0;
      voice.connect(gain).connect(this.master);voice.start(t);
      this.beds[slot]=bed={kind,voice,gain};
    }
    bed.voice.playbackRate.setTargetAtTime(rate,t,.085);
    bed.gain.gain.setTargetAtTime(volume,t,.054);
  }
  retire(){
    const t=this.a.currentTime;
    for(let i=0;i<5;i++)this.drive(t,null,1,0,i);
    this.master.gain.setTargetAtTime(0,t,.004);
  }
}

type SkateState={lock?:{kind:number}|null;manual?:number;landing:number;perfect:boolean;skid:number;foot:number;stroke:number;grabbing:number;busy:boolean;thud:number};

// Read transitions every frame so a pop or catch never waits on the slower
// loop-volume updates. Only the audio clock controls spacing between axles.
class BoardAudio {
  private air=false;
  private caught=false;
  private landing=0;
  private rail=-1;
  private manual=0;
  private nextContact=0;
  private nextMix=0;private shoe=0;private held=0;private busy=false;
  update(m:Mixer,t:number,game:City){
    const state=(game as City&{skate?:SkateState}).skate;
    const rail=state?.lock?.kind??-1,slide=rail>=0&&grinds[rail].slide,skid=state?.skid??0,brake=state?.foot??0,shoe=state?.stroke??0,held=state?.grabbing??0,busy=!!state?.busy;
    const air=game.jump>0&&rail<0,manual=state?.manual??0;
    const caught=!!state?.perfect,landing=state?.landing??0;
    const speed=game.speed,v=clamp(speed/11);
    const changed=air!==this.air||rail!==this.rail||manual!==this.manual;
    const pitch=.96+.08*Math.random();
    if(air&&!this.air&&game.jump>.6){
      m.hit(t,'deck',pitch,.26,.16);
      m.hit(t+.014,'wheel',1.23*pitch,.13,.095);
      m.hit(t+.043,'slide',1.4,.046,.077,'fx',4);
    }
    // A shoe on the road, a flick in the air, a deck coming back to two feet, a hand on the edge.
    if(shoe>=.29&&!(this.shoe>=.29)&&!air){m.hit(t,'slide',.74*pitch,.13+.05*v,.16,'fx',-3);m.hit(t+.01,'step',1.1*pitch,.07,.09);}
    if(busy&&!this.busy&&air&&this.air)m.hit(t,'slide',1.5*pitch,.12,.08,'fx',4);
    if(!busy&&this.busy&&air)m.hit(t,'deck',1.22*pitch,.14,.06);
    if(held&&!this.held)m.hit(t,'deck',1.5*pitch,.12,.05);
    if(air&&this.air&&caught&&!this.caught){
      m.hit(t,'deck',1.18*pitch,.135,.067);
      m.hit(t+.009,'wheel',.92,.114,.082);
    }
    if(rail>=0&&rail!==this.rail){
      m.hit(t,'rail',pitch,slide?.084:.17,.28);
      m.hit(t+.006,'deck',slide?.82:1,slide?.19:.1,.11);
      this.nextContact=t+.089;
    }else if(!air&&rail<0){
      if(this.air||this.rail>=0||landing>this.landing){
        const hard=.75+.6*Math.min(1.2,state?.thud??.5);m.hit(t,'wheel',.84*pitch,.24*hard,.14);
        m.hit(t+.006,'deck',.77*pitch,.13*hard,.12);
        if(!manual)m.hit(t+(caught?.014:.032),'wheel',pitch,.18,.12);
        this.nextContact=t+.19;
      }else if(!manual&&this.manual)m.hit(t,'wheel',pitch,.112,.1);
    }
    if(changed||t>=this.nextMix){
      this.nextMix=t+.05;
      if(air||speed<.5)m.drive(t,null);
      else if(rail>=0)m.drive(t,slide?'slide':'grind',slide?.65+.58*v:.62+.52*v,(slide?.34:.33)*Math.sqrt(v));
      else if(skid>.3)m.drive(t,'scrub',.80+.40*v,.40*skid*Math.sqrt(v));
      else if(brake>.3)m.drive(t,'slide',.5+.3*v,.17*brake);
      // You should hear how fast you are going, right under the music.
      else m.drive(t,'roll',.52+.68*v,(manual?.17:.24)*Math.sqrt(v));
    }
    if(!air&&speed>1.25&&t>=this.nextContact){
      // Rail joints are close together. Pavement seams trigger two small
      // knocks a wheelbase apart unless one truck is lifted in a manual.
      if(rail>=0){
        m.hit(t,'rail',pitch*(rail===2?1.1:.97),(.042+.063*v)*(slide?.45:1),.095);
        if(rail===0)m.hit(t+.029,'rail',pitch,.044*v,.073);
        this.nextContact=t+1.26/Math.min(speed,13);
      }else{
        const level=(.038+.083*v)*(.62+.38*Math.random());
        m.hit(t,'wheel',pitch*1.25,level,.084);
        if(!manual)m.hit(t+Math.min(.1,.39/speed),'wheel',pitch*1.1,level*.85,.091);
        this.nextContact=t+(3.6+Math.random()*2.3)/speed;
      }
    }
    this.air=air;this.caught=caught;this.landing=landing;this.rail=rail;this.manual=manual;this.shoe=shoe;this.held=held;this.busy=busy;
  }
}

// D major, one bar per voicing. A different eight-bar bridge comes in at
// night. The last number of each voicing is the bass pickup into the next bar.
const day=[
  [38,57,61,66,76,42], [43,59,62,66,69,45], [47,57,62,66,73,42], [45,55,61,64,71,39],
  [40,55,59,62,66,42], [47,57,62,66,73,45], [43,57,59,64,71,44], [45,55,61,66,71,37]
];
const night=[
  [47,57,62,66,73,45], [43,59,62,66,69,45], [38,57,61,66,76,42], [45,55,61,64,71,46],
  [47,57,62,66,73,45], [40,55,59,62,66,42], [43,57,59,64,71,44], [42,58,61,64,73,46]
];
// Sixteenth, note, duration in sixteenths, optional bend.
const tune=[
  [[2,69,2],[5,73,1],[6,74,4],[11,76,1],[12,78,3,-.45]],
  [[1,76,2],[4,74,4],[10,71,2],[13,69,2]],
  [[0,66,4],[6,69,2],[9,71,4],[14,74,1]],
  [[0,73,5],[7,71,1],[9,69,5,-1]],
  [[3,67,2],[6,71,2],[9,74,3],[13,76,2]],
  [[1,73,2],[4,71,4],[10,69,2],[13,66,2]],
  [[2,67,3],[6,69,1],[7,71,3],[12,74,3]],
  [[0,76,5],[7,73,1],[10,69,4]]
];
const pickups=[0,3,7,11,14];
const pads=[62,66,69,74];

// Each voice is one pitched syllable. The pitch is the person.
const pitch:Record<string,number>={jo:1.02,larry:1.24,pell:.70,nana:1.42,gigi:1.32,nico:.84,dev:.92,marisol:1.26,priya:1.18,walt:.66,tala:1.12,bix:.88,celeste:1.2,ray:.86,iris:1.24,june:1.08,milo:1.04,lou:.72,rosa:1.3,kai:1.0,sam:.78};
const shopTune=[[0,69],[3,74],[6,73],[10,66],[16,71],[19,69],[22,66],[28,64]];
const benchTune=[0,7,12,7,14,12,7,4,0,7,12,16,14,12,7,9];
const riff=[[0,74],[3,74],[6,78],[8,76],[11,74],[14,71],[16,69],[19,71],[22,74],[24,76],[27,78],[30,81]];

export class CityAudio {
  private ctx?:AudioContext;
  private kit?:Bank;
  private mixer?:Mixer;
  private enabled=false;
  private away=false;
  private mode='title';
  private step=0;
  private next=0;
  private rollAt=0;
  private footAt=0;
  private foot=false;
  private jumped=false;private gear=0;private shiftAt=0;private birdAt=0;
  private board?:BoardAudio;
  private bpm=104;
  private retrigger=new Map<Sound,number>();

  // Disable the full graph on pause and blur, including already scheduled
  // hits, room tails and the looping engine. Restore only after focus.
  private silence(){
    this.mixer?.retire();this.mixer=undefined;this.jumped=false;this.board=undefined;
    this.next=this.rollAt=this.footAt=0;this.retrigger.clear();
  }
  private blur=()=>{this.away=true;this.silence();};
  private focus=()=>{
    this.away=document.hidden;
    const a=this.ctx;
    if(!this.away&&this.enabled&&a&&a.state!=='running')void a.resume().catch(()=>{});
  };
  private visibility=()=>{if(document.hidden)this.blur();else this.focus();};
  enable():boolean {
    if(typeof window==='undefined')return false;
    try{
      if(!this.ctx||this.ctx.state==='closed'){
        const Constructor=window.AudioContext||
          (window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
        if(!Constructor)return false;
        // The title screen may have opened this already, while the tap still counted.
        const early=(window as Window&{__dayShiftAudio?:AudioContext}).__dayShiftAudio;this.ctx=early&&early.state!=='closed'?early:new Constructor({latencyHint:'interactive'});
        this.kit=instruments(this.ctx);
        window.addEventListener('blur',this.blur);
        window.addEventListener('focus',this.focus);
        document.addEventListener('visibilitychange',this.visibility);
      }
      this.enabled=true;this.focus();return true;
    }catch{this.dispose();return false;}
  }
  mute(){
    this.enabled=false;this.silence();
    if(this.ctx?.state==='running')void this.ctx.suspend().catch(()=>{});
  }
  dispose(){
    this.mute();
    if(typeof window!=='undefined'){
      window.removeEventListener('blur',this.blur);
      window.removeEventListener('focus',this.focus);
      document.removeEventListener('visibilitychange',this.visibility);
    }
    if(this.ctx&&this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});
    this.ctx=undefined;this.kit=undefined;
  }
  private bus(){
    if(!this.enabled||!this.ctx||this.away||this.mode==='title'||this.mode==='pause')return;
    return this.mixer??=new Mixer(this.ctx,this.kit!);
  }

  /** Two notes and a point of view. */
  horn(pitch=1,wait=0,loud=.2){const m=this.bus();if(m)m.hit(this.ctx!.currentTime+.004+wait,'horn',pitch,loud,.42);}
  /** What the company van says when somebody is in the way. */
  tune(id:string){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.004;
    if(id==='haircut')for(const [at,s,l] of [[0,0,.20],[.25,-5,.11],[.375,-5,.11],[.50,-3,.20],[.75,-5,.20],[1.25,-1,.20],[1.50,0,.30]])m.hit(t+at,'horn',ratio(s),.17,l);
    else if(id==='goose')for(const [at,r,v] of [[0,1.62,.15],[.16,1.45,.13],[.46,1.70,.16],[.60,1.50,.12]]){m.hit(t+at,'horn',r,v,.12,'fx',-7);m.hit(t+at+.012,'voice',1.9,v*.7,.09,'fx',-5);}
    else if(id==='train')for(const [at,l] of [[0,.42],[.55,.80]])for(const s of [-12,-9,-5])m.hit(t+at,'horn',ratio(s),.10,l);
    else this.horn();
  }
  /** The van met something, or came back down. */
  crash(k:number,down=false){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.003,p=.92+.16*Math.random();
    m.hit(t,'boom',(down?1.5:1.15)*p,.10+.34*k,.34);m.hit(t+.004,'clank',(down?.52:.68)*p,.05+.17*k,.42);if(!down&&k>.3)m.hit(t+.02,'crash',.7*p,.10*k,.5);if(down)m.hit(t+.05,'clank',.86*p,.05*k,.3);
  }

  update(game:City,mode:string){
    this.mode=mode;
    if(!this.enabled||this.away||!this.ctx)return;
    if(mode==='pause'||mode==='title'){
      if(this.mixer)this.silence();
      return;
    }
    const m=this.bus()!,now=this.ctx.currentTime;
    const roam=mode==='play'||mode==='rush';
    const boat=game.boating,van=game.driving,skate=game.data.ride==='skate';
    const dark=game.data.night||game.evening;
    const active=roam&&game.speed>1.25;
    const work=mode==='call'||mode==='job';
    m.mix(now,roam?.88:work?.34:.48);
    if(skate&&roam){
      m.drive(now,null,1,0,1);(this.board??=new BoardAudio()).update(m,now,game);
      this.jumped=false;
    }else if(this.board||now>=this.rollAt){
      this.board=undefined;
      this.rollAt=now+.05;
      const speed=active?game.speed:0;
      if(van&&roam){
        // Three gears and a kickdown. Lift off and it settles back.
        const w=game.wheel,v=Math.abs(game.route.length?game.speed:w.pace),tops=[5.4,10.2,24];let g=this.gear;
        if(v>tops[g]*.97&&g<2)g++;else if(g>0&&v<tops[g-1]*.72)g--;
        if(g!==this.gear){this.gear=g;this.shiftAt=now+.16;}
        const low=g?tops[g-1]*.55:0,rev=Math.max(0,Math.min(1.1,(v-low)/(tops[g]-low))),push=now<this.shiftAt?.55:1;
        m.drive(now,'motor',.80+(w.flying?1.25:.92*rev)*(.85+.15*push),(.044+.040*rev)*push+(w.flying?.02:0));
        const squeal=!w.flying&&!game.route.length?Math.max(0,w.slip-.22)*Math.min(1,v/5):0;
        m.drive(now,squeal>.02?'skid':null,.82+.22*squeal+.012*v,Math.min(.13,.21*squeal),1);
      }else{m.drive(now,null);m.drive(now,null,1,0,1);}
      if(roam&&this.jumped&&!game.jump){
        m.hit(now,'step',.79,.16,.14);
      }
      this.jumped=roam&&game.jump>0;
      // Boots make their own noise when they land. Paddling keeps a rhythm.
      if(active&&boat&&now>=this.footAt){
        this.foot=!this.foot;this.footAt=now+.42*Math.min(1.8,6.5/speed);
        m.hit(now,'splash',this.foot?1.07:.94,.15,.43);
      }
    }
    // The street itself. Traffic going by, birds in the morning, crickets at night.
    if(roam){
      const near=game.passing,late=dark||game.hour>19||game.hour<5.6;
      const soak=game.rain;m.drive(now,soak>.03?'rain':null,.96,(van?.058:.086)*soak,4);
      m.drive(now,'air',.9,late?.030:.040,2);
      m.drive(now,near.far<26&&!van?'motor':null,.62+.055*near.v,.052/(1+near.far*near.far/26)*Math.min(1,.35+near.v*.12),3);
      if(now>=this.birdAt&&soak<.3){
        const side=Math.random()<.5?'left':'right',high=.8+Math.random()*.7;
        if(late){for(let i=0;i<3;i++)m.hit(now+.01+i*.062,'chirp',3.1,.011,.045,side);this.birdAt=now+.75+Math.random()*.7;}
        else{const n=1+Math.floor(Math.random()*4);for(let i=0;i<n;i++)m.hit(now+.01+i*(.13+Math.random()*.09),'chirp',high*(1+.18*Math.random()),.018+.016*Math.random(),.13,side,Math.random()<.5?5:-4);this.birdAt=now+1.4+Math.random()*5.5;}
      }
    }else{m.drive(now,null,1,0,2);m.drive(now,null,1,0,3);m.drive(now,null,1,0,4);}
    // A short audio-clock horizon keeps the pocket steady on slower devices.
    // Skip missed ticks after a stall rather than playing a burst of old hits.
    if(!this.next)this.next=now+.018;
    const target=mode==='rush'?122:work?94:boat?98:skate&&(game as City&{jam?:unknown}).jam?152:skate?113:van?110:dark?97:104;
    if(this.next<now-.055){
      const ticks=Math.ceil((now-this.next)*this.bpm/15);
      this.step+=ticks;this.next+=ticks*15/this.bpm;
    }
    while(this.next<now+.145){
      this.bpm+=(target-this.bpm)*.08;
      const q=60/this.bpm;
      const t=Math.max(now+.003,this.next+(this.step%2?q*.039:0));
      if(skate&&roam&&(game as City&{jam?:unknown}).jam)this.punk(m,t,this.step++,q);
      else this.groove(m,t,this.step++,q,dark,active,work,game);
      this.next+=q*.25;
    }
  }

  private groove(m:Mixer,t:number,n:number,q:number,dark:boolean,moving:boolean,work:boolean,game:City){
    const beat=n%16,bar=Math.floor(n/16)%32,turn=bar%8;
    const chord=(dark?night:day)[turn];
    const bass=chord[0],fill=bar%4===3;
    if(beat===0||beat===10||!work&&(beat===7||moving&&beat===14))m.hit(t,'kick',1,.25,.34,'center');
    if(beat===4||beat===12){
      m.hit(t+.011,'rim',dark?.86:1,.145,.2,'center');
      if(moving&&!work)m.hit(t+.036,'rim',1.31,.054,.112,'left');
    }else if(fill&&!work&&beat===15)m.hit(t,'rim',1.19,.064,.11,'right');
    if(beat%2===0||moving&&beat%4===3){
      const open=beat===14&&fill;
      m.hit(t,'hat',open?.8:1.07,beat%4===2?.069:.039,open?.17:.059,'right');
    }
    // A syncopated bass answer alternates with small approach notes.
    if(pickups.includes(beat)){
      const k=beat===3?12:beat===7?7:beat===14?chord[5]-bass:0;
      const rate=ratio(bass+k-38);
      m.hit(t,'bass',rate,.22,beat===0||beat===11?q*.66:q*.35,'center');
    }
    if(beat===0||beat===9&&!work){
      for(let i=1;i<4;i++)m.hit(t+.012*i,'keys',ratio(chord[i]-62),.107,beat?q*1.23:q*1.88,'left');
    }
    if(!work&&(beat===2||beat===10||moving&&(beat===5||beat===13))){
      const up=beat%2===1;
      for(let i=0;i<3;i++)m.hit(t+i*.006,'strings',ratio(chord[up?4-i:2+i]-64),.092,up?.068:.133,'right');
    }
    if(work)return;
    // Four phrases of lead, answers, open space and a chorus.
    const phrase=Math.floor(bar/8);
    if(phrase===0||phrase===3||phrase===1&&turn%2===0){
      const voice=dark||game.boating?'keys':'strings';
      const line=dark&&turn===7?[[2,70,2],[6,73,3],[10,76,3],[13,73,2]]:tune[turn];
      for(const [at,note,length,bend] of line)if(beat===at){
        const pitch=note-(voice==='strings'?64:62);
        m.hit(t,voice,ratio(pitch),.184,length*q/4,'lead',bend);
      }
    }else if((beat===3||beat===13)&&bar%2===0){
      m.hit(t,'bell',ratio(chord[beat===3?3:4]+12-74),.068,.36,'lead');
    }
    if(!dark&&turn===5&&beat===1&&!moving){
      m.hit(t,'chirp',1,.046,.22,'left');m.hit(t+.21,'chirp',1.24,.028,.2,'left');
    }
  }

  /** Rooms and the workbench have their own, calmer band. */
  scene(kind:'shop'|'site'|'work',rain=0){
    this.mode=kind;if(!this.enabled||this.away||!this.ctx)return;
    const m=this.bus()!,now=this.ctx.currentTime;this.board=undefined;m.drive(now,null);m.drive(now,rain>.03?'rain':null,.55,.040*rain,4);m.mix(now,kind==='work'?.8:1);
    if(!this.next)this.next=now+.02;
    const target=kind==='work'?96:kind==='shop'?88:92;
    if(this.next<now-.06){const n=Math.ceil((now-this.next)*this.bpm/15);this.step+=n;this.next+=n*15/this.bpm;}
    while(this.next<now+.15){
      this.bpm+=(target-this.bpm)*.1;const q=60/this.bpm,n=this.step++,t=Math.max(now+.003,this.next+(n%2?q*.055:0)),beat=n%16,bar=Math.floor(n/16),chord=day[(bar>>1)%8];
      if(kind==='work'){
        // A patient ticking groove. It leaves room for the sound of the tools.
        if(beat===0||beat===10)m.hit(t,'kick',1,.17,.3,'center');if(beat===4||beat===12)m.hit(t,'rim',1.1,.07,.16,'center');if(beat%4===2)m.hit(t,'hat',1.1,.034,.05,'right');
        if(beat%2===0&&(bar%4!==3||beat<8)){const k=benchTune[(beat/2+(bar%2)*8)%16];m.hit(t,'marimba',ratio(chord[0]+12+k-62),.088,.5,beat%4?'right':'left');}
        if(beat===0)m.hit(t,'bass',ratio(chord[0]-38),.17,q*1.4,'center');
      }else{
        if(beat===0||beat===7||beat===10)m.hit(t,'kick',1,beat?.15:.2,.34,'center');if(beat===4||beat===12)m.hit(t+.012,'rim',.9,.11,.2,'center');if(beat%2===0)m.hit(t,'hat',beat%4?1:1.1,beat%4?.045:.026,.06,'right');
        if(beat===0||beat===6||beat===11)m.hit(t,'bass',ratio(chord[0]+(beat===6?7:beat===11?12:0)-38),.19,q*(beat?.4:.9),'center');
        if(beat===0||beat===10)for(let i=1;i<4;i++)m.hit(t+.013*i,'keys',ratio(chord[i]-62),beat?.06:.092,beat?q*1.1:q*2.1,'left');
        if(bar%8<4)for(const [at,note] of shopTune)if(at===beat+(bar%2)*16)m.hit(t,kind==='shop'?'bell':'keys',ratio(note-(kind==='shop'?74:62)),.095,.6,'lead');
      }
      this.next+=q*.25;
    }
  }
  /** Loud, fast and a little dumb. Skating only. */
  private punk(m:Mixer,t:number,n:number,q:number){
    const beat=n%16,bar=Math.floor(n/16),root=[38,45,47,43][Math.floor(bar/2)%4],half=bar%16>=12;
    if(half?beat===0||beat===6:beat%8===0||beat===6||beat===11)m.hit(t,'kick',1.05,.26,.28,'center');
    if(half?beat===8:beat%8===4)m.hit(t,'snare',1,.19,.22,'center');
    if(beat%2===0)m.hit(t,'hat',beat%4?.95:1.15,beat%4?.05:.075,.06,'right');if(beat===0&&bar%8===0)m.hit(t,'crash',1,.11,1.3,'left');
    if(beat%2===0)m.hit(t,'bass',ratio(root+(beat===14?7:0)-38),.20,q*.42,'center');
    if(half?beat%8===0:[0,3,6,8,11,14].includes(beat)){const len=half?q*1.8:q*.5;for(const k of [12,19,24])m.hit(t+k*.0003,'strings',ratio(root+k-64),.10,len,k===19?'right':'left');}
    if(bar%8>=4&&!half)for(const [at,note] of riff)if(at===beat+(bar%2)*16)m.hit(t,'strings',ratio(note-64),.17,q*.7,'lead',at===30?-.4:0);
  }
  /** A boot met the ground. Heavier steps are louder and lower, and the floor has a voice. */
  boot(on:Ground,force:number,skid=false,wet=0){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.002,on2=({stone:'step',wood:'plank',tile:'glaze',grass:'lawn'} as const)[on];this.foot=!this.foot;
    m.hit(t,on2,(this.foot?1.07:.94)*(.97+.06*Math.random())*(1.10-.20*force),.050+.105*force,.16);
    if(force>.55)m.hit(t,'kick',1.6,.075*force,.09);if(wet>.4)m.hit(t+.008,'splash',1.7+.5*Math.random(),(.018+.052*force)*wet,.17);
    if(skid){m.hit(t,'slide',on==='grass'?.9:1.5,.11,.28);if(on==='tile'||on==='wood')m.hit(t+.01,'squeak',.86,.075,.17);}
  }
  /** Something loose got knocked over. */
  knock(kind:'cone'|'can'|'box'|'ball'|'flamingo'|'gnome'|'snowman',force:number){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.002,r=.92+.16*Math.random(),v=.35+.65*force;
    if(kind==='can'){m.hit(t,'clank',.62*r,.26*v,.5);m.hit(t+.04,'clank',.9*r,.14*v,.35);m.hit(t,'kick',1.2,.22*v,.12);}
    else if(kind==='ball'){m.hit(t,'kick',2.0*r,.26*v,.12);m.hit(t,'step',1.6*r,.12*v,.08);}
    else if(kind==='box'){m.hit(t,'step',.62*r,.30*v,.14);m.hit(t,'kick',1.1,.16*v,.1);}
    else if(kind==='snowman'){m.hit(t,'kick',1.9*r,.17*v,.13);m.hit(t+.01,'whoosh',.9*r,.16*v,.22);m.hit(t+.05,'squeak',.52*r,.05*v,.2);}
    else if(kind==='gnome'){m.hit(t,'deck',.9*r,.26*v,.12);m.hit(t+.03,'glaze',1.2*r,.14*v,.2);}
    else{m.hit(t,'deck',1.35*r,.24*v,.09);m.hit(t+.05,'step',1.5*r,.12*v,.1);}
  }
  /** Pigeons leaving in a hurry, and a hydrant with its hat off. */
  fuss(kind:'flock'|'spout'|'spray'|'lights'|'chop'|'thunder'|'parrots',force:number){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.002;
    if(kind==='flock')for(let i=0;i<11;i++)m.hit(t+i*.047+Math.random()*.02,'whoosh',2.3+Math.random()*.9,(.13-.009*i)*force,.075);
    else if(kind==='spout'){m.hit(t,'clank',.7,.34,.6);m.hit(t+.02,'kick',.8,.3,.25);m.hit(t+.06,'splash',.7,.34,.5);}
    else if(kind==='chop'){m.hit(t,'kick',.62,.17*force,.1);m.hit(t+.03,'whoosh',.55,.05*force,.09);}
    else if(kind==='parrots')for(let i=0;i<30;i++){const q=i*.085+Math.random()*.07;m.hit(t+q,'squeak',2.0+1.1*Math.random(),.050*force*Math.sin(Math.PI*Math.min(1,(i+2)/31)),.085,Math.random()<.5?'left':'right',Math.random()<.5?-5:3);}
    else if(kind==='thunder'){m.hit(t,'boom',.42,.30*force,2.5);m.hit(t+.05,'air',.55,.62*force,2.4);m.hit(t+.55,'boom',.31,.20*force,3.2);m.hit(t+1.2,'air',.42,.40*force,2.5,'fx',-5);}
    else if(kind==='spray')m.hit(t,'splash',.86+.22*Math.random(),.085*force,.42);
  }
  private spoke=0;
  babble(who:string){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.003;if(t-this.spoke<.055)return;this.spoke=t;
    m.hit(t,'voice',(pitch[who]??.78+((who.charCodeAt(0)*7+who.length*13+who.charCodeAt(who.length-1)*3)%10)*.055)*(.90+.22*Math.random()),.13,.1,'fx',Math.random()>.5?2:-2);
  }
  /** Hand tools, switches and rewards. */
  tool(name:Sfx,rate=1){
    const m=this.bus();if(!m)return;const t=this.ctx!.currentTime+.003,r=rate*(.97+.06*Math.random());
    const bells=(notes:number[],gap:number,vol=.2)=>notes.forEach((n,i)=>m.hit(t+i*gap,'bell',ratio(n-74),vol,.5));
    switch(name){
      case 'click':m.hit(t,'deck',1.7*r,.13,.06);break;
      case 'tick':m.hit(t,'marimba',2.2*r,.1,.12);break;
      case 'clunk':m.hit(t,'deck',.72*r,.34,.17);m.hit(t+.012,'kick',1.5*r,.28,.18);m.hit(t+.03,'clank',.8,.04,.2);break;
      case 'snap':m.hit(t,'deck',2.1*r,.22,.06);m.hit(t+.008,'rail',1.5*r,.09,.12);break;
      case 'zip':m.hit(t,'whoosh',2.1*r,.3,.17,'fx',7);m.hit(t+.12,'deck',1.9,.14,.06);break;
      case 'pop':m.hit(t,'step',1.9*r,.26,.1,'fx',9);break;
      case 'ratchet':m.hit(t,'rim',2.3*r,.085,.035);break;
      case 'drill':m.hit(t,'drill',r,.26,.5);break;
      case 'saw':m.hit(t,'saw',r,.11,.17);break;
      case 'hammer':m.hit(t,'clank',.9*r,.27,.55);m.hit(t,'kick',1.6,.24,.14);break;
      case 'buzz':m.hit(t,'buzz',r,.23,.3);break;
      case 'boom':m.duck(t,1.4);m.hit(t,'boom',1,.62,1.05);m.hit(t,'buzz',1.6,.32,.35);m.hit(t+.05,'crash',.8,.16,1.2);break;
      case 'hum':m.hit(t,'motor',1.9*r,.09,.8,'fx',4);break;
      case 'slide':m.hit(t,'slide',1.25*r,.055,.12);break;
      case 'spark':m.hit(t,'hat',.6,.16,.14);m.hit(t+.05,'hat',.8,.12,.1);break;
      case 'coin':bells([83,88],.075,.17);m.hit(t,'clank',2.1,.045,.2);break;
      case 'whoosh':m.hit(t,'whoosh',r,.22,.4);break;
      case 'splash':m.hit(t,'splash',.62*r,.42,.5);m.hit(t+.02,'kick',1.1*r,.16,.18);m.hit(t+.11,'splash',1.15*r,.17,.4);break;
      case 'thud':m.hit(t,'kick',.9*r,.3,.2);m.hit(t,'step',.7,.16,.13);break;
      case 'beep':m.hit(t,'bell',1.7*r,.10,.1);break;
      case 'squeak':m.hit(t,'squeak',r,.2,.18);break;
      case 'good':bells([74,81],.06,.15);break;
      case 'great':m.duck(t,.5);bells([74,78,81,86],.062,.19);break;
      case 'bad':m.hit(t,'marimba',.62,.2,.3,'fx',-2);m.hit(t+.13,'marimba',.5,.22,.4,'fx',-3);break;
      case 'cheer':m.duck(t,1.3);m.hit(t,'crowd',1,.34,1.6);m.hit(t+.1,'crowd',1.33,.2,1.2);bells([74,78,81,86,90],.08,.2);break;
    }
  }

  playPad(note:0|1|2|3){
    const m=this.bus();if(!m)return;
    const t=this.ctx!.currentTime+.004;
    m.duck(t,.22);m.hit(t,'bell',ratio(pads[note]-74),.31,.47);
  }

  play(event:Sound){
    if(this.board&&(event==='dash'||event==='light'||event==='perfect'||event==='chip'))return;
    const m=this.bus();if(!m)return;
    const t=this.ctx!.currentTime+.004;
    if(t<(this.retrigger.get(event)??-1)+.055)return;
    this.retrigger.set(event,t);
    const bells=(notes:number[],gap=.072,volume=.23)=>{
      notes.forEach((n,i)=>m.hit(t+i*gap,'bell',ratio(n-74),volume,.48));
    };
    switch(event){
      case 'miss':case 'lost':case 'hit':
        m.hit(t,'rim',.74,.19,.15);m.hit(t+.034,'bass',1.84,.29,.24,'fx',-6);break;
      case 'warning':case 'stun':case 'blast':
        m.hit(t,'strings',1.22,.22,.13,'fx',-2);m.hit(t+.15,'strings',1.22,.22,.13,'fx',-2);break;
      case 'dash':
        m.hit(t,'step',1.34,.18,.11);m.hit(t,'splash',1.46,.072,.16,'fx',7);break;
      case 'fuse':m.hit(t,'step',1.33,.17,.09);bells([71],.05,.168);break;
      case 'light':bells([69,76],.062,.198);break;
      case 'chip':bells([74,81],.046,.16);break;
      case 'perfect':case 'boost':case 'surge':bells([74,78,81],.048);break;
      case 'start':bells([62,69,74],.068,.176);break;
      case 'clear':case 'won':
        m.duck(t,.95);
        bells(event==='won'?[62,66,69,74,78,81,86]:[69,74,78,81,78],.09,.24);
        m.hit(t+.31,'bass',1,.29,.46);
        m.hit(t+.35,'keys',ratio(7),.2,.86);
        break;
    }
  }
}
