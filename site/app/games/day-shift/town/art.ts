// Everything in the city that somebody painted: shop signs, apartment names, street signs,
// billboards and murals. One sheet, drawn on the device.
import * as T from 'three';
import {drawLogo} from '../brand';
import {roads} from '../cityMap';

export type Panel=[number,number,number,number];
const SIZE=2048,shopList:[string,number,number,number][]=[
 ['DONUT DISTRICT',0xf7a8b8,0x5a2a2a,0],['TACOS EL SOL',0xffc62e,0xb3261e,1],['LUCKY LAUNDRY',0xe9f3f6,0x1f5f8b,2],['VINYL CHAPEL',0x1f2024,0xf2c14e,3],
 ['PALMA FLOWERS',0xf4f0e2,0x2f6b3f,4],['SUNSET LIQUOR',0xb3261e,0xffe9b8,1],['NOODLE HOUR',0xfaf3e3,0xc0352b,2],['BOBA BLVD',0x7a4d86,0xffffff,0],
 ['GUITAR HOSPITAL',0x2a2d33,0xffffff,3],['SMOG CHECK',0xffffff,0x1c7a3e,1],['PAN DULCE',0xe07a5f,0xfff4dc,4],['NAILS BY NANCY',0xfce4ec,0xb0235f,4],
 ['THRIFT ODYSSEY',0x2f7f86,0xfff1cf,0],['SKATE OR BAKE',0x1d1f22,0xff7a3c,3],['PLANT PARENTS',0x2f5d43,0xf1ead2,4],['LA BOTANICA',0x5a2d5c,0xffd66b,4],
 ['MIDNIGHT BOOKS',0x18233a,0xf1e4c4,2],['CAR WASH',0x2b7fbd,0xffffff,1],['PIZZA DIVISION',0xc0352b,0xffffff,0],['BARBER SHOP',0xf4f0e6,0x23262b,2],
 ['24 HR COFFEE',0x3b2a20,0xffe3b0,1],['PAWN AND KEYS',0xffd23f,0x1d1f22,1],['KARATE',0xffffff,0xb3261e,3],['MARKET',0x2d6a4f,0xffffff,0]];
const nameList:[string,number][]=[['The Capri',0x1f5f6b],['Casa Luna',0x7c3b2f],['Sunset Palms',0xc25a2c],['The Starlite',0x2b3a55],['Lanai Gardens',0x2f6b4f],['Royal Palms',0x5a2d5c],['Tiki Isle',0x8a4a24],['The Algiers',0x23262b],['Silver Lanai',0x4a5a66],['Echo Manor',0x9b3f3f]];
const spot=(x:number,y:number,w:number,h:number):Panel=>[(x+3)/SIZE,1-(y+h-3)/SIZE,(x+w-3)/SIZE,1-(y+3)/SIZE];
const lay=(n:number,across:number,w:number,h:number,top:number)=>Array.from({length:n},(_,i)=>[i%across*w,top+Math.floor(i/across)*h,w,h] as const);
const spots={shops:lay(shopList.length,4,512,102,0),streets:lay(roads.length,6,341,85,612),names:lay(nameList.length,5,409,102,1130),boards:lay(4,4,512,256,1338),murals:lay(4,4,512,384,1600)};
const panels=(k:keyof typeof spots)=>spots[k].map(s=>spot(...s));
/** Every work van in California has to carry its license number. */
const plate=[0,1984,512,62] as const;
export const art={van:spot(...plate),shops:panels('shops'),streets:panels('streets'),names:panels('names'),boards:panels('boards'),murals:panels('murals')};

export function paintArt(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const c=canvas.getContext('2d')!,css=(n:number)=>'#'+n.toString(16).padStart(6,'0');
 const inside=(s:readonly [number,number,number,number],f:(w:number,h:number)=>void)=>{c.save();c.beginPath();c.rect(...s);c.clip();c.translate(s[0],s[1]);f(s[2],s[3]);c.restore();};
 const bold='"Barlow Condensed","Arial Narrow",Arial,sans-serif',plain='Manrope,Arial,sans-serif',script='"Snell Roundhand","Dancing Script","Brush Script MT",cursive',serif='Georgia,"Times New Roman",serif';
 const say=(t:string,x:number,y:number,most:number,font:string,col:string)=>{c.font=font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width;c.save();c.translate(x,y);if(w>most)c.scale(most/w,1);c.fillText(t,0,0);c.restore();};
 shopList.forEach(([t,bg,fg,style],i)=>inside(spots.shops[i],(w,h)=>{
  c.fillStyle=css(bg);c.fillRect(0,0,w,h);const f=css(fg);
  const fonts=['900 66px '+plain,'700 80px '+bold,'700 62px '+serif,'italic 900 70px '+bold,'700 76px '+script];
  if(style===1){c.fillStyle=f;c.fillRect(0,0,w,9);c.fillRect(0,h-9,w,9);}if(style===2){c.strokeStyle=f;c.lineWidth=4;c.strokeRect(10,10,w-20,h-20);}if(style===0){c.strokeStyle=f;c.lineWidth=6;c.beginPath();c.roundRect?.(9,9,w-18,h-18,28);c.stroke();}
  if(style===3){c.fillStyle=f;c.beginPath();c.moveTo(0,h);c.lineTo(52,h);c.lineTo(20,0);c.lineTo(0,0);c.fill();}
  say(t,w/2+(style===3?14:0),h/2+4,w-(style===3?120:62),fonts[style],f);
 }));
 roads.forEach((r,i)=>inside(spots.streets[i],(w,h)=>{c.fillStyle='#1d5fa8';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);say(r.name,w/2,h/2+3,w-34,'700 52px '+bold,'#fff');}));
 nameList.forEach(([t,col],i)=>inside(spots.names[i],(w,h)=>{c.fillStyle='#f3ead6';c.fillRect(0,0,w,h);say(t,w/2,h/2+4,w-30,'700 74px '+script,css(col));}));
 inside(spots.boards[0],(w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);drawLogo(c,w*.08,h*.08,w*.84,h*.56);c.fillStyle='#000';c.fillRect(0,h*.74,w,h*.26);say('ELECTRICAL CONTRACTOR   (323) 642-8509',w/2,h*.875,w*.9,'700 40px '+bold,'#fff');});
 inside(spots.boards[1],(w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ff5fa2');g.addColorStop(1,'#ff9ac4');c.fillStyle=g;c.fillRect(0,0,w,h);say('LIGHTNING LARRY',w/2,h*.33,w*.9,'italic 900 92px '+bold,'#ffe94a');say('HALF PRICE. DOUBLE SPARKS.',w/2,h*.66,w*.86,'700 50px '+bold,'#fff');say('unlicensed and unbothered',w/2,h*.86,w*.7,'italic 700 28px '+serif,'#7a1040');});
 inside(spots.boards[2],(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#241a46');g.addColorStop(.7,'#c2456b');g.addColorStop(1,'#f39a4a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#140f26';for(let i=0;i<26;i++){const q=30+Math.abs(Math.sin(i*7.3))*78;c.fillRect(i*20,h-q,17,q);}say('NIGHT SHIFT LA',w/2,h*.34,w*.88,'900 92px '+bold,'#fff');say('THE LIGHTS ARE OUT. YOU ARE UP.',w/2,h*.60,w*.8,'700 34px '+bold,'#ffd98a');});
 inside(spots.boards[3],(w,h)=>{c.fillStyle='#ffd400';c.fillRect(0,0,w,h);c.fillStyle='#14181f';c.fillRect(0,h*.70,w,h*.30);say('SLIPPED ON A TACO?',w/2,h*.24,w*.9,'900 74px '+bold,'#14181f');say('IT WASN’T YOUR FAULT.',w/2,h*.52,w*.8,'900 50px '+bold,'#c0261c');say('CALL CHIP. HE WON’T PICK UP.',w/2,h*.855,w*.9,'700 42px '+bold,'#fff');});
 // Four murals. Los Angeles does not like an empty wall.
 const palm=(x:number,y:number,k:number,col:string)=>{c.strokeStyle=c.fillStyle=col;c.lineWidth=7*k;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+16*k,y-90*k,x+6*k,y-180*k);c.stroke();for(let i=0;i<9;i++){const a=-Math.PI*(i/8)*1.16+.25;c.lineWidth=11*k;c.beginPath();c.moveTo(x+6*k,y-180*k);c.quadraticCurveTo(x+6*k+Math.cos(a)*42*k,y-180*k+Math.sin(a)*48*k-10*k,x+6*k+Math.cos(a)*78*k,y-180*k+Math.sin(a)*46*k+26*k);c.stroke();}};
 inside(spots.murals[0],(w,h)=>{['#2b2350','#5a2a68','#a8396e','#e2615a','#f79a4b','#ffd071'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*h/6,w,h/6+1);});c.fillStyle='#fff0b8';c.beginPath();c.arc(w*.5,h*.70,86,0,7);c.fill();for(let i=0;i<4;i++){c.fillStyle='#e2615a';c.fillRect(w*.5-90,h*.66+i*20,180,6+i*2);}for(const [x,k] of [[70,1.5],[150,1.1],[380,1.2],[452,1.6]])palm(x,h,k,'#1c1838');});
 inside(spots.murals[1],(w,h)=>{c.fillStyle='#2f8f9d';c.fillRect(0,0,w,h);for(const s of [-1,1])for(let i=0;i<11;i++)for(let j=0;j<3;j++){const a=-1.15+i*.17,l=(150-j*42)*(1-.028*i);c.strokeStyle=['#ffffff','#ffd7a8','#ff9f8a'][j];c.lineWidth=15-j*2;c.lineCap='round';c.beginPath();c.moveTo(w/2+s*22,h*.42+i*9);c.quadraticCurveTo(w/2+s*(40+l*.6),h*.42+i*9+Math.sin(a)*l*.9,w/2+s*(30+l*Math.cos(a)*1.15),h*.44+i*12+Math.sin(a)*l);c.stroke();}});
 inside(spots.murals[2],(w,h)=>{c.fillStyle='#f3d9b1';c.fillRect(0,0,w,h);let q=5;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<15;i++){const x=r()*w,y=r()*h,s=36+r()*56,cols=['#e4572e','#17a398','#f3a712','#a8c686','#669bbc','#d1495b'];c.fillStyle=cols[i%6];for(let k=0;k<7;k++){const a=k*.8976;c.beginPath();c.ellipse(x+Math.cos(a)*s*.62,y+Math.sin(a)*s*.62,s*.5,s*.27,a,0,7);c.fill();}c.fillStyle='#fff4d6';c.beginPath();c.arc(x,y,s*.26,0,7);c.fill();}});
 inside(spots.murals[3],(w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1d6fa5');g.addColorStop(.5,'#59b9c4');g.addColorStop(1,'#f7c59f');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#ffffff55';c.lineWidth=16;for(let i=0;i<9;i++){c.beginPath();c.arc(w*.5,h*1.1,70+i*46,Math.PI,0);c.stroke();}say('LOS',w/2,h*.32,w*.8,'900 150px '+bold,'#fff');say('ANGELES',w/2,h*.68,w*.9,'900 150px '+bold,'#12233a');});
 inside(plate,(w,h)=>{c.fillStyle='#f6f6f4';c.fillRect(0,0,w,h);say('(323) 642-8509   LIC. 994593',w/2,h/2+3,w-16,'700 50px '+bold,'#23262b');});
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
