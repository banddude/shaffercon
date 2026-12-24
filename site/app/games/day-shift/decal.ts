// The company logo as a sticker for anything in the 3D world.
import * as T from 'three';
import {drawLogo,frame,inks,type Ink,type Part} from './brand';

const made=new Map<string,T.CanvasTexture>();
/** One picture per size and color, shared by everything that wears it. */
export function logoTexture(part:Part='full',ink:Ink=inks.light,px=512,bg?:string){
 const id=[part,ink.blue,ink.dark,ink.car,px,bg].join(),old=made.get(id);if(old)return old;
 const [,,w,h]=frame[part],c=document.createElement('canvas'),pad=bg?.06:.01;c.width=px;c.height=Math.round(px*(h/w*(1-2*pad)+2*pad));const g=c.getContext('2d')!;
 if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}
 drawLogo(g,c.width*pad,c.width*pad,c.width*(1-2*pad),c.height-c.width*2*pad,part,ink);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.ratio=c.height/c.width;made.set(id,t);return t;
}
/** A flat sticker `w` wide, facing +Z. */
export function logoDecal(w:number,o:{part?:Part;ink?:Ink;px?:number;bg?:string;glow?:boolean;rough?:number}={}){
 const map=logoTexture(o.part,o.ink,o.px,o.bg),m=o.glow?new T.MeshBasicMaterial({map,transparent:!o.bg,toneMapped:false}):new T.MeshStandardMaterial({map,transparent:!o.bg,roughness:o.rough??.5});
 if(!o.bg){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;m.depthWrite=false;}
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w*map.userData.ratio),m);mesh.userData.soft=true;return mesh;
}
export {inks};
