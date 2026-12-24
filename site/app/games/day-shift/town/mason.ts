// Builds the city out of flat pieces. Every corner carries a normal, a color, how shaded
// it is and what it is made of. The material in look.ts does the rest.
import * as T from 'three';

/** What a surface is made of. The numbers match the shader. */
export const M={plain:0,wall:1,tile:2,shingle:3,flat:4,glass:5,metal:6,glow:7,land:8,road:9,paint:10,art:11,leaf:12,water:13,wood:14,lamp:15,hill:16} as const;
/** Window patterns for a wall. */
export const W={blank:0,sash:1,slider:2,loft:3,ribbon:4,tower:5,store:6,arch:7,door:8,garage:9,deco:10} as const;
/** Wall skins. */
export const S={stucco:0,brick:1,siding:2,panel:3} as const;
export type P=[number,number,number];
type Extra={u?:number[];s?:[number,number,number,number];ao?:number|[number,number,number,number];n?:P};

const byte=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
export class Mason{
 private p:number[]=[];private n:number[]=[];private c:number[]=[];private u:number[]=[];private s:number[]=[];private i:number[]=[];
 private ox=0;private oy=0;private oz=0;private cs=1;private sn=0;
 get empty(){return !this.i.length;}
 /** Work in local space: +z is the front, turned to face the street. */
 at(x:number,z:number,turn=0,y=0){this.ox=x;this.oy=y;this.oz=z;this.cs=Math.cos(turn);this.sn=Math.sin(turn);return this;}
 private put(x:number,y:number,z:number,nx:number,ny:number,nz:number,col:number,ao:number,kind:number,u:number,v:number,s:readonly number[]){
  this.p.push(this.ox+x*this.cs+z*this.sn,this.oy+y,this.oz-x*this.sn+z*this.cs);
  this.n.push(byte((nx*this.cs+nz*this.sn)*127+128),byte(ny*127+128),byte((-nx*this.sn+nz*this.cs)*127+128),kind);
  this.c.push(col>>16&255,col>>8&255,col&255,byte(ao*255));this.u.push(u,v);this.s.push(s[0],s[1],s[2],s[3]);
 }
 /** Four corners, counterclockwise from outside. */
 quad(a:P,b:P,c:P,d:P,col:number,kind:number=0,e:Extra={}){
  let n=e.n;if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l];}
  const k=this.p.length/3,u=e.u??[0,0,1,0,1,1,0,1],s=e.s??[0,0,0,0],o=e.ao??1,ao=typeof o==='number'?[o,o,o,o]:o;
  [a,b,c,d].forEach((q,i)=>this.put(q[0],q[1],q[2],n![0],n![1],n![2],col,ao[i],kind,u[i*2],u[i*2+1],s));
  this.i.push(k,k+1,k+2,k,k+2,k+3);
 }
 tri(a:P,b:P,c:P,col:number,kind:number=0,ao=1){this.quad(a,b,c,c,col,kind,{ao});this.i.length-=3;}
 /** A box standing on y. `skip` leaves out faces nobody can see: b bottom, t top, l, r, f, k (back). */
 box(x:number,y:number,z:number,w:number,h:number,d:number,col:number,o:{kind?:number;top?:number;topKind?:number;skip?:string;ao?:number}={}){
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h,k=o.kind??0,no=o.skip??'b',e:Extra={ao:o.ao??1};
  if(!no.includes('f'))this.quad([a,y,r],[b,y,r],[b,t,r],[a,t,r],col,k,e);
  if(!no.includes('k'))this.quad([b,y,l],[a,y,l],[a,t,l],[b,t,l],col,k,e);
  if(!no.includes('r'))this.quad([b,y,r],[b,y,l],[b,t,l],[b,t,r],col,k,e);
  if(!no.includes('l'))this.quad([a,y,l],[a,y,r],[a,t,r],[a,t,l],col,k,e);
  if(!no.includes('t'))this.quad([a,t,r],[b,t,r],[b,t,l],[a,t,l],o.top??col,o.topKind??k,e);
  if(!no.includes('b'))this.quad([a,y,l],[b,y,l],[b,y,r],[a,y,r],col,k,{ao:.5});
 }
 /** A round post or cone with smooth sides. */
 drum(x:number,y:number,z:number,r0:number,r1:number,h:number,n:number,col:number,o:{kind?:number;cap?:number|false;ao?:number;turn?:number}={}){
  const k=o.kind??0,s=[0,0,0,0],slope=(r0-r1)/Math.max(.001,h),len=Math.hypot(1,slope),at=this.p.length/3,ao=o.ao??1;
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2+(o.turn??0),c=Math.cos(a),q=Math.sin(a);
   this.put(x+c*r0,y,z+q*r0,c/len,slope/len,q/len,col,ao,k,i/n,0,s);this.put(x+c*r1,y+h,z+q*r1,c/len,slope/len,q/len,col,ao,k,i/n,1,s);}
  for(let i=0;i<n;i++){const a=at+i*2;this.i.push(a,a+1,a+2,a+2,a+1,a+3);}
  if(o.cap!==false&&r1>.001){const c=this.p.length/3;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(o.turn??0);this.put(x+Math.cos(a)*r1,y+h,z+Math.sin(a)*r1,0,1,0,o.cap??col,ao,k,0,0,s);}for(let i=2;i<n;i++)this.i.push(c,c+i,c+i-1);}
 }
 /** A lump with soft shading: shrubs, stones, lamp globes. */
 blob(x:number,y:number,z:number,rx:number,ry:number,rz:number,col:number,o:{kind?:number;n?:number;ao?:number}={}){
  const n=o.n??7,m=Math.max(3,Math.round(n*.6)),at=this.p.length/3,s=[0,0,0,0],ao=o.ao??1;
  for(let j=0;j<=m;j++){const b=j/m*Math.PI,sb=Math.sin(b),cb=Math.cos(b);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a)*sb,q=Math.sin(a)*sb,l=Math.hypot(c/rx,cb/ry,q/rz)||1;
   this.put(x+c*rx,y+cb*ry,z+q*rz,c/rx/l,cb/ry/l,q/rz/l,col,ao*(.72+.28*(cb*.5+.5)),o.kind??0,i/n,j/m,s);}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=at+j*(n+1)+i,b=a+n+1;if(j)this.i.push(a,a+1,b);if(j<m-1)this.i.push(a+1,b+1,b);}
 }
 /** A straight round bar between two points. */
 rod(a:P,b:P,r:number,col:number,o:{kind?:number;n?:number}={}){
  const n=o.n??5,d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0),v=new T.Vector3().crossVectors(d,u).normalize();u.crossVectors(v,d);const at=this.p.length/3,s=[0,0,0,0];
  for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),q=Math.sin(t),nx=u.x*c+v.x*q,ny=u.y*c+v.y*q,nz=u.z*c+v.z*q;for(const e of [a,b])this.put(e[0]+nx*r,e[1]+ny*r,e[2]+nz*r,nx,ny,nz,col,1,o.kind??0,i/n,0,s);}
  for(let i=0;i<n;i++){const k=at+i*2;this.i.push(k,k+2,k+1,k+2,k+3,k+1);}
 }
 /** A smooth sheet through rows of points. Rows run front to back, points run up and over. */
 sheet(rows:P[][],col:number,kind:number=0,o:{ao?:number;seed?:number}={}){
  const at=this.p.length/3,n=rows[0].length,s=[0,0,0,o.seed??0];
  rows.forEach((row,i)=>row.forEach((q,j)=>{
   const a=row[Math.max(0,j-1)],b=row[Math.min(n-1,j+1)],c=rows[Math.max(0,i-1)][j],d=rows[Math.min(rows.length-1,i+1)][j],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2];
   const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;this.put(q[0],q[1],q[2],x/l,y/l,z/l,col,(o.ao??1)*(y/l<-.3?.4:1),kind,j/(n-1),i/(rows.length-1),s);
  }));
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=at+i*n+j;this.i.push(a,a+1,a+n+1,a,a+n+1,a+n);}
 }
 mesh(mat:T.Material,name:string){
  const g=new T.BufferGeometry(),count=this.p.length/3;
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));
  g.setAttribute('face',new T.BufferAttribute(new Uint8Array(this.n),4));
  g.setAttribute('tone',new T.BufferAttribute(new Uint8Array(this.c),4,true));
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.u),2));
  g.setAttribute('trait',new T.BufferAttribute(new Uint8Array(this.s),4));
  g.setIndex(new T.BufferAttribute(count>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));
  g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.matrixAutoUpdate=false;this.p=[];this.n=[];this.c=[];this.u=[];this.s=[];this.i=[];return m;
 }
}
/** Repeatable dice. */
export function dice(seed:number){let s=(seed*2654435761+101)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
