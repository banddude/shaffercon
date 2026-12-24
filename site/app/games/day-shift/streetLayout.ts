import {HALF_H,HALF_W,roads,river,lakes,lots,parks,places,type Pair} from './cityMap';
import {clear} from './travel';
import type {Rail} from './rails';

type Pt=[number,number,number];
type XZ=Pair;
export type Lane={ ax:number;az:number;len:number;dx:number;dz:number;half:number;road:number };
function frame(line:XZ[],width:number,index:number) {
  return line.slice(1).map(([x,z],i)=>{
    const [ax,az]=line[i], len=Math.hypot(x-ax,z-az);
    return {ax,az,len,dx:(x-ax)/len,dz:(z-az)/len,half:width/2,road:index};
  });
}
export function at(l:Lane,u:number,v:number,y:number):Pt {
  return [l.ax+l.dx*u-l.dz*v,y,l.az+l.dz*u+l.dx*v];
}
function clearance(x:number,z:number,l:Lane) {
  const t=Math.max(0,Math.min(l.len,(x-l.ax)*l.dx+(z-l.az)*l.dz));
  const dx=x-l.ax-t*l.dx,dz=z-l.az-t*l.dz;
  return Math.sqrt(dx*dx+dz*dz)-l.half;
}
export const streetLines=roads.flatMap((road,i)=>frame(road.points,road.width,i));
export const channel=frame(river,7,-1);
// Which streets could matter in each ten unit square, so nobody measures against the whole map.
const SQ=10,blocks=new Map<number,Lane[]>(),none:Lane[]=[],square=(x:number,z:number)=>Math.floor(x/SQ)*4096+Math.floor(z/SQ);
for(const l of streetLines){
  const e=l.half+3,bx=l.ax+l.dx*l.len,bz=l.az+l.dz*l.len;
  for(let i=Math.floor((Math.min(l.ax,bx)-e)/SQ);i<=Math.floor((Math.max(l.ax,bx)+e)/SQ);i++)for(let j=Math.floor((Math.min(l.az,bz)-e)/SQ);j<=Math.floor((Math.max(l.az,bz)+e)/SQ);j++){
    const list=blocks.get(i*4096+j);if(list)list.push(l);else blocks.set(i*4096+j,[l]);
  }
}
// All callers only need to distinguish clearances within three units.
export const streetDistance=(x:number,z:number,except=-1)=>{
  let d=3;
  for(const l of blocks.get(square(x,z))??none){
    if(l.road===except)continue;
    d=Math.min(d,clearance(x,z,l));
    if(d<0)break;
  }
  return d;
};
export const onWater=(x:number,z:number,safe=0)=>{
  for(const l of lakes){const a=(x-l.x)/(l.rx+safe),b=(z-l.z)/(l.rz+safe);if(a*a+b*b<1)return true;}
  for(const l of channel){const e=l.len+l.half+safe;if(Math.abs(x-l.ax)<=e&&Math.abs(z-l.az)<=e&&clearance(x,z,l)<safe)return true;}
  return false;
};

export type StreetSolid={
  x:number;z:number;radius:number;height:number;
} & ({kind:'lamp'|'sign';lane:Lane;u:number;v:number}
 | {kind:'palm'|'tree'|'hydrant'|'signal'});

// Placement is independent of texture and mesh generation. The same stable
// objects serve the simulation, the 3D street batches and the canvas map.
export function layout(practice:Rail[]){
  let state=6381;
  function rand(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  const lines=[...practice];
  const solids:StreetSolid[]=[];
  const flowers:{x:number;z:number;pink:boolean}[]=[];
  // Everything already standing somewhere, by the four unit square it stands in.
  const taken=new Map<number,XZ[]>(),busy={push(p:XZ){const k=Math.floor(p[0]/4)*4096+Math.floor(p[1]/4),l=taken.get(k);if(l)l.push(p);else taken.set(k,[p]);}};
  function crowded(x:number,z:number,r:number){
    const q=(1.74+r)**2,i=Math.floor(x/4),j=Math.floor(z/4);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of taken.get(a*4096+b)??[])if((p[0]-x)**2+(p[1]-z)**2<q)return true;
    return false;
  }
  // Keep both approaches clear of palms, benches and street furniture.
  const approaches=practice.map(({a,b})=>{
    const length=Math.hypot(b.x-a.x,b.z-a.z);
    return {a,length,dx:(b.x-a.x)/length,dz:(b.z-a.z)/length};
  });
  function reserved(x:number,z:number,r:number){
    return places.some(h=>Math.abs(x-h.x)<7.4+r&&Math.abs(z-h.z-1.6)<7.6+r)||
      approaches.some(({a,length,dx,dz})=>{
        const along=(x-a.x)*dx+(z-a.z)*dz;
        return along>=-9-r && along<=length+9+r && Math.abs((z-a.z)*dx-(x-a.x)*dz)<1.48+r;
      });
  }
  function free(x:number,z:number,r:number){
    return Math.abs(x)<HALF_W-1 && Math.abs(z)<HALF_H-1 && !onWater(x,z,r) && !reserved(x,z,r) &&
      !lots.some(l=>Math.abs(x-l.x)<l.w*.5+r&&Math.abs(z-l.z)<l.d*.5+r) &&
      !crowded(x,z,r);
  }
  function tree(x:number,z:number,tall:boolean) {
    const height=tall?5.9+rand()*3.47:3.1+rand()*2.19;
    solids.push({x,z,height,radius:tall?.19:.21,kind:tall?'palm':'tree'});
    busy.push([x,z]);
  }
  function seat(x:number,z:number,kind:'bench'|'planter',length=2.2){
    const bench=kind==='bench';
    lines.push({id:kind+'-'+x.toFixed(2)+'-'+z.toFixed(2),name:bench?'Park bench':'Planter ledge',
      kind,a:{x:x-length/2,z},b:{x:x+length/2,z},height:bench?.5:.46,width:bench?.63:.72});
    busy.push([x,z]);
  }
  // A few longer pieces beside the marked runs give space to practice
  // transferring between street furniture and the six training rails.
  seat(99,-49.72,'bench',3.8);
  seat(107.6,-58.72,'planter',3.6);
  seat(70,48.5,'bench',3.2);
  seat(117,26.5,'planter',4.2);
  seat(-68,-98.5,'bench',3.8);

  // Collect continuous runs instead of creating a separate collision for
  // every paving slab or bridge post. Stop before crossings and doorways.
  function edge(l:Lane,side:number,kind:'curb'|'bridge',crossings:number[]){
    // Include other legs of this street on the inside of sharp bends.
    const neighbors=streetLines.filter(other=>other!==l&&
      Math.abs(l.ax-other.ax)<l.len+other.len+12&&Math.abs(l.az-other.az)<l.len+other.len+12);
    const bridge=kind==='bridge';
    // Keep the bridge coping inside the travel grid's last safe road cell.
    const offset=side*(l.half-(bridge?.82:0));
    function point(u:number){
      const [x,,z]=at(l,u,offset,0);
      return {x,z};
    }
    let start=-1;
    const count=Math.ceil(l.len/.5),step=l.len/count;
    for(let i=0;i<=count;i++){
      const u=i*step,{x,z}=point(u);
      const valid=(bridge?onWater(x,z,.75):!onWater(x,z,1.05)) &&
        !crossings.some(v=>Math.abs(u-v)<.69) && !reserved(x,z,.45) && clear(x,z,.55) &&
        !neighbors.some(other=>clearance(x,z,other)<(other.road===l.road?Math.abs(offset)-l.half-.005:1.9));
      if(valid&&start<0)start=u;
      if(start<0||(valid&&i<count))continue;
      const end=valid?u:u-step;
      if(end-start>=2){
        const a=point(start),b=point(end);
        lines.push({a,b,kind,id:kind+'-'+a.x.toFixed(2)+'-'+a.z.toFixed(2),
          name:roads[l.road].name+(bridge?' bridge':' curb'),
          width:bridge?.22:.19,height:bridge?.86:.1});
      }
      start=-1;
    }
  }
  const crosswalks=new Map<Lane,number[]>();
  const named=new Map<number,XZ>(),signals:XZ[]=[];
  for(const l of streetLines){
    const {len,half,road}=l;
    const crossings:number[]=[];
    crosswalks.set(l,crossings);
    let prev=streetDistance(l.ax,l.az,road),lastCross=-10;
    for(let v=0;v<len;v+=.8){
      const [x,,z]=at(l,v,0,0),d=streetDistance(x,z,road);
      const cross=(prev<1.33&&d>=1.33)||(prev>1.33&&d<=1.33);
      if(cross && v-lastCross>5.8 && v>.82 && v<len-.88 && !onWater(x,z)){
        crossings.push(v);
        lastCross=v;
      }
      prev=d;
      const old=named.get(road);
      const shouldSign=!old || Math.hypot(old[0]-x,old[1]-z)>31;
      const nearSignal=signals.some(([cx,cz])=>Math.hypot(cx-x,cz-z)<14);
      if((d>=.75&&d<2.4 && (shouldSign||!nearSignal)) || (!old && v>5)) {
        for(const side of [-1,1]) {
          const offset=(half+.87)*side;
          const [sx,,sz]=at(l,v,offset,0);
          if(streetDistance(sx,sz)>.67&&free(sx,sz,.32)){
            if(shouldSign) {
              solids.push({kind:'sign',x:sx,z:sz,lane:l,u:v,v:offset,radius:.11,height:3.335});
              busy.push([sx,sz]);named.set(road,[sx,sz]);
            } else if (half>=3.72){
              solids.push({kind:'signal',x:sx,z:sz,radius:.105,height:3.86});
              busy.push([sx,sz]);signals.push([sx,sz]);
            }
            break;
          }
        }
      }
    }
    for(const side of [-1,1]){
      edge(l,side,'curb',crossings);
      edge(l,side,'bridge',crossings);
      for(let u=3.3;u<len-1;u+=8.9) {
        const v=(half+1.24)*side;
        const [x,,z]=at(l,u,v,0);
        if(!free(x,z,.48)||streetDistance(x,z)<.9)continue;
        if(rand()>.79){
          solids.push({kind:'lamp',x,z,lane:l,u,v,radius:.12,height:4.04});
          busy.push([x,z]);
        }else tree(x,z,true);
      }
    }
  }
  // Open places in the grid become pocket parks and palm groves.
  for(let j=0;j<HALF_W*HALF_H/26;j++){
    const x=(rand()*2-1)*(HALF_W-3),z=(rand()*2-1)*(HALF_H-3);
    const park=parks.some(a=>Math.hypot((x-a.x)/a.rx,(z-a.z)/a.rz)<.96);
    if(!park&&rand()>.33)continue;
    if(free(x,z,1.6) && streetDistance(x,z)>2.48) {
      tree(x,z,rand()<.24);
    }
  }

  // Green verge, blossoms and hand-painted fire hydrants.
  for(const l of streetLines) {
    for(let u=4;u<l.len;u+=6.8) {
      const side=rand()>.5?1:-1;
      const [x,,z]=at(l,u,side*(l.half+2.92),0);
      if(!free(x,z,1.1)||streetDistance(x,z)<2.34)continue;
      const pick=rand();
      if(pick<.26)seat(x,z,'planter',2);
      else if(pick<.81){
        flowers.push({x,z,pink:rand()>.5});
        busy.push([x,z]);
      }else{
        solids.push({kind:'hydrant',x,z,radius:.22,height:.69});
        busy.push([x,z]);
      }
    }
  }
  for(const v of parks){
    for(let i=0;i<18;i++){
      const a=Math.PI*i/9,x=v.x+v.rx*.69*Math.cos(a),z=v.z+v.rz*.69*Math.sin(a);
      if(!free(x,z,1.2)||streetDistance(x,z)<2.3)continue;
      if(i%4===1)seat(x,z,'bench');
      else {
        flowers.push({x,z,pink:i%2!==0});
        busy.push([x,z]);
      }
    }
  }
  return {lines,solids,flowers,crosswalks};
}
