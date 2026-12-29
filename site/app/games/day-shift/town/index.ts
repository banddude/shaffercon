// Los Angeles. Everything far away is drawn all the time in a handful of pieces. The small
// things that only matter up close are built a block at a time as you get near them.
import * as T from 'three';
import {byId,fromLatLng,HALF_H,HALF_W,lakes,parks,places,river,roads,segment} from '../cityMap';
import {parked,poles,town,type Site} from '../infill';
import {flowerBeds,skateSolids} from '../rails';
import {at,streetDistance,streetLines} from '../streetLayout';
import {clear} from '../travel';
import {paintArt,art} from './art';
import {easel,lamps,plan,Shade,type Glow,type Yard} from './bake';
import {finish,raise,wall,board3} from './houses';
import {grain,groundSkin,setDay,shared,townSkin} from './look';
import {dice,M,Mason,W,S,type P} from './mason';
import {Plants,Turf,type Tree} from './plants';
import {sky} from './sky';
import {carBody} from './vehicles';
import {banks} from '../fishing';
import {bankSign} from './magnet';
import {garland,string} from './bulbs';
import {festive,strands} from '../strings';
import {DIP,edges,flowers,furniture,markings,ponds,poleTop,riverbed,trunk,yard} from './streetside';

export {setDay,shared,DIP};
const EDGE=44,CELL=26,REACH=58;

/** The mountains, the sign on the mountain and the rest of the city, all the way out. */
function beyond(b:Mason,far:Mason){
 const r=dice(77),rim=(a:number,m:number):[number,number]=>{const c=Math.cos(a),s=Math.sin(a),k=Math.pow(c**8+s**8,-1/8);return [(HALF_W+m)*c*k,(HALF_H+m)*s*k];};
 far.at(0,0);
 for(let layer=0;layer<3;layer++){
  const n=72,out=EDGE+20+(2-layer)*36,top:P[]=[],mid:P[]=[],foot:P[]=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+layer*.04,north=Math.max(0,-Math.sin(a)),h=5+(2-layer)*5+north*(17+(2-layer)*13)+Math.sin(a*5+layer)*3.5+Math.cos(a*13)*3+r()*4,[x,z]=rim(a,out+10),[u,v]=rim(a,out-6),[p,q]=rim(a,out-30);top.push([x,h,z]);mid.push([u,h*(.42+.16*r()),v]);foot.push([p,-1.5,q]);}
  const c=[0x8a8468,0x7f8259,0x74794f][layer],soft=(p:P)=>{const l=Math.hypot(p[0],p[2]);return [-p[0]/l*.62,.78,-p[2]/l*.62] as P;};
  for(let i=0;i<n;i++){const j=(i+1)%n;far.quad(foot[i],foot[j],mid[j],mid[i],c,M.hill,{n:soft(foot[i])});far.quad(mid[i],mid[j],top[j],top[i],c,M.hill,{n:soft(mid[i])});}
 }
 // Mount Lee, the game's own billboard and the towers behind it. Made up on purpose, so no real sign or logo is in the game.
 const [sx,sz]=fromLatLng(34.1341,-118.3215),g:Record<string,string>={D:'110101101101110',A:'010101111101101',Y:'101101010010010',S:'011100010001110',H:'101101111101101',I:'11111',F:'111100110100100',T:'111010010010010'};
 for(let i=0;i<5;i++)far.blob(sx+(i-2)*15,-2,sz-17+Math.abs(i-2)*2.5,19,24-Math.abs(i-2)*3.4+r()*2,13,[0x8b8765,0x7f8259][i%2],{kind:M.hill,n:11});
 far.box(sx,16.4,sz-4.9,31.6,7.6,.4,0x2b7fbd,{skip:''});for(const dx of [-11,0,11])far.rod([sx+dx,-1,sz-5.4],[sx+dx,17,sz-5.4],.3,0x4a4f55,{n:4});
 let left=sx-13.8;for(const letter of 'DAY SHIFT'){if(letter===' '){left+=1.84;continue;}const cells=g[letter],w=cells.length/5;for(let j=0;j<cells.length;j++)if(cells[j]==='1')far.box(left+j%w*.92,17.4+(4-Math.floor(j/w))*1.12,sz-4.4,.93,1.13,.3,0xffffff);left+=.92*(w+1);}
 for(const dx of [-4,3]){far.rod([sx+dx,22,sz-17],[sx+dx,36+dx,sz-17],.28,0xc9b7ae,{n:4});far.rod([sx+dx,36+dx,sz-17],[sx+dx,41+dx,sz-17],.12,0xd8574a,{n:4});}
 // More city past the last street. The tall ones gather around downtown.
 const hall=byId.downtown,ends=roads.flatMap(q=>[[q.points[0],q.points[1]],[q.points[q.points.length-1],q.points[q.points.length-2]]]).filter(([p])=>Math.abs(p[0])>HALF_W-8||Math.abs(p[1])>HALF_H-8);
 for(let j=0;j<250;j++){
  const e=j%4,f=(Math.floor(j/4)+r()*.6)/62*2-1,m=7+r()*(EDGE-14),x=e%2?f*HALF_W*1.05:(e===0?-1:1)*(HALF_W+m),z=e%2?(e===1?-1:1)*(HALF_H+m):f*HALF_H*1.05;
  if(e===1&&x<60&&x>-150)continue;const w=5.5+r()*5,d=5+r()*5;
  if(ends.some(([p,q])=>{const l=Math.hypot(p[0]-q[0],p[1]-q[1]);return segment(x,z,[p[0],p[1]],[p[0]+(p[0]-q[0])/l*80,p[1]+(p[1]-q[1])/l*80])<w*.8+5;}))continue;
  if([0,river.length-1].some(i=>Math.hypot(river[i][0]-x,river[i][1]-z)<EDGE&&Math.abs(river[i][0]-x)<14))continue;
  const near=Math.max(0,1-Math.hypot(x-hall.x,z-hall.z)/105),h=3.2+r()*5+near*near*(10+r()*44),tall=h>11,y1=h;
  far.at(x,z,Math.floor(r()*4)*Math.PI/2);const c=tall?[0x4a5f6d,0x5b6670,0x7b6a5a,0xb9ad9a][j%4]:[0xe9dcc4,0xd9b08c,0xc98f76,0xb9c4b4,0xe6cf9c][j%5],p=(n:number)=>[tall?(j%4===3?W.ribbon:W.tower):h>6?W.sash:j%3?W.sash:0,Math.max(2,Math.round(n/(tall?1.6:2.4))),Math.max(1,Math.round(h/(tall?1.7:2.7))),S.stucco],s=Math.floor(r()*250);
  wall(far,-w/2,d/2,w/2,d/2,0,y1,c,p(w),s);wall(far,w/2,d/2,w/2,-d/2,0,y1,c,p(d),s+3);wall(far,w/2,-d/2,-w/2,-d/2,0,y1,c,p(w),s+5);wall(far,-w/2,-d/2,-w/2,d/2,0,y1,c,p(d),s+7);far.box(0,y1-.02,0,w,.06,d,0xb9b0a2,{skip:'b',topKind:M.flat});if(tall)far.box(0,y1,0,w*.5,1.4,d*.5,0x8f979b);
 }
 void b;
}
/** Billboards. Somebody is always selling something. */
function billboard(b:Mason,l:Site,n:number){
 b.at(l.x,l.z,l.turn);const y=l.h+.1,w=5.6,z=.2;for(const q of [-1,1]){b.rod([q*1.7,l.h-.4,z],[q*1.7,y+1.2,z],.09,0x4a4f55);b.rod([q*1.7,l.h-.2,z-1.1],[q*1.7,y+2.6,z-.1],.06,0x4a4f55);}
 b.box(0,y+.9,z,w+.24,w/2+.24,.22,0x2b2f34,{skip:''});const p=art.boards[n%4];board3(b,[-w/2,y+1.02,z+.13],[w/2,y+1.02,z+.13],[w/2,y+1.02+w/2,z+.13],[-w/2,y+1.02+w/2,z+.13],p);
 b.box(0,y+.8,z+.45,w+.2,.06,.7,0x4a4f55,{skip:''});for(const q of [-1.6,0,1.6])b.box(q,y+.9,z+.95,.2,.1,.2,0xffe6b4,{kind:M.lamp});
}
export function streets(scene:T.Scene,r:T.WebGLRenderer,/** Nobody is going out there yet. */later=false){
 easel.fresh(!later);
 const group=new T.Group();group.name='Los Angeles streets';const skin=townSkin();
 shared.uGrain.value??=grain();shared.uArt.value??=paintArt();
 const yards:Yard[]=town.map(l=>({x:l.x,z:l.z,w:l.w,d:l.d,turn:l.turn,wall:true,lawn:l.kind==='house'?1:l.kind==='flats'?.72:0}));plan(r,yards);
 const glows:Glow[]=[];for(const q of skateSolids())if(q.kind==='lamp'){const [x,,z]=at(q.lane,q.u,q.v-Math.sign(q.v)*1.15,0);glows.push({x,z,r:9.5,c:0xffb765});}
 for(const l of town)if(l.kind==='shop'||l.kind==='loft'){const k=l.d/2+1.4;glows.push({x:l.x+Math.sin(l.turn)*k,z:l.z+Math.cos(l.turn)*k,r:l.w*.62+2.4,c:[0xffcf94,0xff8fa8,0x86d9ff,0xffd9a0,0xffa65c][l.seed%5]});}
 for(const q of places)glows.push({x:q.x,z:q.z+6.4,r:12,c:0xffc27a},{x:q.x-4,z:q.z+6,r:6,c:0xff8a9a},{x:q.x+4,z:q.z+6,r:6,c:0x8fd8ff});
 lamps(r,glows);
 // The big pieces, in a few batches so the camera can skip the ones behind you.
 const batches=new Map<number,Mason>(),pick=(x:number,z:number)=>{const k=Math.floor((x+HALF_W)/92)*16+Math.floor((z+HALF_H)/78);let b=batches.get(k);if(!b)batches.set(k,b=new Mason());return b;};
 const earth=new Mason(),ground=new Mason();earth.at(0,0);const gx=HALF_W+EDGE,gz=HALF_H+EDGE,nx=16,nz=14;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x0=-gx+2*gx*i/nx,x1=x0+2*gx/nx,z0=-gz+2*gz*j/nz,z1=z0+2*gz/nz;earth.quad([x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0],0xffffff,M.land);earth.quad([x0,-DIP,z1],[x1,-DIP,z1],[x1,-DIP,z0],[x0,-DIP,z0],0xffffff,M.road);}
 const far=new Mason();beyond(ground,far);
 // Dry flats under everything, out to the hills.
 far.at(0,0);far.quad([-420,-1.9,380],[420,-1.9,380],[420,-1.9,-380],[-420,-1.9,-380],0xa89870,M.flat);
 for(const l of town)raise(l,pick(l.x,l.z));
 markings(pick);riverbed(ground);ponds(ground);edges(ground);
 for(const s of skateSolids())if(s.kind!=='palm'&&s.kind!=='tree'&&s.kind!=='hydrant')furniture(pick(s.x,s.z),s);
 for(const q of banks())bankSign(pick(q.x,q.z),q.x,q.z,q.face);
 // In December everybody hangs lights, and the shop goes first. The rest of the year it’s ten porches and a dream.
 const party=festive();if(party){const q=byId.shop,b=pick(q.x,q.z).at(q.x,q.z);garland(b,5.62,3.08,2.92,25,25,1.35);garland(b,5.62,4.86,2.86,25,25,1.35);}
 // Mostly palms. It is Los Angeles. But some streets got jacarandas, and in spring nobody complains.
 const trees:Tree[]=skateSolids().filter(s=>s.kind==='palm'||s.kind==='tree').map((s,i)=>s.kind==='palm'&&i*7919%10>2?{x:s.x,z:s.z,h:s.height*1.28+(i%7===0?2.4:0),kind:'palm',seed:i}:{x:s.x,z:s.z,h:s.kind==='palm'?4.4+i%5*.4:s.height*1.12,kind:'tree',seed:i});
 for(const t of trees)if(t.kind==='tree')trunk(pick(t.x,t.z),t.x,t.z,t.h);
 for(const p of poles)poleTop(pick(p.x,p.z),p,poles,false);
 const signs=town.filter(l=>l.kind==='shop'&&l.busy&&l.w>6.5&&l.h<5.4).filter((_,i)=>i%5===0);signs.forEach((l,i)=>billboard(pick(l.x,l.z),l,i));
 for(const c of parked)carBody(pick(c.x,c.z).at(c.x,c.z,c.turn),c.seed,true);
 // Murals go on the biggest blank walls.
 let mural=0;for(const l of town)if(l.kind==='shop'&&l.h>=3.6&&l.d>7&&l.seed%3===0){const b=pick(l.x,l.z).at(l.x,l.z,l.turn),q=l.seed%2?1:-1,x=q*(l.w/2+.02),h=Math.min(l.h-.5,4.2),w=h*4/3,p=art.murals[mural++%4],z=q*w/2;board3(b,[x,.35,z],[x,.35,-z],[x,.35+h-.4,-z],[x,.35+h-.4,z],p,.25);}
 const solid=(b:Mason,name:string)=>{const m=b.mesh(skin,name);m.receiveShadow=true;m.layers.enable(1);group.add(m);return m;};
 for(const [k,b] of batches)if(!b.empty)solid(b,'Block '+k);
 const base=ground.mesh(skin,'River, lakes and doorsteps'),floor=earth.mesh(groundSkin(),'Ground');for(const m of [base,floor]){m.receiveShadow=true;group.add(m);}floor.renderOrder=2;
 const rest=far.mesh(skin,'Hills and skyline');group.add(rest);
 const plants=new Plants(trees);group.add(plants.group);
 const inside=(l:Site,x:number,z:number,e:number)=>{const c=Math.cos(l.turn),s=Math.sin(l.turn),dx=x-l.x,dz=z-l.z;return Math.abs(dx*c-dz*s)<l.w/2+e&&Math.abs(dx*s+dz*c)<l.d/2+e;};
 const turf=new Turf((x,z)=>{if(streetDistance(x,z)<2)return false;if(lakes.some(l=>((x-l.x)/(l.rx+.5))**2+((z-l.z)/(l.rz+.5))**2<1)||places.some(q=>Math.abs(q.x-x)<6.4&&Math.abs(q.z-z)<5.2))return false;if(parks.some(q=>((x-q.x)/(q.rx-.3))**2+((z-q.z)/(q.rz-.3))**2<1))return true;return town.some(l=>Math.abs(l.x-x)<14&&Math.abs(l.z-z)<14&&l.kind==='house'&&inside(l,x,z,1.7)&&!inside(l,x,z,.1));});group.add(turf.mesh);
 group.add(sky());scene.add(group);
 // One picture from the sun, then the shadows of the whole town cost next to nothing.
 const phone=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches,shade=new Shade(r,Math.min(r.capabilities.maxTextureSize,phone?3072:4096));
 const casters=()=>easel.add(()=>shade.ask(group),()=>{plants.all();shade.bake(group);plants.look(1e8,1e8);});group.updateMatrixWorld(true);
 // The small stuff, a block at a time.
 type Cell={sites:Site[];solids:ReturnType<typeof skateSolids>[number][];beds:typeof flowerBeds[number][];poles:number[];slabs:[number,number,number,number,number][];mesh:T.Mesh|null;x:number;z:number};
 const cells=new Map<number,Cell>(),cell=(x:number,z:number)=>{const i=Math.floor((x+HALF_W)/CELL),j=Math.floor((z+HALF_H)/CELL),k=i*64+j;let c=cells.get(k);if(!c)cells.set(k,c={sites:[],solids:[],beds:[],poles:[],slabs:[],mesh:null,x:(i+.5)*CELL-HALF_W,z:(j+.5)*CELL-HALF_H});return c;};
 for(const l of town)cell(l.x,l.z).sites.push(l);for(const s of skateSolids())if(s.kind==='hydrant')cell(s.x,s.z).solids.push(s);for(const f of flowerBeds)if(clear(f.x,f.z,.6))cell(f.x,f.z).beds.push(f);poles.forEach((p,i)=>cell(p.x,p.z).poles.push(i));
 for(const l of streetLines)for(const side of [-1,1])for(let u=.8;u<l.len;u+=1.62){const [x,,z]=at(l,u,side*(l.half+1),0);if(streetDistance(x,z,l.road)<1.05)continue;cell(x,z).slabs.push([x,z,-l.dz,l.dx,side]);}
 const make=(c:Cell)=>{const b=new Mason();for(const l of c.sites){finish(l,b);yard(b,l,(x,z,q)=>clear(x,z,q));if(party&&l.kind==='house'&&l.seed%10<8&&!strands.some(s=>town[s.lot]===l))string(b,l);}for(const s of c.solids)furniture(b,s);for(const f of c.beds)flowers(b,f.x,f.z,f.pink);for(const i of c.poles)poleTop(b,poles[i],poles,true);
  // The joints in the sidewalk. Do not step on them.
  b.at(0,0);for(const [x,z,dx,dz] of c.slabs){const a=.80,w=.011;b.quad([x-dx*a+dz*w,.004,z-dz*a-dx*w],[x-dx*a-dz*w,.004,z-dz*a+dx*w],[x+dx*a-dz*w,.004,z+dz*a+dx*w],[x+dx*a+dz*w,.004,z+dz*a-dx*w],0x6f675c,0,{n:[0,1,0]});}
 if(b.empty)return new T.Mesh();const m=b.mesh(skin,'Close up');m.receiveShadow=true;group.add(m);m.updateMatrixWorld(true);return m;};
 const near=(x:number,z:number,all=false)=>{let best:Cell|null=null,d=REACH;for(const c of cells.values()){const q=Math.hypot(c.x-x,c.z-z);if(c.mesh&&q>REACH*1.6){c.mesh.removeFromParent();c.mesh.geometry.dispose();c.mesh=null;}else if(!c.mesh&&q<(all?REACH:d)){if(all)c.mesh=make(c);else{best=c;d=q;}}}if(best)best.mesh=make(best);};
 let first=true;
 const still=typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 return {group,
  /** Call every frame with where the player is. */
  step(x:number,z:number,t:number){
   if(first){casters();first=false;near(x,z,true);}else near(x,z);
   plants.look(x,z);turf.look(x,z);shared.uFocus.value.set(x,1.25,z);shared.uTime.value=still?0:t;shared.uTown.value=1;
  }};
}
