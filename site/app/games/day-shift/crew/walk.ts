// One way of walking, used in every room and all over the city. The hands steer,
// the feet answer right away, and anything solid slides past a shoulder instead of
// stopping you dead.
const {hypot,sin,cos,atan2,abs,min,max,exp,ceil,sign}=Math;
const wrap=(a:number)=>atan2(sin(a),cos(a));

/** The closest solid thing: how far away it is and which way is out. Negative means inside it. */
export type Near={d:number;nx:number;nz:number};
export type Solid=(x:number,z:number,out:Near)=>Near;
/** Somebody else on their own feet. They get out of the way. */
export type Other={x:number;z:number;r:number;push:(dx:number,dz:number)=>void};

const hit:Near={d:9,nx:0,nz:1};

export class Walker{
 x=0;z=0;vx=0;vz=0;yaw=0;
 /** How fast you are really getting anywhere. */
 speed=0;
 /** Seconds spent leaning on something that will not move. */
 stuck=0;
 /** True while the boots are sliding to turn around. */
 skid=false;
 constructor(public r=.3){}
 stop(){this.vx=this.vz=this.speed=this.stuck=0;this.skid=false;}
 place(x:number,z:number,yaw=this.yaw){this.x=x;this.z=z;this.yaw=yaw;this.stop();}
 /** `dx,dz` is where to, `pace` is how fast, `grip` below 1 is heavy or slippery. */
 step(dt:number,dx:number,dz:number,pace:number,solid:Solid,others:Other[]=[],grip=1){
  if(!(dt>0))return;
  const n=hypot(dx,dz),want=n>1e-4?pace:0;let v=hypot(this.vx,this.vz);
  if(want){
   dx/=n;dz/=n;const to=atan2(dx,dz);let way=v>.25?atan2(this.vx,this.vz):to;const off=wrap(to-way);
   if(v>2.2&&abs(off)>2.0||this.skid&&v>.7&&abs(off)>1.2){
    // All the way around. Dig in, then go.
    this.skid=true;v=max(0,v-(20+v*2)*grip*dt);
   }else{
    this.skid=false;
    // Quick feet turn quickly. At a run the corner opens up a little.
    const turn=(v<2?20:max(9.5,17-v*.95))*grip*dt,q=abs(off)<=turn?off:sign(off)*turn;way+=q;
    // Facing the wrong way from a standstill: pivot first, then push off.
    const face=v<1.2?max(.30,cos(wrap(way-this.yaw))):1,goal=want*(1-.22*min(1,abs(off)/1.6))*face;
    v=v<goal?min(goal,v+(9.5+goal*1.5)*grip*dt):max(goal,v-17*grip*dt);
   }
   this.vx=sin(way)*v;this.vz=cos(way)*v;
  }else{
   this.skid=false;const w=max(0,v-(9.5+v*2.3)*grip*dt);if(v){this.vx*=w/v;this.vz*=w/v;}v=w;
  }
  // The body faces where it is going, and a slow start turns on the spot.
  if(v>.05||want){const to=v>.35?atan2(this.vx,this.vz):atan2(dx,dz),q=wrap(to-this.yaw);this.yaw=wrap(this.yaw+q*(1-exp(-dt*(this.skid?5:v<1.5?15:13))));}
  const ox=this.x,oz=this.z,far=v*dt,steps=max(1,ceil(far/(this.r*.45))),h=dt/steps;
  for(let i=0;i<steps;i++){
   this.x+=this.vx*h;this.z+=this.vz*h;
   for(const o of others){
    const ax=this.x-o.x,az=this.z-o.z,d=hypot(ax,az),gap=this.r+o.r-d;if(gap<=0)continue;
    // Shoulders: they give more ground than you do.
    const ux=d>.01?ax/d:sin(this.yaw+1.57),uz=d>.01?az/d:cos(this.yaw+1.57);o.push(-ux*gap*.8,-uz*gap*.8);this.x+=ux*gap*.3;this.z+=uz*gap*.3;
   }
   for(let k=0;k<4;k++){
    solid(this.x,this.z,hit);if(hit.d>=this.r)break;
    const {nx,nz}=hit,out=this.r-hit.d;this.x+=nx*out;this.z+=nz*out;
    const into=this.vx*nx+this.vz*nz;if(into>=0)continue;
    this.vx-=nx*into;this.vz-=nz*into;
    // Brushing along a wall costs almost nothing. Walking straight at it costs everything.
    const slide=hypot(this.vx,this.vz),keep=v*(slide>v*.34?.90:0);if(slide>.01&&slide<keep){this.vx*=keep/slide;this.vz*=keep/slide;}
   }
  }
  const got=hypot(this.x-ox,this.z-oz)/dt;this.speed=want||v>.05?got:0;
  this.stuck=want&&got<want*.18?this.stuck+dt:0;
  if(this.stuck>.12){const w=hypot(this.vx,this.vz);if(w>.6){this.vx*=.6/w;this.vz*=.6/w;}}
  if(!want&&this.speed<.04)this.stop();
 }
}

/** The solid parts of a room, measured from the furniture itself: a grid of how far it is to the nearest thing. */
export class Floor{
 readonly w:number;readonly d:number;private grid:Float32Array;
 constructor(readonly x0:number,readonly z0:number,x1:number,z1:number,shut:Uint8Array,readonly cell:number){
  this.w=Math.round((x1-x0)/cell);this.d=Math.round((z1-z0)/cell);
  const out=spread(shut,this.w,this.d,1),inn=spread(shut,this.w,this.d,0);this.grid=new Float32Array(this.w*this.d);
  for(let i=0;i<this.grid.length;i++)this.grid[i]=(out[i]-inn[i]+(shut[i]?.5:-.5))*cell;
 }
 private raw(i:number,j:number){return this.grid[max(0,min(this.w-1,i))+this.w*max(0,min(this.d-1,j))];}
 at(x:number,z:number){
  const u=(x-this.x0)/this.cell-.5,v=(z-this.z0)/this.cell-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  return (this.raw(i,j)*(1-a)+this.raw(i+1,j)*a)*(1-b)+(this.raw(i,j+1)*(1-a)+this.raw(i+1,j+1)*a)*b;
 }
 readonly solid:Solid=(x,z,o)=>{
  const e=this.cell*1.5;o.d=this.at(x,z);const gx=this.at(x+e,z)-this.at(x-e,z),gz=this.at(x,z+e)-this.at(x,z-e),l=hypot(gx,gz);
  if(l>1e-5){o.nx=gx/l;o.nz=gz/l;}else{const cx=this.x0+this.w*this.cell/2-x,cz=this.z0+this.d*this.cell/2-z,m=hypot(cx,cz)||1;o.nx=cx/m;o.nz=cz/m;}return o;
 };
 /** The closest spot with room for a body. */
 open(x:number,z:number,r:number):[number,number]{
  if(this.at(x,z)>=r)return [x,z];let best:[number,number]=[x,z],least=1e9;
  for(let j=0;j<this.d;j++)for(let i=0;i<this.w;i++)if(this.grid[i+j*this.w]>=r){const a=this.x0+(i+.5)*this.cell,b=this.z0+(j+.5)*this.cell,q=(a-x)**2+(b-z)**2;if(q<least){least=q;best=[a,b];}}
  return best;
 }
 /** Can you walk straight there? */
 clear(ax:number,az:number,bx:number,bz:number,r:number){const n=ceil(hypot(bx-ax,bz-az)/.05);for(let i=1;i<=n;i++)if(this.at(ax+(bx-ax)*i/n,az+(bz-az)*i/n)<r)return false;return true;}
 /** Around the furniture, corners cut. */
 route(ax:number,az:number,bx:number,bz:number,r:number):[number,number][]{
  const out=this.way(ax,az,bx,bz,r,2,r),short=(q:[number,number][])=>{const e=q[q.length-1]??[ax,az];return hypot(e[0]-bx,e[1]-bz);};
  if(short(out)<.3||this.at(bx,bz)<r)return out;
  // Wedged in beside the workbench, where there is only just room for you. You came in through that gap, so it will do for the way out.
  const slim=this.way(ax,az,bx,bz,r,1,r-.03);return short(slim)<.3?slim:out;
 }
 /** Close off every corner nobody could walk into from here, so that nothing ever gets put there. */
 seal(x:number,z:number,r:number){
  const {w,d}=this,seen=new Uint8Array(w*d),[sx,sz]=this.open(x,z,r),first=Math.floor((sx-this.x0)/this.cell)+w*Math.floor((sz-this.z0)/this.cell),todo=[first];seen[first]=1;
  while(todo.length){const i=todo.pop()!,a=i%w;for(const j of [a?i-1:i,a<w-1?i+1:i,i-w,i+w])if(j>=0&&j<seen.length&&!seen[j]&&this.grid[j]>=r-.03){seen[j]=1;todo.push(j);}}
  for(let i=0;i<seen.length;i++)if(!seen[i])this.grid[i]=min(this.grid[i],r-.03);
 }
 /** `c` cells to a step, through anything with `least` room to it. */
 private way(ax:number,az:number,bx:number,bz:number,r:number,c:number,least:number):[number,number][]{
  const {w,d,cell}=this,W=ceil(w/c),D=ceil(d/c),mid=(i:number):[number,number]=>[this.x0+(i%W+.5)*cell*c,this.z0+(Math.floor(i/W)+.5)*cell*c];
  const at=(x:number,z:number)=>max(0,min(W-1,Math.floor((x-this.x0)/cell/c)))+W*max(0,min(D-1,Math.floor((z-this.z0)/cell/c)));
  const room=new Float32Array(W*D);for(let i=0;i<room.length;i++)room[i]=this.at(...mid(i));
  const from=at(ax,az),cost=new Float32Array(W*D).fill(1e9),back=new Int32Array(W*D).fill(-1);cost[from]=0;let edge=[from];
  while(edge.length){const next:number[]=[];for(const i of edge)for(let q=0;q<9;q++){
   const dx=q%3-1,dz=Math.floor(q/3)-1,a=i%W+dx,b=Math.floor(i/W)+dz,j=a+b*W;if(!dx&&!dz||a<0||b<0||a>=W||b>=D||room[j]<least)continue;
   // A little extra to squeeze past things, so the path keeps to the open floor.
   const k=cost[i]+(dx&&dz?1.414:1)*(1+max(0,r+.22-room[j])*3+max(0,r-room[j])*90);if(k<cost[j]-1e-4){cost[j]=k;back[j]=i;next.push(j);}}edge=next;}
  let goal=from,near=1e9;for(let i=0;i<cost.length;i++)if(cost[i]<1e8){const [a,b]=mid(i),q=hypot(a-bx,b-bz)+cost[i]*.002;if(q<near){near=q;goal=i;}}
  const line:[number,number][]=[];for(let i=goal;i!==from&&i>=0;i=back[i])line.unshift(mid(i));
  if(this.at(bx,bz)>=r&&hypot(line.length?line[line.length-1][0]-bx:ax-bx,line.length?line[line.length-1][1]-bz:az-bz)<.6)line.push([bx,bz]);
    const out:[number,number][]=[];let here:[number,number]=[ax,az],i=0;while(i<line.length){let j=line.length-1;while(j>i&&!this.clear(...here,...line[j],r-.01))j--;out.push(line[j]);here=line[j];i=j+1;}
  return out;
 }
}
/** Following a route on your own feet: around the corners, and another look at the way when something catches a shoulder. */
export class Trail{
 path:[number,number][]=[];private to:[number,number]=[0,0];private tries=0;private near=1e9;private idle=0;private body:number;
 constructor(private legs:Walker){this.body=legs.r;}
 stop(){this.path=[];this.legs.r=this.body;}
 /** False when you are as close as you can get. */
 go(f:Floor,x:number,z:number){
  const l=this.legs;this.stop();this.to=[x,z];this.tries=0;this.near=1e9;this.idle=l.stuck=0;this.look(f);
  // Shut in for good. Nobody should ever be, so squeeze out to the nearest open floor.
  if(!this.path.length&&hypot(x-l.x,z-l.z)>.5){[l.x,l.z]=f.open(l.x,l.z,this.body+.05);this.look(f);}
  return this.path.length>0;
 }
 private look(f:Floor){this.path=f.route(this.legs.x,this.legs.z,...this.to,this.body+.01);}
 /** Which way to walk next, or null once you are there. */
 lead(f:Floor,dt:number):[number,number]|null{
  const l=this.legs;this.idle+=dt;
  while(this.path.length){
   const [x,z]=this.path[0],dx=x-l.x,dz=z-l.z,d=hypot(dx,dz),last=this.path.length===1;
   // Cut the corner once you can see around it. In a gap barely as wide as you are, get to the middle of it first.
   const snug=!last&&f.at(l.x,l.z)<this.body+.006;
   if(d<(snug?.03:.07)||!last&&d<.16&&(!snug&&d<.09||f.clear(l.x,l.z,...this.path[1],l.r-.004))){this.path.shift();this.near=1e9;this.idle=0;continue;}
   if(d<this.near-.02){this.near=d;this.idle=0;}
   if(l.stuck>.3||this.idle>.8){
    // Caught on something. Shoulders in, and another look at the way from here.
    if(++this.tries>4)break;l.r=this.body-.04;l.stuck=this.idle=0;this.near=1e9;this.look(f);continue;
   }
   const ease=last||snug?min(.89,.22+d/.7):.89;return [dx/d*ease,dz/d*ease];
  }this.stop();return null;
 }
}
/** Exact distance, in cells, from every cell to the nearest one that is `to`. */
function spread(map:Uint8Array,w:number,d:number,to:0|1){
 const f=new Float32Array(w*d),n=max(w,d),v=new Int32Array(n),z=new Float32Array(n+1),g=new Float32Array(n);
 for(let i=0;i<f.length;i++)f[i]=map[i]===to?0:1e8;
 const line=(o:number,s:number,m:number)=>{
  for(let q=0;q<m;q++)g[q]=f[o+q*s];let k=0;v[0]=0;z[0]=-1e9;z[1]=1e9;
  for(let q=1;q<m;q++){let t:number;do{const p=v[k];t=(g[q]+q*q-g[p]-p*p)/(2*q-2*p);}while(t<=z[k]&&--k>-1);k++;v[k]=q;z[k]=t;z[k+1]=1e9;}
  k=0;for(let q=0;q<m;q++){while(z[k+1]<q)k++;f[o+q*s]=(q-v[k])**2+g[v[k]];}
 };
 for(let x=0;x<w;x++)line(x,w,d);for(let y=0;y<d;y++)line(y*w,1,w);
 for(let i=0;i<f.length;i++)f[i]=Math.sqrt(min(f[i],1e6));return f;
}
