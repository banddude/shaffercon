import * as T from 'three';
import type {Point,Shift,Sound} from './game';
import {paint as p} from './view';

// One additive draw for all the arcs, ribbons, glints and shock waves. The
// two end points are in world space. Extrude strokes in camera space so
// they're legible even as the camera swings down to the roof for the title.
const vertex = `
  attribute vec4 originRadius;
  attribute vec4 endKind;
  attribute vec4 paintLevel;
  varying vec4 colorLevel;
  varying vec3 local;
  varying float kind;
  void main() {
    vec2 q = position.xy;
    kind = endKind.w;
    colorLevel = paintLevel;
    float radius = originRadius.w;
    vec4 v = modelViewMatrix * vec4(originRadius.xyz,1.);
    local = vec3(q,0.);
    if (kind < .5) {
      vec4 b = modelViewMatrix * vec4(endKind.xyz,1.);
      // Perspective projection can shorten a stroke aimed toward the eye.
      vec2 delta = b.xy * v.z / min(-.001,b.z) - v.xy;
      float len = length(delta);
      vec2 dir = len > .0001 ? delta/len : vec2(1.,0.);
      v = mix(v,b,q.x*.5+.5);
      v.xy += (dir*q.x + vec2(-dir.y,dir.x)*q.y)*radius;
      float halfLength = len*.5/radius;
      local = vec3(q.x*(1.+halfLength), q.y, halfLength);
    } else if (kind < 1.5) {
      v.xy += q*radius;
    } else {
      v += modelViewMatrix * vec4(q.x*radius,0.,-q.y*radius,0.);
      local.z = radius;
    }
    gl_Position = projectionMatrix * v;
  }
`;
const fragment = `
  varying vec4 colorLevel;
  varying vec3 local;
  varying float kind;
  void main() {
    float d;
    if(kind < .5) {
      d = length(vec2(max(0.,abs(local.x)-local.z),local.y));
    } else if(kind < 1.5) {
      d = length(local.xy);
    } else {
      d = abs(length(local.xy)-.91)*min(14.,max(3.,local.z*3.6));
    }
    float aa = clamp(fwidth(d)*.5,.008,.44);
    float core = 1.-smoothstep(.07-aa,.13+aa,d);
    float haze = max(0.,1.-d);
    haze = haze*haze*haze;
    vec3 light = colorLevel.rgb*(.69*haze+.34*core) + vec3(.8*core);
    if(kind>.5 && kind<1.5) {
      // Soft falloff, with no opaque white disc covering the pickup.
      light = colorLevel.rgb*haze;
    }
    gl_FragColor=vec4(light*colorLevel.a,1.);
  }
`;

type Pulse = { age:number; kind:Sound; x:number; z:number; duration:number };
const TAU = 2*Math.PI;
const max = 480;

export function effects(scene:T.Scene,game:Shift) {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const geo=new T.InstancedBufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geo.setIndex([0,1,2,0,2,3]);
  function attribute(name:string) {
    const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4);
    a.setUsage(T.DynamicDrawUsage);
    geo.setAttribute(name,a);
    return a;
  }
  const start=attribute('originRadius'),end=attribute('endKind'),paint=attribute('paintLevel');
  const buffers=[start,end,paint];
  const material=new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false,
  });
  const mesh=new T.Mesh(geo,material);
  mesh.name='Arc light';
  geo.instanceCount=0;
  mesh.frustumCulled=false;mesh.renderOrder=5;
  scene.add(mesh);
  const pulses:Pulse[]=[];
  let count=0,clock=0;
  function stroke(x:number,y:number,z:number,a:number,b:number,c:number,r:number,col:number,level:number,kind=0) {
    if(count>=max || level<.006)return;
    start.setXYZW(count,x,y,z,r);
    end.setXYZW(count,a,b,c,kind);
    paint.setXYZW(count,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,level);
    count++;
  }
  function glow(x:number,y:number,z:number,r:number,col:number,level:number) {
    stroke(x,y,z,x,y,z,r,col,level,1);
  }
  function ring(x:number,y:number,z:number,r:number,col:number,level:number) {
    stroke(x,y,z,x,y,z,r,col,level,2);
  }
  // Each discharge uses a coherent, slowly shifting path and tapered forks.
  // End points stay pinned to the terminals, even for a moving target.
  function arc(x:number,y:number,z:number,a:number,b:number,c:number,col:number,weight:number,
               intensity:number,seed:number,lift:number) {
    const d=Math.hypot(a-x,b-y,c-z);
    const steps=Math.min(21,Math.max(6,Math.ceil(d*2.6)));
    const amplitude=Math.min(.49,.16*d);
    const speed=clock*24+seed*9;
    let lx=x,ly=y,lz=z;
    for(let i=1;i<=steps;i++){
      const u=i/steps, span=4*u*(1-u);
      const jiggle=span*amplitude;
      const dx=Math.sin(speed+i*4.57), dz=Math.cos(speed*.91+i*2.28);
      const nx=x+(a-x)*u+dx*jiggle;
      const ny=y+(b-y)*u+span*lift+Math.cos(speed*1.15+i*3.59)*jiggle;
      const nz=z+(c-z)*u+dz*jiggle;
      stroke(lx,ly,lz,nx,ny,nz,weight,col,intensity*.78);
      if(i%3===1)glow(nx,ny,nz,weight*2.1,col,intensity*.31);
      if(i%5===3 && i<steps-1) {
        const arm=jiggle*.94;
        const fx=nx+arm*dx, fy=ny+arm, fz=nz+arm*dz;
        stroke(nx,ny,nz,fx,fy,fz,weight*.54,col,intensity*.53);
        stroke(fx,fy,fz,fx+arm*dz,fy+arm*.42,fz-arm*dx,weight*.32,col,intensity*.32);
      }
      lx=nx;ly=ny;lz=nz;
    }
    glow(a,b,c,weight*3.7,col,intensity);
  }

  const trail=Array.from({length:18},()=>({x:0,y:0,z:0,age:1}));
  let head=0, priorDash=false;
  function dashTrail(dt:number) {
    for(const q of trail) q.age+=dt;
    if(game.dash>0 || priorDash) {
      const last=trail[head];
      const hero=game.player;
      if(last.age>.14 || Math.hypot(last.x-hero.x,last.z-hero.z)>.075) {
        head=(head+1)%trail.length;
        const q=trail[head];
        q.x=hero.x; q.y=.74+Math.sin(Math.PI*game.dash/.21)*.35;q.z=hero.z;q.age=0;
      }
    }
    priorDash=game.dash>0;
    const face=game.facing;
    for(let i=0;i<trail.length-1;i++) {
      const a=trail[(head-i+trail.length)%trail.length], b=trail[(head-i-1+trail.length)%trail.length];
      if(b.age>.21)break;
      const fade=1-b.age/.21;
      for(let k=-1;k<=1;k++) {
        const off=k*.32, h=k*.225;
        stroke(a.x+face.z*off,a.y+h,a.z-face.x*off,b.x+face.z*off,b.y+h,b.z-face.x*off,
          (k===0 ? .45 : .2)*(.48+.52*fade),k===0?p.blue:p.mint,.92*fade);
      }
    }
  }
  function burst(s:Sound,pos:Point) {
    const kind=s;
    if(kind==='start') {
      pulses.length=0;
      for(const q of trail)q.age=1;
      priorDash=false;
    }
    if(reduced)return;
    if(kind==='dash') {
      trail[head].x=pos.x;trail[head].y=.74;trail[head].z=pos.z;trail[head].age=0;
      return;
    }
    if(!['surge','light','perfect','stun','fuse','miss','hit'].includes(kind))return;
    const duration=kind==='surge' ? .78 : (kind==='perfect' || kind==='light') ? .69 : kind==='stun' ? .48 : .3;
    if(pulses.length>=12)pulses.shift();
    pulses.push({kind,x:pos.x,z:pos.z,duration,age:0});
  }

  function draw(t:number,dt:number) {
    count=0;
    clock=reduced ? 0:t;
    const hero=game.player;
    const idle=game.phase==='intro';
    const target=game.active>=0 ? game.boxes[game.active] : game.carrying ? game.target : null;
    const overdrive=game.overdrive;
    // A loose spiral of four hot motes around each unused fuse.
    for(let i=0;i<game.fuses.length;i++) {
      const f=game.fuses[i];
      if(f.used)continue;
      const y=.9+.15*Math.sin(3*clock+i);
      glow(f.x,y,f.z,1.14,p.blue,idle?.51:.81);
      if(reduced)continue;
      for(let j=0;j<4;j++) {
        const u=(clock*.64+j*.25+i*.34)%1;
        const a=clock*2.85+j*2.4+i, r=.41+.14*Math.sin(a);
        const x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;
        stroke(x,.2+u*1.38,z,x,.25+u*1.39,z,.078,p.blue,.69*Math.sin(u*Math.PI));
      }
    }
    if(target && game.carrying) {
      const x=target.x,z=target.z;
      glow(x,2.08,z,1.44,p.gold,.64+.13*Math.sin(clock*4));
      ring(x,.061,z,1.53,p.gold,.44);
      if(!reduced)for(let j=0;j<6;j++){
        const a=clock*2+j*TAU/6, u=(clock*.9+j/6)%1;
        const dx=x+Math.sin(a)*.89, dz=z+Math.cos(a)*.79;
        stroke(dx,u*2.07,dz,dx,u*2.07+.12,dz,.1,p.gold,.74*Math.sin(u*Math.PI));
      }
      if(game.active>=0 && !reduced) {
        const dx=Math.sin(game.angle),dz=Math.cos(game.angle);
        const color=game.hit?p.mint:p.blue;
        // Bow the charge around the cabinet so the lock stays visible when
        // the character and cabinet overlap from the elevated camera.
        for(const side of [-1,1]) {
          const tipX=x+dz*side*.88-dx*.23,tipZ=z-dx*side*.88-dz*.23;
          const height=2.28+.15*Math.sin(clock*6+side);
          arc(hero.x+dx*.44+dz*side*.39,1.09,hero.z+dz*.44-dx*side*.39,
            tipX,height,tipZ,color,.148,.77,side,.11);
          arc(tipX,height,tipZ,x+dz*side*.27,2.05,z-dx*side*.27,color,.125,.83,side*4,.21);
        }
      }
    }
    if(overdrive>0 || idle) {
      const color=idle?p.blue:p.mint;
      glow(hero.x,.96,hero.z,1.75,color,idle?.23:.41);
      if(!idle) {
        ring(hero.x,.087,hero.z,1.08,color,.72);
        for(let i=0;i<3;i++) {
          const a=clock*3.15+i*TAU/3;
          glow(hero.x+Math.cos(a)*.48,1.07+.32*Math.sin(a),hero.z+Math.sin(a)*.45,.94,p.mint,.33);
        }
      }
      if(!reduced)for(let j=0;j<8;j++) {
        const a=j*2.4+clock*(idle?.58:3.5),v=(clock*(idle?.32:.91)+j*.125)%1;
        const x=hero.x+Math.cos(a)*.82,z=hero.z+.64*Math.sin(a);
        stroke(x,v*1.92+.12,z,x,v*1.92+(idle?.18:.31),z,.075,color,(idle?.63:.79)*Math.sin(v*Math.PI));
      }
    }
    if(!reduced)dashTrail(dt);
    for(let i=pulses.length-1;i>=0;i--) {
      const wave=pulses[i];
      wave.age+=dt;
      const u=wave.age/wave.duration;
      if(u>=1){pulses.splice(i,1);continue;}
      const {kind,x,z}=wave;
      const cabinet=kind==='perfect'||kind==='light',surge=kind==='surge';
      const color=kind==='hit'||kind==='miss'?p.hot:kind==='perfect'?p.gold:kind==='light'?p.mint:p.blue;
      const fade=1-u;
      const range=surge?9:cabinet?3.25:kind==='stun'?2.2:1.2;
      ring(x,.125,z,.52+range*(1-fade*fade),color,fade*.91);
      if(surge || cabinet)ring(x,.165,z,.6+range*u,color,fade*.6);
      glow(x,cabinet?2.11:1,z,1.85+u,color,fade*fade*1.64);
      if(surge && u<.74) {
        for(let k=0;k<game.drones.length;k++) {
          const d=game.drones[k];
          arc(x,1.37,z,d.x,d.stun?.5:1.25,d.z,p.blue,.23,1-u/.74,k,1.17);
        }
      }
      if(cabinet && game.level===4 && !idle && u<.85) {
        const bx=game.bossX;
        arc(x,2.05,z,bx,2.45,-7.8,p.blue,.32,1-u/.85,2,1.65);
        arc(x,2.06,z,bx,2.45,-7.8,color,.16,.74*(1-u/.85),6,1.55);
      }
      if(kind==='stun'&&u<.53)arc(x-.62,.63,z,x+.62,.66,z,p.mint,.13,1-u,4,.64);
    }
    for(const a of buffers) {
      a.clearUpdateRanges();
      if(count) {a.addUpdateRange(0,count*4); a.needsUpdate=true;}
    }
    geo.instanceCount=count;
  }
  return { draw,burst,dispose() {
    scene.remove(mesh);
    geo.dispose();
    material.dispose();
    pulses.length=0;
  }};
}
