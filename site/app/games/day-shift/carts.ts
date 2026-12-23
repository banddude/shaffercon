// What people on the street are standing next to: carts, amps, a film light.
// Each one is a single merged model, about a yard wide, facing +z.
import * as T from 'three';
import {Batch,lettering,tone} from './site/clay';
import type {Favor} from './company/favors';

const half=Math.PI/2;
type B=Batch;
function cart(b:B,f:Favor){
 const c=f.color;
 b.slab(c,0,.16,0,1.5,.74,.72,{r:.03});b.slab(tone.white,0,.9,.02,1.62,.06,.84,{r:.02});b.box(tone.white,0,.53,.366,1.3,.44,.012,{r:.02});
 for(const s of [-1,1]){b.rod(tone.coal,s*.62,.17,.38,.17,.07,{rx:half});b.rod(tone.chrome,s*.62,.17,.42,.07,.02,{rx:half,f:'metal'});b.rod(tone.chrome,s*.7,1.42,.3,.018,1.0,{f:'metal'});b.rod(tone.chrome,s*.7,1.42,-.3,.018,1.0,{f:'metal'});}
 // Striped awning with a scalloped edge.
 for(let i=0;i<8;i++){const x=-.77+i*.22,k=i%2?tone.white:c;b.box(k,x,2.0,.06,.22,.03,1.06,{rx:.20,r:.004});b.box(k,x,1.83,.585,.22,.13,.03,{r:.05});}
 if(f.id==='coffee'){b.slab(tone.chrome,-.3,.96,-.05,.56,.42,.42,{r:.04,f:'metal'});b.slab(tone.black,-.3,1.38,-.05,.58,.05,.44,{r:.02});for(let i=0;i<4;i++)b.rod(tone.white,.22+i*.13,1.04,.12,.045,.13,{top:.055});b.box(tone.wood,.45,1.02,-.2,.5,.12,.2);}
 if(f.id==='tamales'){b.rod(tone.chrome,-.28,1.16,0,.27,.4,{f:'metal'});b.rod(tone.chrome,-.28,1.38,0,.28,.04,{f:'metal'});b.ball(tone.black,-.28,1.43,0,.035);for(let i=0;i<5;i++)b.box([0xe6cf8a,0xd9bd6c][i%2],.22+i*.11,1.0,.08,.09,.08,.26,{r:.03,ry:.1*(i-2)});}
 if(f.id==='flowers')for(let i=0;i<15;i++){const x=-.62+(i%8)*.18,z=i<8?.16:-.14,y=1.14+.1*((i*7)%3)/2+(i<8?0:.12);b.rod(tone.leaf,x,y-.1,z,.011,.26);b.ball([tone.pink,tone.yellow,tone.white,tone.red,tone.orange][i%5],x,y+.06,z,.075,{sy:.8});if(i<4)b.rod(tone.terracotta,-.5+i*.34,1.0,.0,.13,.12,{top:.15});}
 if(f.id==='boba')for(let i=0;i<5;i++){const x=-.5+i*.25;b.rod([0xd9a06a,0xe7b5cf,0xa9d39a,0xd9a06a,0xc9b4e6][i],x,1.1,.05,.075,.26,{top:.095});b.rod(tone.white,x,1.24,.05,.1,.02);b.rod(tone.blue,x+.02,1.34,.05,.012,.24,{rz:.15});for(let k=0;k<4;k++)b.ball(tone.black,x+(k%2?.03:-.03),1.0+.02*k,.12,.018);}
 if(f.id==='records'){for(let i=0;i<12;i++)b.box([tone.red,tone.yellow,tone.teal,tone.cream,tone.plum,tone.blue][i%6],-.6+i*.05,1.1,.05,.03,.32,.32,{r:.004,rz:-.12});b.slab(tone.walnut,.4,.96,0,.5,.1,.42,{r:.02});b.rod(tone.black,.36,1.075,0,.17,.012);b.rod(tone.red,.36,1.083,0,.06,.01);b.pipe(tone.chrome,[[.6,1.1,-.14],[.58,1.13,0],[.46,1.09,.08]],.01,{f:'metal'});}
}
function amp(b:B){
 b.slab(tone.black,0,0,0,.82,.78,.44,{r:.04});b.box(0x3a3d42,0,.34,.222,.7,.52,.01,{r:.02});b.ring(0x55595f,0,.34,.228,.2,.02);b.ball(0x2a2d33,0,.34,.22,.17,{sz:.25});b.box(tone.brass,0,.7,.224,.7,.09,.01,{r:.01,f:'metal'});for(let i=0;i<5;i++)b.rod(tone.cream,-.26+i*.13,.7,.235,.022,.02,{rx:half});
 b.at(-.72,0,.1,.3,()=>{b.rod(tone.black,0,.02,0,.16,.03);b.rod(tone.chrome,0,.72,0,.013,1.4,{f:'metal'});b.rod(tone.chrome,.09,1.42,.06,.012,.3,{rz:1.1,f:'metal'});b.ball(tone.coal,.24,1.5,.1,.055);});
 // Guitar case, open, with a few hopeful dollars in it.
 b.at(.86,0,.32,-.5,()=>{b.slab(tone.black,0,0,0,.42,.09,1.05,{r:.04});b.box(tone.red,0,.092,0,.34,.01,.96,{r:.03});for(let i=0;i<4;i++)b.box(0x7fae7a,-.06+.05*(i%3),.102+.003*i,-.2+i*.13,.13,.004,.06,{r:0,ry:i*1.3});b.rod(tone.brass,.08,.103,.22,.025,.006,{f:'metal'});});
 b.pipe(tone.black,[[.3,.1,-.2],[.6,.02,-.1],[.5,.02,.5],[.1,.02,.62]],.014);
}
function film(b:B){
 for(let i=0;i<3;i++){const a=i*2.09;b.rod(tone.coal,-.4+Math.sin(a)*.2,.36,Math.cos(a)*.2,.016,.8,{rx:-Math.cos(a)*.5,rz:Math.sin(a)*.5});}
 b.rod(tone.coal,-.4,1.2,0,.02,1.1);b.at(-.4,1.82,.05,.35,()=>{b.box(tone.black,0,0,0,.5,.44,.22,{r:.03});b.box(0x6d6a5a,0,0,.12,.42,.36,.02,{r:.02});for(const s of [-1,1]){b.box(tone.coal,s*.36,0,.22,.03,.4,.26,{ry:s*.6,r:0});b.box(tone.coal,0,s*.3,.22,.46,.03,.26,{rx:-s*.6,r:0});}});
 b.at(.5,0,-.05,-.4,()=>{b.box(tone.blue,0,.55,0,.46,.03,.4);b.box(tone.blue,0,.98,-.19,.46,.2,.02);for(const s of [-1,1]){b.box(tone.oak,s*.23,.5,.0,.03,1.12,.03,{rx:.36});b.box(tone.oak,s*.23,.3,.0,.03,.75,.03,{rx:-.72});b.box(tone.oak,s*.24,.74,0,.05,.03,.42);b.box(tone.oak,s*.23,.95,-.19,.03,.44,.03);}});
 b.at(.08,0,.42,.2,()=>{b.box(tone.black,0,.2,0,.4,.28,.03,{r:.01,rx:-.3});b.box(tone.white,0,.36,-.05,.4,.05,.03,{r:0,rx:-.3,rz:.14});});
}
function shed(b:B,f:Favor){
 b.slab(f.color,0,0,-.18,1.5,1.6,.86,{r:.02});for(let i=0;i<7;i++)b.box(0x6b4a30,-.69+i*.23,.8,.254,.012,1.58,.006,{r:0});for(const s of [-1,1])b.box(tone.blue,s*.42,1.86,-.18,1.02,.05,1.12,{rz:-s*.55,r:.01});b.box(f.color,0,1.72,-.18,.9,.3,.82,{r:0});
 b.box(tone.cream,.0,.66,.262,.62,1.28,.02,{r:.01});b.ball(tone.brass,.22,.66,.29,.03,{f:'metal'});b.slab(tone.steel,-.58,.9,.28,.24,.34,.1,{r:.015});b.at(.72,0,.42,-.5,()=>{b.rod(tone.wood,0,.62,0,.017,1.2,{rx:-.2});b.box(tone.steel,0,.1,.12,.2,.24,.03,{rx:-.2,f:'metal'});});
}
function arcade(b:B,f:Favor){
 b.slab(f.color,0,0,-.08,.82,.92,.72,{r:.02});b.slab(f.color,0,.92,-.22,.82,.98,.44,{r:.02});b.box(tone.black,0,1.34,.02,.66,.52,.03,{rx:-.16,r:.02});b.box(tone.black,0,.98,.18,.8,.06,.34,{rx:.2,r:.01});b.box(tone.yellow,0,1.78,.03,.78,.22,.06,{r:.01});
 b.rod(tone.black,-.2,1.06,.2,.012,.1);b.ball(tone.red,-.2,1.13,.21,.036,{f:'gloss'});for(let i=0;i<3;i++)b.rod([tone.red,tone.yellow,tone.white][i],.08+i*.1,1.03,.2,.028,.03,{rx:.2,f:'gloss'});b.box(tone.coal,0,.45,.285,.3,.34,.01,{r:.01});for(const s of [-1,1])b.box(tone.yellow,s*.06,.52,.293,.02,.08,.006,{r:0});
}
function lights(b:B){
 for(const s of [-1,1]){b.rod(tone.wood,s*.95,1.15,0,.045,2.3);b.slab(tone.concrete,s*.95,0,0,.3,.14,.3,{r:.03});b.box(tone.white,s*.95,1.12,.06,.12,.18,.05,{r:.01});}
 const p:[number,number,number][]=[];for(let i=0;i<=8;i++){const x=-.95+i*.2375,y=2.26-.34*Math.sin(i/8*Math.PI);p.push([x,y,0]);if(i&&i<8){b.rod(tone.black,x,y-.05,0,.018,.05);b.ball(0xe9dcae,x,y-.115,0,.05,{sy:1.2});}}b.pipe(tone.black,p,.011);
 b.slab(tone.plum,0,.7,-.05,1.3,.05,.56,{r:.02});for(const s of [-1,1])b.slab(tone.walnut,s*.56,0,-.05,.06,.7,.5);for(let i=0;i<5;i++)b.lathe([tone.teal,tone.pink,tone.yellow,tone.orange,tone.blue][i],-.48+i*.24,.75,-.02,[[.001,0],[.06,0],[.08,.08],[.045,.15],[.05,.18]]);
}
function porch(b:B,f:Favor){
 b.slab(tone.concrete,0,0,0,1.6,.12,.9,{r:.02});b.slab(f.color,0,.12,-.32,1.5,2.1,.12,{r:.01});b.slab(tone.blue,-.1,.12,-.245,.72,1.66,.05,{r:.01});b.ball(tone.brass,.17,.9,-.2,.032,{f:'metal'});b.box(tone.terracotta,0,2.32,-.12,1.76,.12,.76,{r:.02,rx:.12});
 b.at(.54,1.62,-.22,0,()=>{b.box(tone.black,0,0,0,.14,.3,.12,{rz:.32,r:.02});b.box(0xd9cfa8,.0,-.01,.05,.09,.2,.05,{rz:.32,r:.01});});b.rod(tone.terracotta,.56,.22,.14,.11,.2,{top:.14});b.ball(tone.leaf,.56,.46,.14,.17);
 b.at(-.98,0,.36,.2,()=>{b.rod(tone.white,0,.5,0,.03,1);b.box(tone.red,0,1.06,0,.2,.2,.38,{r:.07});b.box(tone.white,.11,1.12,.0,.01,.16,.05,{r:0});});
}
function scooter(b:B,f:Favor){
 b.slab(tone.white,-.55,0,-.1,.34,1.3,.24,{r:.06});b.box(f.color,-.55,1.0,.03,.26,.3,.02,{r:.03});b.pipe(tone.black,[[-.42,.8,.0],[-.2,.35,.12],[0,.55,.16],[.12,.9,.14]],.018);
 for(let i=0;i<2;i++)b.at(.2+i*.5,0,-.05+i*.06,.25,()=>{for(const z of [-.36,.42]){b.rod(tone.black,0,.11,z,.11,.05,{rz:half});b.rod(tone.chrome,0,.11,z,.04,.055,{rz:half,f:'metal'});}b.box(f.color,0,.2,.0,.15,.05,.7,{r:.02});b.rod(tone.coal,0,.64,.44,.018,.96,{rx:-.14});b.rod(tone.black,0,1.1,.37,.017,.42,{rz:half});b.box(tone.black,0,1.13,.38,.08,.05,.04,{r:.01});});
}
const makers:Record<Favor['kind'],(b:B,f:Favor)=>void>={cart,amp,film,shed,arcade,lights,porch,scooter};
const signs:Record<Favor['kind'],[y:number,z:number,w:number,h:number]>={cart:[.53,.376,1.16,.32],amp:[.98,.0,.8,.24],film:[.62,.02,.5,.18],shed:[1.5,.268,.98,.22],arcade:[1.78,.066,.7,.17],lights:[.42,.24,1.0,.26],porch:[1.92,-.21,.5,.18],scooter:[1.0,.045,.24,.06]};
export function makeCart(f:Favor){
 const b=new Batch();makers[f.kind](b,f);const g=b.build(),[y,z,w,h]=signs[f.kind];
 if(f.kind!=='film'){const s=lettering(f.sign,w,h,{fg:f.kind==='cart'||f.kind==='porch'?'#1b1d21':'#ffffff',bg:f.kind==='amp'||f.kind==='lights'?'#1b1d21':null,weight:800,size:.92,radius:.2});s.position.set(f.kind==='scooter'?-.55:f.kind==='porch'?-.1:0,y,z);g.add(s);}
 return g;
}
/** A white balloon with a blue exclamation point. Somebody needs you. */
export function helpSprite(){
 const c=document.createElement('canvas');c.width=160;c.height=190;const g=c.getContext('2d')!;
 g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='#ffffff';g.beginPath();g.roundRect(16,12,128,132,40);g.fill();g.beginPath();g.moveTo(62,140);g.lineTo(98,140);g.lineTo(80,176);g.fill();
 g.shadowColor='transparent';g.fillStyle='#2b7fbd';g.beginPath();g.moveTo(66,34);g.lineTo(94,34);g.lineTo(88,94);g.lineTo(72,94);g.closePath();g.fill();g.beginPath();g.arc(80,117,12,0,7);g.fill();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.center.set(.5,0);s.scale.set(.74,.88,1);s.renderOrder=7;return s;
}

/** A soft shaft of light that turns to face the camera, with a pool on the ground. */
export function beam(at:{x:number;z:number}){
 const g=new T.Group(),mat=(map:T.Texture)=>new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide});
 g.add(new T.Mesh(new T.PlaneGeometry(5.4,48).translate(0,24,0),mat(shaft??=soft((x,y)=>Math.exp(-(((x-.5)*7.5)**2))*.55*y**2.2+Math.exp(-(((x-.5)*24)**2))*.75*y**1.4))),new T.Mesh(new T.PlaneGeometry(15,15).rotateX(-half).translate(0,.3,0),mat(pool??=soft((x,y)=>Math.max(0,1-Math.hypot(x-.5,y-.5)*2)**2*.9))));
 g.position.set(at.x,0,at.z);g.visible=false;g.renderOrder=9;return g;
}
let shaft:T.Texture|null=null,pool:T.Texture|null=null;
function soft(f:(x:number,y:number)=>number){
 const w=64,h=128,d=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=Math.min(1,f((i+.5)/w,1-(j+.5)/h));d.set([150*v,205*v,255*v,255],(j*w+i)*4);}
 const t=new T.DataTexture(d,w,h);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
