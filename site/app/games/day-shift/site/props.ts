// Furniture and fixtures. Each function adds shapes to a batch in local space:
// x right, y up, z toward the viewer, standing on y 0 with its back to z 0.
import {Batch,tone} from './clay';
const half=Math.PI/2;
type B=Batch;
export const plate=(b:B,x:number,y:number,z:number,kind:'outlet'|'switch'|'old'|'gfci'='outlet')=>{
 b.box(kind==='old'?0xd9c9a3:tone.white,x,y,z+.012,.11,.17,.02,{r:.008,f:'gloss'});
 if(kind==='switch')b.box(tone.white,x,y+.01,z+.035,.022,.045,.03,{r:.006,rx:-.5});
 else for(const s of [.036,-.036]){b.box(tone.black,x-.014,y+s,z+.024,.007,.028,.004,{r:0});b.box(tone.black,x+.014,y+s,z+.024,.007,.022,.004,{r:0});}
 if(kind==='gfci'){b.box(tone.coal,x,y+.008,z+.026,.04,.012,.006,{r:0});b.box(tone.blue,x,y-.009,z+.026,.04,.012,.006,{r:0});}
};
export const panelBox=(b:B,x:number,y:number,z:number,open=false,s=1)=>b.at(x,y,z,0,()=>{
 b.box(tone.steel,0,0,.05,.42,.74,.1,{r:.015});b.box(0x9aa3ad,0,0,.105,.38,.70,.012,{r:.01});
 if(open){b.box(tone.coal,0,-.04,.115,.24,.46,.01,{r:.01});for(let i=0;i<7;i++)for(const k of [-.055,.055])b.box(0x3a3f47,k,.13-i*.055,.125,.095,.042,.02,{r:.005});b.box(0x9aa3ad,-.40,0,.24,.02,.70,.36,{r:.01,ry:.35});b.box(tone.white,-.385,.02,.24,.004,.42,.22,{r:0,ry:.35});}
 else{b.box(tone.coal,.14,0,.115,.02,.06,.01,{r:.004});b.box(tone.white,0,.24,.114,.18,.06,.004,{r:0});}
 b.rod(tone.steel,.08,.72,.05,.022,.72);b.rod(tone.steel,-.08,.72,.05,.022,.72);
},s);
export const door=(b:B,x:number,z:number,ry:number,c:number=tone.walnut,open=0)=>b.at(x,0,z,ry,()=>{
 for(const s of [-.5,.5])b.slab(tone.white,s*1.04,0,0,.09,2.12,.12);b.box(tone.white,0,2.12,0,1.13,.09,.12);
 b.at(-.47,0,0,-open,()=>{b.slab(c,.47,0,0,.93,2.07,.05,{r:.01});for(const y of [.55,1.45])b.box(c,.47,y,.026,.62,.66,.012,{r:.02,s:.86});b.ball(tone.brass,.86,1.0,.06,.035,{f:'metal'});});
});
export const windowPane=(b:B,x:number,y:number,z:number,w=1.3,h=1.1,ry=0,sky:number=tone.sky)=>b.at(x,y,z,ry,()=>{
 b.box(tone.white,0,0,.01,w+.16,h+.16,.06,{r:.015});b.box(sky,0,0,.035,w,h,.02,{r:0,f:'glow'});b.box(0xd8eef7,w*.12,h*.1,.048,w*.5,.05,.002,{r:0,f:'glow',rz:.5});
 b.box(tone.white,0,0,.05,.05,h,.03,{r:.005});b.box(tone.white,0,0,.05,w,.05,.03,{r:.005});b.box(tone.white,0,-h/2-.09,.07,w+.26,.05,.16,{r:.015});
});
export const picture=(b:B,x:number,y:number,z:number,w:number,h:number,c:number,ry=0,frame:number=tone.walnut)=>b.at(x,y,z,ry,()=>{b.box(frame,0,0,.015,w,h,.03,{r:.008});b.box(tone.paper,0,0,.032,w-.06,h-.06,.004,{r:0});b.box(c,0,-.0,.036,w-.14,h-.14,.004,{r:0});b.ball(tone.white,w*.12,h*.1,.036,Math.min(w,h)*.12,{sz:.05});});
/** Nana Dot's late husband. The tape is black. You are relieved. */
export const harold=(b:B,x:number,y:number,z:number,ry=0)=>b.at(x,y,z,ry,()=>{
 b.box(tone.brass,0,0,.015,.66,.84,.03,{r:.01,f:'metal'});b.box(tone.paper,0,0,.033,.58,.76,.004,{r:0});b.box(0x8fb0c0,0,0,.037,.5,.68,.004,{r:0});
 b.ball(0x5d4a63,0,-.3,.036,.24,{sy:.78,sz:.1});b.box(0xf4f2ee,0,-.19,.062,.07,.1,.006,{r:.01});b.box(0xb23a34,0,-.23,.067,.03,.13,.004,{r:.006});
 b.ball(0xe2b08f,0,.03,.04,.14,{sy:1.18,sz:.24});for(const s of [-1,1]){b.ball(0xf4f2ee,s*.128,.05,.044,.052,{sy:1.2,sz:.3});b.ring(tone.black,s*.05,.052,.079,.036,.006);b.ball(tone.black,s*.05,.05,.077,.009,{sz:.4});}
 b.box(tone.black,0,.055,.08,.03,.007,.005,{r:0});b.ball(0xd99f7e,0,.012,.074,.024,{sz:.5});for(const s of [-1,1])b.ball(0xf4f2ee,s*.03,-.03,.077,.04,{sy:.42,sz:.3});
 b.ring(tone.black,.15,-.2,.075,.062,.03);b.ball(0xe2b08f,.19,-.27,.078,.042,{sz:.5});
});
export const plant=(b:B,x:number,z:number,s=1,pot:number=tone.terracotta)=>b.at(x,0,z,x*3,()=>{
 b.lathe(pot,0,0,0,[[.001,0],[.13,0],[.18,.26],[.2,.27],[.2,.31],[.16,.31]]);b.rod(0x4a3324,0,.29,0,.155,.03);
 for(let i=0;i<9;i++){const a=i*2.4,l=.34+.12*((i*7)%3)/2;b.add(leaf(l,.11),i%2?tone.leaf:0x3f8a4c,Math.sin(a)*.05,.34,Math.cos(a)*.05,{ry:a,rx:.55+.25*((i*5)%3)/2});}
},s);
import * as T from 'three';
const leaf=(l:number,w:number)=>{const g=new T.SphereGeometry(1,8,6);g.scale(w,l/2,.018);g.translate(0,l/2,0);return g;};
export const rug=(b:B,x:number,z:number,w:number,d:number,c:number,c2:number=tone.cream)=>{b.slab(c,x,.0,z,w,.018,d,{r:.008});b.slab(c2,x,.006,z,w-.22,.016,d-.22,{r:.006});b.slab(c,x,.012,z,w-.34,.013,d-.34,{r:.005});};
export const box3=(b:B,x:number,y:number,z:number,w=.42,h=.34,d=.36,ry=0,c=0xc79a63)=>b.at(x,y,z,ry,()=>{b.slab(c,0,0,0,w,h,d,{r:.012});b.slab(0xe5cfa0,0,h-.002,0,.07,.006,d+.004,{r:0});b.box(0xe5cfa0,0,h-.05,d/2+.001,.07,.1,.004,{r:0});});
export const shelf=(b:B,x:number,z:number,ry=0,rows=4,w=1.4)=>b.at(x,0,z,ry,()=>{
 for(const s of [-1,1])for(const k of [.04,.4])b.slab(tone.steel,s*w/2,0,k,.05,rows*.48+.1,.05,{r:.01});
 for(let i=0;i<rows;i++){const y=.12+i*.48;b.slab(tone.oak,0,y,.22,w+.04,.035,.44,{r:.01});
  for(let k=0;k<3;k++){const q=(i*3+k*5)%7,X=-w/3+k*w/3;if(q<3)box3(b,X,y+.035,.22,.32,.2+.05*(q%2),.3,.1*(q-1),[0xc79a63,0x2b7fbd,0xd8a86a][q]);else if(q===3)b.ring([tone.yellow,tone.orange][k%2],X,y+.05,.22,.12,.04,{rx:half});else if(q===4){b.rod(tone.blue,X,y+.13,.2,.08,.19,{f:'gloss'});b.rod(tone.red,X+.17,y+.12,.24,.07,.17,{f:'gloss'});}else if(q===5)b.slab(tone.red,X,y+.035,.22,.36,.18,.24,{r:.03,f:'gloss'});}}
});
export const workbench=(b:B,x:number,z:number,w=2.3)=>b.at(x,0,z,0,()=>{
 b.slab(tone.oak,0,.86,.36,w,.08,.72,{r:.02});for(const s of [-1,1])for(const k of [.1,.62])b.slab(tone.walnut,s*(w/2-.09),0,k,.1,.87,.1,{r:.012});b.slab(tone.oak,0,.28,.36,w-.16,.045,.6,{r:.012});
 b.slab(tone.red,-w/2+.42,.32,.36,.55,.34,.38,{r:.04,f:'gloss'});box3(b,w/2-.5,.32,.36,.5,.32,.4,.08);
 b.at(w/2-.32,.94,.42,.2,()=>{b.slab(tone.steel,0,0,0,.2,.05,.2,{f:'metal'});b.slab(tone.blue,0,.05,0,.12,.13,.22,{r:.02});b.slab(tone.steel,0,.14,.1,.2,.1,.05,{f:'metal'});b.slab(tone.steel,0,.14,.02,.2,.1,.05,{f:'metal'});});
});
export const pegboard=(b:B,x:number,y:number,z:number,w=1.9,h=.95)=>b.at(x,y,z,0,()=>{
 b.box(0xc99c6a,0,0,.015,w,h,.03,{r:.01});for(let i=0;i<13;i++)for(let j=0;j<6;j++)b.box(0x7d5836,-w/2+.12+i*(w-.24)/12,-h/2+.12+j*(h-.24)/5,.031,.014,.014,.002,{r:0});
 const t=(X:number,k:number)=>b.at(X,0,.055,0,()=>{
  if(k===0){b.rod(tone.wood,0,-.1,0,.02,.36);b.box(tone.steel,0,.11,0,.2,.07,.05,{f:'metal'});}else if(k===1){b.box(tone.silver,0,.02,0,.05,.4,.015,{f:'metal',r:.005});b.rod(tone.orange,0,-.24,0,.025,.14);}
  else if(k===2){for(const s of [-1,1])b.pipe(tone.red,[[s*.02,.06,0],[s*.05,-.06,0],[s*.045,-.24,0]],.017,{f:'gloss'});b.box(tone.steel,0,.11,0,.06,.12,.03,{f:'metal'});}
  else if(k===3){b.rod(tone.silver,0,.06,0,.01,.24,{f:'metal'});b.rod(tone.blue,0,-.12,0,.026,.16,{f:'gloss'});}else if(k===4)b.ring(tone.yellow,0,0,.01,.13,.035);else{b.box(tone.silver,0,.0,0,.09,.42,.02,{f:'metal',rz:.0,r:.02});b.ring(tone.silver,0,.22,0,.05,.02,{f:'metal'});}});
 [-.78,-.5,-.24,.02,.3,.62].forEach((X,i)=>t(X*w/1.9,i));
});
export const fridge=(b:B,x:number,z:number,h=1.75,c:number=tone.white,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(c,0,.03,.33,.72,h,.66,{r:.05,f:'gloss'});b.box(tone.coal,0,h*.66,.662,.66,.012,.006,{r:0});for(const y of [h*.56,h*.8])b.box(tone.chrome,-.27,y,.69,.03,h*.14,.04,{f:'metal'});});
export const washer=(b:B,x:number,z:number,dry=false)=>b.at(x,0,z,0,()=>{b.slab(tone.white,0,0,.34,.7,.92,.66,{r:.04,f:'gloss'});b.box(0xdfe3e6,0,.82,.675,.64,.12,.01,{r:.01});b.ring(tone.chrome,0,.42,.675,.21,.028,{f:'metal'});b.rod(dry?0x55483a:0x5f8fa8,0,.42,.672,.19,.012,{rx:half,f:'gloss'});for(let i=0;i<3;i++)b.rod(i?tone.coal:tone.blue,.12+i*.07,.82,.684,.018,.012,{rx:half});});
export const vanity=(b:B,x:number,z:number,w=1.5,c:number=tone.teal)=>b.at(x,0,z,0,()=>{
 b.slab(c,0,.08,.27,w,.72,.5,{r:.02});b.slab(tone.white,0,.8,.28,w+.06,.055,.56,{r:.02,f:'gloss'});b.lathe(tone.white,-.1,.80,.28,[[.001,.012],[.15,.02],[.2,.07],[.215,.07]],{f:'gloss'});
 b.pipe(tone.chrome,[[-.1,.85,.08],[-.1,1.06,.08],[-.1,1.1,.17],[-.1,1.04,.24]],.016,{f:'metal'});for(const s of [-1,1]){b.box(c,s*w*.25,.44,.525,w*.46,.62,.012,{r:.01,s:1.1});b.ball(tone.brass,s*.07,.5,.54,.02,{f:'metal'});b.rod(tone.white,-.1+s*.1,.87,.08,.018,.04);}
 b.rod(tone.pink,w/2-.16,.93,.2,.045,.14);b.box(0xf0d9b0,w/2-.32,.87,.34,.12,.035,.08);
});
export const toilet=(b:B,x:number,z:number,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(tone.white,0,.36,.1,.42,.42,.18,{r:.05,f:'gloss'});b.lathe(tone.white,0,0,.42,[[.13,0],[.12,.2],[.2,.36],[.21,.4],[.001,.4]],{f:'gloss'});b.rod(tone.white,0,.42,.42,.215,.035,{f:'gloss'});b.box(tone.chrome,.13,.7,.2,.06,.02,.03,{f:'metal'});});
export const tub=(b:B,x:number,z:number,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(tone.white,0,0,.38,1.6,.5,.76,{r:.12,f:'gloss'});b.box(0x9ed4e0,0,.485,.38,1.36,.04,.52,{r:.14,f:'gloss'});for(let i=0;i<7;i++)b.ball(tone.white,-.5+i*.14,.52,.3+.12*((i*3)%3),.055+.02*(i%3));});
export const counter=(b:B,x:number,z:number,w:number,c:number=tone.sage,top:number=tone.oak,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(tone.coal,0,0,.3,w-.04,.09,.5,{r:0});b.slab(c,0,.09,.3,w,.78,.58,{r:.012});b.slab(top,0,.87,.31,w+.04,.05,.66,{r:.015});const n=Math.max(1,Math.round(w/.55));for(let i=0;i<n;i++){const X=-w/2+(i+.5)*w/n;b.box(c,X,.47,.595,w/n-.035,.7,.014,{r:.008,s:1.08});b.box(tone.brass,X+(i%2?-1:1)*(w/n*.36),.72,.612,.016,.12,.018,{f:'metal'});}});
export const stove=(b:B,x:number,z:number)=>b.at(x,0,z,0,()=>{b.slab(tone.chrome,0,0,.32,.74,.9,.62,{r:.02,f:'metal'});b.box(tone.black,0,.42,.635,.56,.42,.01,{r:.02,f:'gloss'});b.box(tone.coal,0,.905,.32,.7,.02,.56,{r:0});for(const X of [-.17,.17])for(const Z of [.2,.44])b.ring(tone.black,X,.925,Z,.09,.014,{rx:half});for(let i=0;i<4;i++)b.rod(tone.black,-.24+i*.16,.78,.64,.028,.03,{rx:half});b.box(tone.chrome,0,.68,.665,.56,.025,.03,{f:'metal'});b.rod(tone.red,.17,1.0,.2,.13,.15,{f:'gloss'});b.box(tone.black,.36,1.02,.2,.2,.02,.03);});
export const stool=(b:B,x:number,z:number,c:number=tone.red)=>b.at(x,0,z,0,()=>{b.rod(c,0,.66,0,.19,.08,{f:'gloss'});b.rod(tone.chrome,0,.33,0,.03,.62,{f:'metal'});b.rod(tone.chrome,0,.02,0,.17,.03,{f:'metal'});b.ring(tone.chrome,0,.24,0,.13,.012,{rx:half,f:'metal'});});
export const table=(b:B,x:number,z:number,c:number=tone.white,r=.42)=>b.at(x,0,z,0,()=>{b.rod(c,0,.74,0,r,.04,{f:'gloss'});b.rod(tone.coal,0,.37,0,.035,.72);b.rod(tone.coal,0,.02,0,.24,.03);});
export const sofa=(b:B,x:number,z:number,w=1.9,c:number=tone.blue,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(c,0,.1,.42,w,.32,.84,{r:.09});b.slab(c,0,.3,.12,w,.52,.24,{r:.1});for(const s of [-1,1])b.slab(c,s*(w/2-.1),.1,.42,.22,.52,.84,{r:.09});for(const s of [-1,1])b.slab(c,s*w*.2,.4,.5,w*.38,.13,.62,{r:.06,s:1.14});for(const s of [-1,1])for(const k of [.1,.74])b.slab(tone.walnut,s*(w/2-.12),0,k,.06,.12,.06);b.box(tone.yellow,-w*.28,.62,.36,.36,.34,.13,{r:.06,rz:.2,rx:-.25});});
export const tv=(b:B,x:number,z:number,ry=0,c:number=0x7fb6d6)=>b.at(x,0,z,ry,()=>{b.slab(tone.walnut,0,0,.2,1.5,.42,.4,{r:.02});b.box(tone.black,0,.88,.18,1.3,.76,.06,{r:.02});b.box(c,0,.88,.213,1.2,.66,.004,{r:0,f:'glow'});b.slab(tone.black,0,.42,.2,.4,.09,.2);});
export const floorLamp=(b:B,x:number,z:number,c:number=tone.cream)=>b.at(x,0,z,0,()=>{b.rod(tone.brass,0,.02,0,.16,.04,{f:'metal'});b.rod(tone.brass,0,.78,0,.016,1.5,{f:'metal'});b.rod(c,0,1.58,0,.24,.3,{top:.15});});
export const ladder=(b:B,x:number,z:number,ry=0,h=1.9)=>b.at(x,0,z,ry,()=>{for(const s of [-1,1]){b.box(tone.orange,s*.24,h/2,.12,.05,h,.06,{rx:-.13,r:.01});b.box(tone.orange,s*.24,h/2,-.18,.04,h,.05,{rx:.13,r:.01});}for(let i=0;i<6;i++)b.box(tone.silver,0,.22+i*.3,.24-i*.04,.46,.03,.08,{f:'metal'});b.box(tone.orange,0,h,-.03,.5,.05,.22);});
export const trash=(b:B,x:number,z:number,c:number=0x3f7f5b)=>b.at(x,0,z,0,()=>{b.rod(c,0,.32,0,.2,.64,{top:.24});b.rod(c,0,.66,0,.26,.05);b.box(tone.coal,0,.7,0,.12,.03,.04);});
export const radio=(b:B,x:number,y:number,z:number,ry=0)=>b.at(x,y,z,ry,()=>{b.slab(tone.red,0,0,0,.34,.2,.13,{r:.03,f:'gloss'});for(const s of [-1,1])b.rod(tone.coal,s*.095,.1,.067,.055,.012,{rx:half});b.box(tone.cream,0,.15,.067,.1,.03,.004,{r:0});b.box(tone.chrome,.13,.3,0,.008,.3,.008,{f:'metal',rz:-.4,r:0});b.box(tone.red,0,.23,0,.24,.02,.03);});
export const strips=(b:B,x:number,y:number,z:number)=>b.at(x,y,z,0,()=>{for(let i=0;i<3;i++){b.box(tone.white,i*.46-.46,.03,i*.05,.38,.045,.07,{r:.015,ry:.15*(i-1)});for(let k=0;k<5;k++)b.box(tone.black,i*.46-.6+k*.065,.055,i*.05+.0,.012,.004,.03,{r:0});b.box(0xff6a4a,i*.46-.3,.056,i*.05,.02,.006,.03,{r:0,f:'glow'});b.pipe(tone.black,[[i*.46-.65,.03,i*.05],[i*.46-.78,.05,i*.05+.1],[i*.46-.74,.03,i*.05-.05]],.011);}b.pipe(tone.orange,[[-1.1,.02,.0],[-1.3,.02,.3],[-1.0,.02,.45],[-.5,.02,.35],[.3,.02,.5],[.9,.02,.3]],.014);});
export const tapeBlob=(b:B,x:number,y:number,z:number,r=.09)=>{b.ball(tone.pink,x,y,z,r,{sx:1.35,sy:.9,f:'gloss'});for(let i=0;i<3;i++)b.ring(0xe06d9f,x+(i-1)*r*.6,y,z,r*.86,r*.12,{ry:half,f:'gloss'});};
export const car=(b:B,x:number,z:number,ry=0,c:number=tone.blue)=>b.at(x,0,z,ry,()=>{b.box(c,0,.5,0,1.74,.5,3.9,{r:.2,f:'gloss'});b.box(0x22303a,0,.93,-.2,1.46,.46,2.0,{r:.2,f:'gloss'});b.box(c,0,1.16,-.22,1.34,.05,1.6,{r:.02,f:'gloss'});for(const s of [-1,1])for(const k of [-1.2,1.2]){b.rod(tone.black,s*.82,.32,k,.32,.2,{rz:half});b.rod(tone.silver,s*.925,.32,k,.19,.02,{rz:half,f:'metal'});}for(const s of [-1,1]){b.box(tone.white,s*.62,.56,1.93,.34,.12,.06,{r:.03,f:'glow'});b.box(0xd83a30,s*.62,.6,-1.93,.34,.12,.06,{r:.03,f:'glow'});}});
export const tree=(b:B,x:number,z:number,s=1)=>b.at(x,0,z,x,()=>{b.rod(0x7a5236,0,.7,0,.11,1.4,{top:.08});for(const [X,Y,Z,r] of [[0,1.8,0,.62],[.4,1.6,.1,.42],[-.4,1.65,-.05,.44],[.1,2.2,-.1,.42]] as const)b.ball(tone.leaf,X,Y,Z,r,{sy:.86});},s);
export const fence=(b:B,x:number,z:number,w:number,ry=0,c=0xd9b98a)=>b.at(x,0,z,ry,()=>{const n=Math.round(w/.24);for(let i=0;i<n;i++)b.slab(c,-w/2+(i+.5)*w/n,0,0,w/n-.025,1.5+.02*(i%3),.04,{r:.008,s:.94+.04*(i%3)});for(const y of [.35,1.2])b.box(c,0,y,-.04,w,.08,.05,{r:.01,s:.85});});
export const flamingo=(b:B,x:number,z:number)=>b.at(x,0,z,.7,()=>{for(const s of [-1,1])b.rod(tone.coal,s*.03,.22,0,.008,.44);b.ball(tone.pink,0,.55,0,.15,{sx:.7,sy:.75,sz:1.25,f:'gloss'});b.pipe(tone.pink,[[0,.6,.13],[0,.78,.26],[0,.95,.16],[0,1.0,.24]],.032,{f:'gloss'});b.box(tone.black,0,.985,.31,.02,.03,.07,{rx:.5});});
export const gnome=(b:B,x:number,z:number)=>b.at(x,0,z,.2,()=>{b.lathe(tone.blue,0,0,0,[[.001,0],[.12,0],[.13,.1],[.08,.26],[.001,.27]],{f:'gloss'});b.ball(0xf0c49c,0,.3,.01,.075);b.lathe(tone.red,0,.33,-.01,[[.085,0],[.05,.1],[.001,.24]],{f:'gloss'});b.ball(tone.white,0,.25,.05,.07,{sy:1.1,sz:.7});b.ball(0xe8a27c,0,.3,.085,.02);b.pipe(tone.orange,[[.1,.16,.06],[.17,.1,.1],[.2,.02,.04],[.32,.015,.12]],.009);});
/** A parrot with opinions. Faces +z, feet at zero. */
export const parrot=(b:B)=>{
 b.ball(0x3a9a5b,0,.13,0,.075,{sy:1.45,sz:1.05,f:'gloss'});b.ball(0xf4c430,0,.11,.032,.055,{sy:1.35,f:'gloss'});b.ball(0xd8433b,0,.265,.012,.062,{f:'gloss'});
 for(const s of [-1,1]){b.ball(0x2b7fbd,s*.068,.13,-.012,.045,{sx:.42,sy:1.7,sz:1.15,f:'gloss'});b.ball(tone.white,s*.034,.283,.052,.021);b.ball(tone.black,s*.037,.284,.069,.010);b.rod(0x8b7a5a,s*.026,.015,.01,.008,.05);}
 b.ball(tone.coal,0,.252,.078,.026,{sy:1.15,sz:1.1});b.box(0x2b7fbd,0,.0,-.10,.05,.2,.02,{rx:.5,r:.008});b.box(0xd8433b,0,-.02,-.115,.026,.22,.02,{rx:.5,r:.008});
 for(let i=0;i<3;i++)b.ball(0xf4c430,0,.33+i*.012,.0-i*.02,.016,{sy:1.6});
};
export const perch=(b:B)=>{b.rod(tone.walnut,0,.02,0,.2,.04);b.rod(tone.brass,0,.62,0,.016,1.2,{f:'metal'});b.rod(tone.wood,0,1.22,0,.02,.5,{rz:half});b.rod(tone.cream,.2,1.27,0,.035,.05,{top:.045});};
export const cat=(b:B,x:number,y:number,z:number,ry=0,c=0x3b3a40)=>b.at(x,y,z,ry,()=>{b.ball(c,0,.12,0,.13,{sx:1,sy:.85,sz:1.35});b.ball(c,0,.28,.14,.085);for(const s of [-1,1]){b.add(new T.ConeGeometry(.032,.06,6),c,s*.045,.365,.13);b.ball(0xf4d24a,s*.032,.29,.215,.013,{f:'glow'});b.ball(c,s*.06,.03,.13,.035);}b.pipe(c,[[0,.1,-.16],[.12,.06,-.26],[.2,.12,-.18],[.22,.22,-.12]],.024);b.box(tone.blue,0,.215,.13,.13,.02,.13,{r:.01});});
export const quarterPipe=(b:B,x:number,z:number,ry=0)=>b.at(x,0,z,ry,()=>{for(let i=0;i<9;i++){const a=i/9*half*.92,a2=(i+1)/9*half*.92,R=1.5,y=R-R*Math.cos((a+a2)/2),k=R*Math.sin((a+a2)/2);b.box(tone.oak,0,y+.0,.95-k,1.9,.03,R*(a2-a)*1.08,{rx:(a+a2)/2,r:0,s:.95+.05*(i%2)});}b.slab(tone.walnut,0,1.25,-.78,1.9,.05,.34);b.pipe(tone.chrome,[[-.95,1.3,-.62],[0,1.3,-.62],[.95,1.3,-.62]],.03,{f:'metal'});for(const s of [-1,1])b.slab(tone.walnut,s*.95,0,-.2,.05,.9,1.3);});
export const espresso=(b:B,x:number,y:number,z:number)=>b.at(x,y,z,0,()=>{b.slab(tone.chrome,0,0,0,.42,.36,.3,{r:.03,f:'metal'});b.slab(tone.red,0,.36,0,.44,.05,.32,{r:.02,f:'gloss'});b.box(tone.black,0,.14,.155,.32,.14,.01,{r:.01});b.rod(tone.black,0,.25,.19,.03,.08);b.rod(tone.black,0,.22,.26,.015,.16,{rx:half});b.rod(tone.white,-.02,.05,.2,.035,.06);});
export const desk=(b:B,x:number,z:number,ry=0)=>b.at(x,0,z,ry,()=>{b.slab(tone.white,0,.7,.34,1.4,.05,.68,{r:.015});for(const s of [-1,1])b.slab(tone.coal,s*.64,0,.34,.05,.7,.6,{r:.01});b.box(tone.black,-.1,1.04,.2,.66,.42,.035,{r:.015});b.box(0xcfe6f4,-.1,1.04,.22,.6,.36,.004,{r:0,f:'glow'});b.slab(tone.black,-.1,.75,.2,.2,.1,.12);b.slab(tone.white,-.1,.75,.48,.42,.02,.14,{r:.008});b.slab(tone.blue,.48,.75,.36,.26,.03,.34,{r:.008,ry:.2});b.rod(tone.white,.36,.8,.12,.04,.1);});
export const lockerBox=(b:B,x:number,z:number,ry=0)=>b.at(x,0,z,ry,()=>{for(let i=0;i<3;i++){b.slab(tone.blue,-.42+i*.42,.04,.22,.4,1.8,.42,{r:.015,f:'gloss',s:i===1?1.1:.95});for(let k=0;k<4;k++)b.box(tone.deep,-.42+i*.42,1.62-k*.05,.435,.22,.014,.004,{r:0});b.box(tone.chrome,-.3+i*.42,.95,.44,.03,.1,.02,{f:'metal'});}});
