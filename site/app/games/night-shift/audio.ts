import type { Shift, Sound } from './game';

const hz=(midi:number)=>440*2**((midi-69)/12);
// F# minor. Bass note plus an open voicing for the moving pad.
const chords=[
  [30,57,61,64,68], [26,54,57,61,64], [33,56,59,61,64], [28,56,59,61,66],
  [30,52,57,61,66], [35,54,57,61,62], [26,54,57,61,64], [28,56,59,64,66]
];
const skyline=[0,1,2,3,4,5,6,7];
const tower=[0,4,1,5,0,4,6,7];
const hooks=[
  [73,0,0,76,0,0,78,0,0,0,76,0,73,0,0,0],
  [0,0,69,0,0,73,0,0,76,0,0,0,73,0,71,0],
  [69,0,0,73,0,0,76,0,0,0,80,0,0,78,0,0],
  [0,0,76,0,71,0,0,73,0,0,0,0,68,0,0,0],
];
type Wave=OscillatorType|'noise';

// A bus owns its own echo. Retiring the whole bus also silences scheduled
// notes and delay tails, including when a paused tab comes back into focus.
class Bus {
  private out:GainNode;
  private echo:DelayNode;
  constructor(private ctx:AudioContext, private noise:AudioBuffer, master:AudioNode) {
    this.out=ctx.createGain();
    this.out.connect(master);
    this.echo=ctx.createDelay(1);
    this.echo.delayTime.value=.375;
    const wet=ctx.createGain();
    wet.gain.value=.25;
    this.echo.connect(wet).connect(this.out);
    wet.connect(this.echo);
  }
  retire(){
    const now=this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0,now,.004);
    this.echo.disconnect();
  }
  tempo(beat:number){this.echo.delayTime.value=beat*.75;}
  duck(now:number){
    const v=this.out.gain;
    v.cancelScheduledValues(now);
    v.setTargetAtTime(.52,now,.012);
    v.setTargetAtTime(1,now+.13,.095);
  }
  note(t:number,wave:Wave,f:number,dur:number,vol:number,end=f,attack=.004,
       filter=0,pan=0,delay=false) {
    const a=this.ctx;
    const voice=wave==='noise'?a.createBufferSource():a.createOscillator();
    if('frequency' in voice){
      voice.type=wave as OscillatorType;
      voice.frequency.setValueAtTime(f,t);
      if(f!==end)voice.frequency.exponentialRampToValueAtTime(end,t+dur*.75);
    } else voice.buffer=this.noise;
    let route:AudioNode=voice;
    if(filter){
      const tone=a.createBiquadFilter();
      tone.type=filter<0?'highpass':'lowpass';
      tone.frequency.setValueAtTime(Math.abs(filter),t);
      if(filter>0)tone.frequency.exponentialRampToValueAtTime(Math.max(filter*.33,end),t+dur);
      route=route.connect(tone);
    }
    const env=a.createGain(),g=env.gain;
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(vol,t+attack);
    // Shape long chords differently from the percussive voices.
    if(attack>.1)g.linearRampToValueAtTime(vol*.6,t+dur*.76);
    g.exponentialRampToValueAtTime(.00005,t+dur);
    route=route.connect(env);
    if(pan && a.createStereoPanner){
      const p=a.createStereoPanner();
      p.pan.value=pan;
      route=route.connect(p);
    }
    route.connect(this.out);
    if(delay)route.connect(this.echo);
    voice.start(t);
    voice.stop(t+dur+.01);
  }
}

export class NightAudio {
  private ctx?:AudioContext;
  private noise?:AudioBuffer;
  private master?:DynamicsCompressorNode;
  private track?:Bus;
  private fx?:Bus;
  private enabled=false;
  private blocked=false;
  private paused=false;
  private step=0;
  private next=0;
  private level=-1;

  private bus(){return new Bus(this.ctx!,this.noise!,this.master!);}
  private stopMusic(){
    this.track?.retire();
    this.track=undefined;
  }
  private stop(){
    this.stopMusic();
    this.fx?.retire();
    this.fx=undefined;
  }
  private blur=()=>{this.blocked=true;this.stop();};
  private focus=()=>{this.blocked=document.hidden;};
  private visibility=()=>{if(document.hidden)this.blur();else this.focus();};

  // Only called by the sound button. No audio graph or listeners on page load.
  enable():boolean {
    if(typeof window==='undefined')return false;
    try {
      if(!this.ctx || this.ctx.state==='closed'){
        const Constructor=window.AudioContext ||
          (window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
        if(!Constructor)return false;
        const a=this.ctx=new Constructor();
        const master=this.master=a.createDynamicsCompressor();
        master.threshold.value=-13;
        master.ratio.value=5;
        master.attack.value=.003;
        master.release.value=.18;
        master.connect(a.destination);
        this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        window.addEventListener('blur',this.blur);
        window.addEventListener('focus',this.focus);
        document.addEventListener('visibilitychange',this.visibility);
      }
      this.focus();
      this.enabled=true;
      const ctx=this.ctx;
      if(ctx.state!=='running')void ctx.resume().catch(()=>{if(ctx===this.ctx)this.mute();});
      return true;
    } catch {this.dispose();return false;}
  }
  mute(){
    this.enabled=false;
    this.stop();
  }
  dispose(){
    this.mute();
    if(typeof window!=='undefined'){
      window.removeEventListener('blur',this.blur);
      window.removeEventListener('focus',this.focus);
      document.removeEventListener('visibilitychange',this.visibility);
    }
    if(this.ctx && this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});
    this.ctx=this.master=this.noise=undefined;
  }

  update(game:Shift){
    this.paused=game.phase==='paused';
    if(!this.enabled || this.blocked || !this.ctx)return;
    if(this.paused || game.phase==='intro'){this.stop();return;}
    if(game.phase!=='run'){this.stopMusic();return;}
    const now=this.ctx.currentTime;
    const beat=60/[104,108,111,115,124][game.level];
    if(!this.track || this.level!==game.level){
      this.stopMusic();
      this.level=game.level;
      this.track=this.bus();
      this.track.tempo(beat);
      this.step=0;
      this.next=now+.025;
    }
    // Short audio-clock lookahead decouples sixteenths from the display rate.
    // After a long frame, skip old notes rather than firing them all at once.
    if(this.next<now-.04){
      const skip=Math.ceil((now-this.next)*4/beat);
      this.next+=skip*beat/4;
      this.step+=skip;
    }
    while(this.next<now+.105){
      const swing=(this.step%2)*beat*.022;
      this.beat(this.track,game,this.step++,Math.max(now,this.next+swing),beat);
      this.next+=beat/4;
    }
  }

  private beat(b:Bus,game:Shift,index:number,t:number,q:number){
    const i=index%16,bar=Math.floor(index/16)%16;
    const boss=game.level===4, hot=game.overdrive>0, fill=bar%4===3;
    const chord=chords[(boss?tower:skyline)[bar%8]];
    const root=chord[0];
    const accent=hot || game.combo>=2;
    if(!i){
      chord.slice(1).forEach((m,k)=>{
        const f=hz(m)*(k%2?1.002:.998);
        b.note(t+k*.022,'sawtooth',f,4.05*q,.026,f,.28,boss?960:740,k%2?.59:-.59);
      });
    }
    // Kick, snare, double clap, open hats and a turnaround at each phrase.
    if(i%4===0 || (boss && i===7) || (fill && i===14)){
      b.note(t,'sine',148,.23,.27,39);
      b.note(t,'noise',0,.022,.044,0,.001,2600);
    }
    if(i===4 || i===12 || (fill && i===15)){
      const v=i===15?.45:1;
      b.note(t,'triangle',235,.123,.095*v,139);
      b.note(t,'noise',0,.18,.085*v,0,.001,-1480,-.08);
      b.note(t+.014,'noise',0,.128,.05*v,0,.002,-2700,.18);
    }
    if(i%4===2 || ((accent || boss) && i%4===3) || (fill && i===13))
      b.note(t,'noise',0,i===10?.17:.057,i%2?.017:.043,0,.001,-6800,i%2?.32:-.28);
    if([0,2,3,6,8,10,11,14].includes(i) || (boss && i%4===1)){
      const f=hz(root+((i===3 || i===11)?12:i===14 && bar%2?7:0));
      b.note(t,'sawtooth',f,q*(i%2?.28:.54),boss?.122:.102,f,.007,hot?1250:boss?890:560);
      b.note(t,'sine',f,q*.4,.108);
    }
    // The hook trades phrases with a rising arpeggio. Accuracy and overdrive
    // bring the countermelody forward without changing the beat under a player.
    const hook=hooks[bar%4][i];
    if(hook && (bar%8<4 || bar>=12) && game.active<0){
      const f=hz(hook-(boss && bar%8<4?12:0));
      b.note(t,'triangle',f,q*.95,.078,f,.012,0,-.18,true);
      b.note(t,'square',f*1.005,q*.48,.018,f,.01,1800,.19);
    }
    if((bar%8>=4 || accent || boss) && (i%2===1 || hot)){
      const k=[1,3,2,4,2,3,4,3][Math.floor(i/2)];
      const f=hz(chord[k]+(hot && i%2===0?24:12));
      b.note(t,'sine',f,.21,hot?.052:.034,f,.006,0,(i%4<2?.47:-.47),true);
    }
  }

  play(s:Sound){
    if(!this.enabled || !this.ctx || this.blocked || (this.paused && s!=='start'))return;
    if(s==='start'){this.stop();this.paused=false;}
    const t=this.ctx.currentTime+.005;
    const b=this.fx??=this.bus();
    const bells=(notes:number[],gap:number,vol=.14,delay=0)=>{
      notes.forEach((m,i)=>{
        const at=t+delay+i*gap,f=hz(m);
        b.note(at,'triangle',f,.4,vol,f,.005,0,i%2?.17:-.17);
        b.note(at,'sine',f*2,.19,vol*.32,f*2,.004,0,i%2?-.3:.3,true);
      });
    };
    const snap=()=>{
      b.note(t,'noise',0,.059,.13,0,.001,-2250);
      b.note(t,'triangle',480,.1,.15,106);
    };
    if(s!=='chip' && s!=='dash')this.track?.duck(t);
    switch(s){
      case 'start':
        b.note(t,'sawtooth',55,.31,.14,185,.009,920);
        bells([54,61,66,73],.066);break;
      case 'fuse': bells([78,85],.064);break;
      case 'chip': bells([88,93],.034,.09);break;
      case 'boost':
        b.note(t,'triangle',112,.35,.17,880);
        bells([69,73,76,81],.044);break;
      case 'dash':
        b.note(t,'noise',0,.22,.105,0,.024,-1700);
        b.note(t,'sawtooth',770,.2,.105,68,.005,2400);
        b.note(t+.04,'sine',260,.17,.17,49);break;
      case 'miss':
        b.note(t,'square',260,.14,.075,146,.008,960);
        b.note(t+.092,'triangle',171,.16,.12,139);break;
      case 'hit':
        b.note(t,'noise',0,.33,.19,0,.002,3600);
        b.note(t,'sawtooth',192,.41,.21,34,.002,1650);
        b.note(t+.065,'square',133,.22,.098,58,.004,800);break;
      case 'stun':
        snap();
        b.note(t,'square',1420,.21,.1,101,.002,2700);
        bells([73,78],.062,.105,.09);break;
      case 'warning':
        for(const d of [0,.18])b.note(t+d,'triangle',466,.16,.16,554,.018);
        break;
      case 'blast':
        b.note(t,'sine',155,.56,.24,35);
        b.note(t,'noise',0,.61,.16,0,.02,2400);
        b.note(t,'sawtooth',110,.39,.14,40,.017,880);break;
      case 'light':
        snap();
        bells([61,66,69,73],.059);
        b.note(t+.11,'sine',185,.49,.14);break;
      case 'perfect':
        snap();
        bells([66,73,78,81,85],.046,.15);
        b.note(t+.18,'sine',hz(90),.66,.082,hz(90),.03,0,0,true);
        b.note(t,'triangle',93,.4,.2,185);break;
      case 'surge':
        b.note(t,'sawtooth',46,.58,.13,369,.06,1160);
        b.note(t,'noise',0,.67,.094,0,.3,-3600);
        bells([57,61,66,69,73,78,81,85,90],.051,.104,.09);break;
      case 'lost':
        this.stopMusic();
        bells([66,64,61,57,54],.145,.14,.18);
        b.note(t+.77,'triangle',185,.74,.14,92);break;
      case 'clear':
      case 'won':
        this.stopMusic();
        bells([69,73,76,81],.106,.143,.28);
        if(s==='won')bells([80,76,73,76,80,81],.124,.145,.91);
        [45,52,61,68,73].forEach((m,i)=>{
          const f=hz(m);
          b.note(t+(s==='won'?1.53:.595),'triangle',f,1.28,.089,f,.06,0,i%2?.3:-.3);
        });
        break;
    }
  }
}
