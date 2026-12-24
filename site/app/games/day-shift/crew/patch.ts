// The company logo, printed on the back, over the heart and on the front of the hat.
// The print is laid over the sculpted cloth, so it follows the shape underneath.
import * as T from 'three';
import {home} from './kit';
import {logoTexture} from '../decal';
import {inks,type Ink,type Part} from '../brand';

type Spot={parts:string[];x:number;y:number;w:number;h:number;dir:1|-1;bone:'chest'|'head';part:Part;ink:Ink;bg?:string;px:number;curve?:number};
const shapes=new Map<string,T.BufferGeometry|null>(),skins=new Map<string,T.MeshStandardMaterial>();
/** Drop a small grid onto the cloth and keep it a hair above. */
function lay(s:Spot,key:string){
 const old=shapes.get(key);if(old!==undefined)return old;
 const nx=10,ny=6,z=new Float32Array((nx+1)*(ny+1)).fill(-9),ax=(i:number)=>s.x+(i/nx-.5)*s.w,ay=(j:number)=>s.y+(j/ny-.5)*s.h;
 for(const name of s.parts){
  const k=home(name),p=k?.head.parts[name];if(!k||!p)continue;const [va,,ia,ic]=p.l[0],v=(i:number)=>{const a=(va+k.index[ia+i])*3;return [k.pos[a]/16000,k.pos[a+1]/16000,k.pos[a+2]/16000*s.dir] as const;};
  for(let t=0;t<ic;t+=3){
   const a=v(t),b=v(t+1),c=v(t+2);if(Math.max(a[2],b[2],c[2])<0)continue;
   const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1]);if(x1<ax(0)||x0>ax(nx)||y1<ay(0)||y0>ay(ny))continue;
   const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(d)<1e-10)continue;
   for(let j=0;j<=ny;j++){const y=ay(j);if(y<y0||y>y1)continue;for(let i=0;i<=nx;i++){const x=ax(i);if(x<x0||x>x1)continue;
    const u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;if(u<-.001||w<-.001||u+w>1.001)continue;
    const h=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*w,n=i+j*(nx+1);if(h>z[n])z[n]=h;}}
  }
 }
 if(z.filter(h=>h>-5).length<z.length*.6){shapes.set(key,null);return null;}
 // Anything that missed the cloth takes its neighbor's depth, then smooth it all a little.
 for(let r=0;r<3;r++)for(let i=0;i<z.length;i++)if(z[i]<-5){const c=i%(nx+1);z[i]=Math.max(c?z[i-1]:-9,c<nx?z[i+1]:-9,z[i-nx-1]??-9,z[i+nx+1]??-9);}
 const pos:number[]=[],uv:number[]=[],idx:number[]=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let sum=0,n=0;for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++){const a=i+q,b=j+r;if(a>=0&&b>=0&&a<=nx&&b<=ny){sum+=z[a+b*(nx+1)];n++;}}
  pos.push(ax(i),ay(j),(Math.max(sum/n,z[i+j*(nx+1)])+.0045)*s.dir);uv.push(s.dir>0?i/nx:1-i/nx,j/ny);}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=i+j*(nx+1),b=a+nx+1;if(s.dir>0)idx.push(a,a+1,b+1,a,b+1,b);else idx.push(a,b+1,a+1,a,b,b+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();shapes.set(key,g);return g;
}
const print=(s:Spot)=>{
 const id=[s.part,s.ink.blue,s.ink.dark,s.bg].join(),old=skins.get(id);if(old)return old;
 const m=new T.MeshStandardMaterial({map:logoTexture(s.part,s.ink,s.px,s.bg),transparent:!s.bg,roughness:.7,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});m.name='shared';skins.set(id,m);return m;
};
const cloth=['vest','shirt','stripe','belly'];
/** Which prints go with which clothes. */
export function patches(parts:string[],rest:Record<string,T.Vector3>){
 const vest=parts.includes('vest'),out:{bone:string;mesh:T.Mesh}[]=[],on=cloth.filter(p=>parts.includes(p)),list:Spot[]=[];
 list.push({parts:on,x:0,y:1.265,w:.235,h:.082,dir:-1,bone:'chest',part:'full',ink:inks.light,bg:vest?'#ffffff':undefined,px:512});
 list.push({parts:on,x:.078,y:1.29,w:.062,h:.066,dir:1,bone:'chest',part:'mark',ink:inks.light,bg:vest?'#ffffff':undefined,px:128});
 if(parts.includes('hat_hard'))list.push({parts:['hat_hard'],x:0,y:0,w:.072,h:.077,dir:1,bone:'head',part:'mark',ink:inks.light,bg:'#ffffff',px:128});
 for(const s of list){
  const key=[s.bone,s.dir,s.part,s.x,...s.parts].join();
  if(s.bone==='head'){const k=home('hat_hard');if(!k)continue;const p=k.head.parts.hat_hard.l[0];let top=-9;for(let i=0;i<p[1];i++)top=Math.max(top,k.pos[(p[0]+i)*3+1]/16000);s.y=top-.052;}
  const g=lay(s,key);if(!g)continue;const m=new T.Mesh(g,print(s)),r=rest[s.bone];m.position.set(-r.x,-r.y,-r.z);m.receiveShadow=true;out.push({bone:s.bone,mesh:m});
 }
 return out;
}
