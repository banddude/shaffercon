// Lightning Larry leaves pink tape on lamp posts all over the city. Twenty
// pieces, spread out so there is always one more a few blocks away.
import {skateSolids} from './rails';
import {places} from './cityMap';
import {clear,type Point} from './travel';

const posts=skateSolids().filter(s=>(s.kind==='lamp'||s.kind==='signal')&&[[.9,0],[-.9,0],[0,.9],[0,-.9]].every(([x,z])=>clear(s.x+x,s.z+z)));
function spread(n:number){
 const shop=places.find(p=>p.id==='shop')!,near=(p:Point)=>Math.abs(p.x)<150&&Math.abs(p.z)<135,pool=posts.filter(near);
 // The first one is close to the shop. After that, always the loneliest pole.
 const out=[pool.reduce((a,b)=>Math.hypot(b.x-shop.x,b.z-shop.z-14)<Math.hypot(a.x-shop.x,a.z-shop.z-14)?b:a)];
 while(out.length<n&&out.length<pool.length)out.push(pool.reduce((best,p)=>{const d=(q:Point)=>Math.min(...out.map(o=>Math.hypot(o.x-q.x,o.z-q.z)));return d(p)>d(best)?p:best;}));
 return out.map(p=>({x:p.x,z:p.z,r:p.radius}));
}
export const tape=spread(20);
export const tapePay=15,tapePrize=300;
export const peel=(have:number[],p:Point)=>tape.findIndex((t,i)=>!have.includes(i)&&Math.hypot(t.x-p.x,t.z-p.z)<1.5);
/** Larry has his suspicions. */
export const texts:Record<number,string>={1:'Pink tape! On a lamp post. That’s 1 of 20.',5:'Text from Larry: “Is someone following me? It feels like someone is following me.”',10:'Text from Larry: “That tape was holding up MORALE.”',15:'Text from Larry: “Okay, funny story, I’m out of tape. Where do YOU get tape?”',19:'One left. It has to be somewhere.',20:'All 20! Larry’s spare shirt is in your locker. He wants you to have it.'};
