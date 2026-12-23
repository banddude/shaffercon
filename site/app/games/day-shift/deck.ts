// The skateboard, the launch ramps and the speech bubbles of the street.
import * as T from 'three';
import {Batch,lettering} from './site/clay';
import {face,ramps} from './ramps';

const tint=new T.Color();
/** One sheet of a skateboard deck: concave across, kicked up at both ends. */
function ply(y:number,color:number,down=false){
 const nz=34,nx=8,pos:number[]=[],idx:number[]=[],col:number[]=[];tint.setHex(color);
 for(let i=0;i<=nz;i++){const z=(i/nz*2-1)*.655,a=Math.abs(z),end=Math.max(0,(a-.45)/.205),w=.197*Math.sqrt(Math.max(0,1-end**2.4))+.002,kick=a>.44?(a-.44)*.34+Math.max(0,a-.5)**2*.9:0;
  for(let j=0;j<=nx;j++){const k=j/nx*2-1;pos.push(k*w,y+kick+.013*k*k*(1-end*.7),z);col.push(tint.r,tint.g,tint.b);}}
 for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const a=i*(nx+1)+j,b=a+nx+1;if(down)idx.push(a,a+1,b,b,a+1,b+1);else idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function rim(low:number,high:number,color:number){
 const pos:number[]=[],idx:number[]=[],col:number[]=[],n=34;tint.setHex(color);
 const at=(z:number)=>{const a=Math.abs(z),end=Math.max(0,(a-.45)/.205);return {w:.197*Math.sqrt(Math.max(0,1-end**2.4))+.002,k:a>.44?(a-.44)*.34+Math.max(0,a-.5)**2*.9:0,c:.013*(1-end*.7)};};
 for(const s of [-1,1])for(let i=0;i<=n;i++){const z=(i/n*2-1)*.655,q=at(z);for(const y of [low,high]){pos.push(s*q.w,y+q.k+q.c,z);col.push(tint.r,tint.g,tint.b);}}
 for(let s=0;s<2;s++)for(let i=0;i<n;i++){const a=s*(n+1)*2+i*2;if(s)idx.push(a,a+1,a+2,a+2,a+1,a+3);else idx.push(a,a+2,a+1,a+2,a+3,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function makeDeck(){
 const root=new T.Group(),wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide}),grip=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
 const paint=new T.MeshStandardMaterial({color:0x2b7fbd,emissive:0x2b7fbd,emissiveIntensity:.34,roughness:.32});
 const under=ply(.146,0xffffff,true);
 const art=lettering('SHAFFER',.62,.17,{fg:'#ffffff',weight:800,size:.95});art.rotation.set(Math.PI/2,0,Math.PI/2);art.position.set(0,.142,0);
 const gear=new Batch();
 for(const s of [-1,1]){
  gear.box(0xc6ccd2,0,.128,.393*s,.13,.024,.2,{f:'metal',r:.008});gear.box(0xaab2ba,0,.1,.393*s,.075,.05,.09,{f:'metal',r:.012});gear.rod(0xc6ccd2,0,.073,.393*s,.021,.33,{rz:Math.PI/2,f:'metal',n:10});
  for(const k of [-1,1]){gear.rod(0xf6f2e6,.168*k,.069,.393*s,.066,.075,{rz:Math.PI/2,f:'gloss',n:20});gear.rod(0x2b2e34,.207*k,.069,.393*s,.026,.006,{rz:Math.PI/2,n:12});for(const z of [.34,.44])gear.rod(0xd8dde2,.045*k,.1855,z*s,.009,.004,{f:'metal',n:8});}
 }
 root.add(new T.Mesh(ply(.182,0x24262b),grip),new T.Mesh(rim(.146,.182,0xd6a86a),wood),new T.Mesh(under,paint),art,gear.build());
 root.traverse(o=>{if(o instanceof T.Mesh&&o!==art)o.castShadow=o.receiveShadow=true;});
 return Object.assign(root,{paint:(c:number)=>{paint.color.setHex(c);paint.emissive.setHex(c);}});
}
/** Plywood kickers with a steel lip and the shop's name on the side. */
export function rampArt(scene:T.Scene){
 const b=new Batch(),n=12,out=new T.Group();
 for(const r of ramps){
  const pos:number[]=[],idx:number[]=[],w=r.w/2,at=(k:number)=>[(k-.5)*r.len,face(r,k)] as const;
  const quad=(p:number[][])=>{const o=pos.length/3;for(const q of p)pos.push(...q);idx.push(o,o+1,o+2,o,o+2,o+3);};
  for(let i=0;i<n;i++){const [z0,y0]=at(i/n),[z1,y1]=at((i+1)/n);quad([[-w,y0+.02,z0],[w,y0+.02,z0],[w,y1+.02,z1],[-w,y1+.02,z1]].reverse());for(const s of [-1,1]){const p=[[s*w,0,z0],[s*w,y0+.02,z0],[s*w,y1+.02,z1],[s*w,0,z1]];quad(s>0?p:p.reverse());}}
  quad([[-w,0,r.len/2],[w,0,r.len/2],[w,r.h+.02,r.len/2],[-w,r.h+.02,r.len/2]]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);const flat=g.toNonIndexed();flat.computeVertexNormals();
  b.at(r.x,0,r.z,r.angle,()=>{
   b.add(flat,0xc99a63,0,0,0);
   for(let i=1;i<6;i++){const [z,y]=at(i/6);b.box(0x9c7040,0,y+.022,z,r.w,.004,.02,{r:0,rx:-Math.atan2(at(i/6+.02)[1]-at(i/6-.02)[1],.04*r.len)});}
   b.rod(0xcfd6dc,0,r.h+.018,r.len/2-.01,.03,r.w+.02,{rz:Math.PI/2,f:'metal'});
   for(const s of [-1,1]){b.box(0x2b7fbd,s*(w+.012),r.h*.24,.55,.02,.16,1.5,{r:.004});b.box(0xffffff,s*(w-.12),.032,-r.len/2+.16,.1,.012,.3,{r:0});}
   // Painted arrows on the way in.
   for(let i=0;i<3;i++)for(const s of [-1,1])b.box(0x2b7fbd,s*.2,.012,-r.len/2-.7-i*.62,.5,.006,.13,{r:0,ry:s*.62});
  });
  const sign=lettering('SHAFFER',1.5,.3,{fg:'#1b1d21',weight:800,size:.9});sign.position.set(r.x-Math.cos(r.angle)*(w+.024)+Math.sin(r.angle)*.66,r.h*.24,r.z+Math.sin(r.angle)*(w+.024)+Math.cos(r.angle)*.66);sign.rotation.y=r.angle-Math.PI/2;void sign;
 }
 if(ramps.length)out.add(b.build());scene.add(out);return out;
}
/** A little white balloon over someone's head. */
export function bubble(text:string){
 const c=document.createElement('canvas'),g=c.getContext('2d')!,font='800 46px Manrope,Arial,sans-serif';g.font=font;
 const words=text.split(' '),lines:string[]=[];let line='';for(const w of words){const next=line?line+' '+w:w;if(g.measureText(next).width>430&&line){lines.push(line);line=w;}else line=next;}lines.push(line);
 const W=Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width)))+64,H=lines.length*56+44;c.width=W;c.height=H+26;
 g.fillStyle='#ffffff';g.beginPath();g.roundRect(0,0,W,H,34);g.fill();g.beginPath();g.moveTo(W/2-20,H-2);g.lineTo(W/2+20,H-2);g.lineTo(W/2,H+26);g.fill();
 g.font=font;g.fillStyle='#000000';g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,W/2,50+i*56));
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));s.center.set(.5,0);s.renderOrder=20;s.scale.set(W/170,(H+26)/170,1);s.userData.base=[W/170,(H+26)/170];return s;
}
/** Today's address: a blue map pin with a bolt on it, always facing you. */
export function pinSprite(){
 const c=document.createElement('canvas');c.width=192;c.height=256;const g=c.getContext('2d')!;
 g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=12;g.shadowOffsetY=5;g.fillStyle='#2b7fbd';
 g.beginPath();g.moveTo(96,240);g.bezierCurveTo(74,190,18,150,18,92);g.arc(96,92,78,Math.PI,0);g.bezierCurveTo(174,150,118,190,96,240);g.fill();
 g.shadowColor='transparent';g.lineWidth=9;g.strokeStyle='#ffffff';g.stroke();
 g.fillStyle='#ffffff';g.beginPath();g.moveTo(108,38);g.lineTo(62,102);g.lineTo(92,102);g.lineTo(82,148);g.lineTo(131,80);g.lineTo(99,80);g.closePath();g.fill();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.center.set(.5,.04);s.renderOrder=6;return s;
}
