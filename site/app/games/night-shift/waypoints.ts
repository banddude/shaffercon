import type { Point, Shift } from './game';

// Half-extents include the player's collision radius, matching Shift.step.
type Solid = Point & { w:number; h:number; box:boolean };
type Ring = Point & { r:number };
const X=9.48, Z=6.46, EPS=1e-6;
const limit=(n:number,r:number)=>Math.max(-r,Math.min(n,r));
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const gap=(p:Point,b:Solid)=>Math.max(Math.abs(p.x-b.x)-b.w,Math.abs(p.z-b.z)-b.h);

// Clip the segment against each axis. Travel along an edge is allowed.
// Ease the margin at either endpoint so a player against a wall can walk away.
function clear(a:Point,b:Point,solids:Solid[],rings:Ring[],margin:number) {
  const dx=b.x-a.x,dz=b.z-a.z;
  for (const s of solids) {
    const pad=Math.min(margin,gap(a,s),gap(b,s))-EPS;
    const w=s.w+pad,h=s.h+pad;
    const x=s.x-a.x,z=s.z-a.z;
    let low=0,high=1;
    if (Math.abs(dx)<EPS) {
      if (Math.abs(x)>=w) continue;
    } else {
      low=Math.max(low,(x-Math.sign(dx)*w)/dx);
      high=Math.min(high,(x+Math.sign(dx)*w)/dx);
    }
    if (Math.abs(dz)<EPS) {
      if (Math.abs(z)>=h) continue;
    } else {
      low=Math.max(low,(z-Math.sign(dz)*h)/dz);
      high=Math.min(high,(z+Math.sign(dz)*h)/dz);
    }
    if (low<high) return false;
  }
  for (const s of rings) {
    const t=Math.max(0,Math.min(1,((s.x-a.x)*dx+(s.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    if ((s.x-a.x-dx*t)**2+(s.z-a.z-dz*t)**2 < s.r*s.r-EPS) return false;
  }
  return true;
}

// Shortest visible polyline via padded corners. Only compute on a new tap.
// Rings discourage triggering a different cabinet or collecting a different fuse.
export function planRoute(game:Shift,goal:Point):Point[] {
  if (!Number.isFinite(goal.x)||!Number.isFinite(goal.z)) return [];
  const start=game.player;
  const end={x:limit(goal.x,X),z:limit(goal.z,Z)};
  const solids:Solid[]=[
    ...game.boxes.map(p=>({...p,w:1.02,h:.83,box:true})),
    ...game.vents.map(p=>({...p,w:1.37,h:1.04,box:false})),
  ];
  const blocked=solids.find(s=>gap(end,s)<0);
  const targets:Point[]=[];
  if (!blocked) targets.push(end);
  else {
    // Reach a cabinet from any accessible face, never its solid center.
    const s=blocked;
    for (const sign of [-1,1]) {
      targets.push({x:s.x+sign*(s.w+.1),z:s.z+limit(end.z-s.z,s.box ? .51 : s.h)});
      targets.push({x:s.x+limit(end.x-s.x,s.box ? .8 : s.w),z:s.z+sign*(s.h+.1)});
    }
  }
  const pickup=game.fuses.find(f=>!f.used&&distance(f,end)<.5);
  const avoid=game.carrying ? game.boxes.filter(b=>!b.lit && distance(b,end)>1.84)
    : pickup ? game.fuses.filter(f=>!f.used && f!==pickup) : [];
  const interaction=game.carrying?1.84:game.boost?1.75:1.05;
  const rings=avoid.map(p=>({...p,r:Math.min(interaction+.19,distance(start,p),distance(end,p))}));

  function solve(zones:Ring[],margin:number):Point[]|null {
    const nodes:Point[]=[start];
    function add(p:Point) {
      if (Math.abs(p.x)>X||Math.abs(p.z)>Z||solids.some(s=>gap(p,s)<-EPS)) return;
      if (zones.some(s=>distance(p,s)<s.r-EPS)) return;
      nodes.push(p);
    }
    targets.forEach(add);
    const lastTarget=nodes.length-1;
    if (!lastTarget) return null;
    if (lastTarget===1 && clear(start,nodes[1],solids,zones,margin))
      return distance(start,nodes[1])>EPS ? [nodes[1]] : [];
    for (const s of solids) for (const x of [-1,1]) for(const z of [-1,1])
      add({x:s.x+x*(s.w+margin+.08),z:s.z+z*(s.h+margin+.08)});
    for (const ring of zones) for(let i=0;i<10;i++) {
      const a=i*Math.PI/5,r=ring.r/Math.cos(Math.PI/10)+.04;
      add({x:ring.x+r*Math.cos(a),z:ring.z+r*Math.sin(a)});
    }
    const cost=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=nodes.map(()=>false);
    cost[0]=0;
    // Dijkstra with a small turn penalty. Prefer a face close to the tap
    // over a large shortcut to the opposite face of the same obstacle.
    for (;;) {
      let i=-1;
      for (let k=0;k<nodes.length;k++) if (!seen[k] && cost[k]<(i<0?Infinity:cost[i])) i=k;
      if (i<0) return null;
      if (i>0 && i<=lastTarget) {
        const result:Point[]=[];
        for (let n=i;n>0;n=prev[n]) if(distance(nodes[n],start)>EPS) result.push(nodes[n]);
        return result.reverse();
      }
      seen[i]=true;
      for (let j=1;j<nodes.length;j++) {
        if(seen[j]) continue;
        const next=cost[i]+distance(nodes[i],nodes[j])+.06+(j<=lastTarget?4*distance(end,nodes[j]):0);
        if(next>=cost[j]||!clear(nodes[i],nodes[j],solids,zones,margin)) continue;
        cost[j]=next;prev[j]=i;
      }
    }
  }
  // A narrow passage may fit the character but not the preferred turning
  // margin. Physical barriers always apply, even if a trigger is unavoidable.
  return solve(rings,.16) ?? solve(rings,0) ?? solve([],0) ?? [];
}
