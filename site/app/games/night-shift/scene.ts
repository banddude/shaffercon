import * as T from 'three';
import {makeCity} from './city';
import {electrician, cabinet, drone} from './models';
import {paint as p, ink, type View} from './view';
import {clamp,type Shift,type Sound,type Point} from './game';

function deck(){
  const canvas=document.createElement('canvas');
  canvas.width=1600; canvas.height=1120;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=ink(p.seam);ctx.fillRect(0,0,1600,1120);
  for(let j=0;j<7;j++)for(let i=0;i<10;i++){
    ctx.fillStyle=ink((i+j)%3===0?p.tile:p.steel);
    ctx.fillRect(i*160+1,j*160+1,158,158);
    ctx.fillStyle=ink(p.seam);
    for(const u of [8,152])for(const v of [8,152])ctx.fillRect(i*160+u,j*160+v,3,3);
  }
  ctx.strokeStyle=ink(p.paint);ctx.lineWidth=3;ctx.setLineDash([14,10]);
  ctx.strokeRect(42,42,1516,1036);
  ctx.setLineDash([]);
  ctx.textAlign='center';ctx.fillStyle=ink(p.paint);ctx.font='900 50px sans-serif';
  ctx.fillText('S H A F F E R',800,1025);
  for(let i=0;i<30;i++){
    const x=60+50*i;
    ctx.fillStyle=ink(i%2?p.gold:p.edge);
    for(const y of [14,1088]){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+48,y);ctx.lineTo(x+36,y+16);ctx.lineTo(x-12,y+16);ctx.fill();
    }
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
}

function dispose(node:T.Object3D){
  const geo=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
  node.traverse(obj=>{
    if(obj instanceof T.Mesh || obj instanceof T.Line || obj instanceof T.Points){
      geo.add(obj.geometry);
      (Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));
    }
  });
  materials.forEach(m=>{if('map' in m && m.map instanceof T.Texture)m.map.dispose();m.dispose();});
  geo.forEach(g=>g.dispose());
}

export function render3d(canvas:HTMLCanvasElement,game:Shift):View{
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(49,1,.14,145);
  const scene=new T.Scene();
  scene.background=new T.Color(p.sky);scene.fog=new T.Fog(p.sky,31,92);
  const sun=new T.DirectionalLight(p.sun,2.0);
  sun.position.set(-6,11,8);
  const rim=new T.DirectionalLight(p.blue,.85);
  rim.position.set(6,3,-5);
  scene.add(sun,rim,new T.HemisphereLight(p.hemi,p.under,1.88));
  const character=electrician();
  scene.add(character.root);
  const unit=new T.BoxGeometry();
  function block(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,col:number,glow=false){
    const material=glow?new T.MeshBasicMaterial({color:col}):new T.MeshLambertMaterial({color:col});
    const m=new T.Mesh(unit,material);m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  function ring(parent:T.Object3D,x:number,z:number,size:number,col:number,thick=.075){
    const m=new T.Mesh(new T.RingGeometry(size-thick,size,40),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
    m.rotation.x=-Math.PI*.5;m.position.set(x,.032,z);parent.add(m);return m;
  }
  const shadowMat=new T.MeshBasicMaterial({color:p.edge,transparent:true,opacity:.59,depthWrite:false});
  function shadow(x:number,z:number,size:number){
    const m=new T.Mesh(new T.CircleGeometry(size,24),shadowMat);m.rotation.x=-Math.PI*.5;m.position.set(x,.018,z);
    scene.add(m);return m;
  }
  const playerShadow=shadow(0,0,.63);
  const floor=new T.Mesh(new T.PlaneGeometry(20,14),new T.MeshLambertMaterial({map:deck()}));
  floor.rotation.x=-Math.PI/2;scene.add(floor);
  block(scene,0,-4.55,0,20,9,14,p.deck);
  for(const side of [-1,1]){
    block(scene,side*10,.12,0,.19,.27,14,p.aluminum);
    block(scene,0,.12,side*7,20,.27,.19,p.aluminum);
    block(scene,side*10,.28,0,.065,.05,14,p.blue,true);
    for(const x of [-9.85,-4.8,4.8,9.85]){
      block(scene,x,.23,side*7,.32,.54,.33,p.edge);
      block(scene,x,.57,side*7,.22,.18,.22,p.hot,true);
    }
  }
  // The front of the player's building also lights up during the shift.
  const windows=new T.InstancedMesh(unit,new T.MeshBasicMaterial(),66);
  const matrix=new T.Object3D();
  for(let i=0;i<66;i++){
    matrix.scale.set(.59,.87,.035);
    matrix.position.set((i%22-10.5)*.876,-1.52-Math.floor(i/22)*1.82,7.05);
    matrix.updateMatrix();windows.setMatrixAt(i,matrix.matrix);
    windows.setColorAt(i,new T.Color((i*7)%11<3?p.gold:p.blue));
  }
  windows.frustumCulled=false;
  scene.add(windows);
  const city=makeCity(scene,game.level);
  const stations=game.boxes.map((b,i)=>{
    const a=cabinet(i);a.root.position.set(b.x,0,b.z);scene.add(a.root);
    shadow(b.x,b.z,1.07).scale.z=.8;
    const r=ring(scene,b.x,b.z,1.22,p.gold);
    // An illuminated cable leads from each cabinet to the rooftop perimeter.
    const wall=b.z<0?-7:7;
    const wire=block(scene,b.x,.022,(wall+b.z)/2,.085,.02,Math.abs(wall-b.z),p.edge,true);
    return {...a,r,wire};
  });
  game.vents.forEach(v=>{
    block(scene,v.x,.37,v.z,1.97,.74,1.32,p.aluminum);
    block(scene,v.x,.36,v.z+.67,1.74,.52,.04,p.deck);
    for(let j=0;j<3;j++)block(scene,v.x,.2+j*.16,v.z+.703,1.67,.04,.04,p.steel);
    for(const s of [-.46,.46]){
      const circle=ring(scene,v.x+s,v.z,.435,p.deck,.435);circle.position.y=.751;
      const edge=ring(scene,v.x+s,v.z,.29,p.paint,.06);edge.position.y=.757;
    }
  });
  function fuse(){
    const g=new T.Group();
    const tube=(rad:number,h:number,y:number,col:number)=>{
      const cell=new T.Mesh(new T.CylinderGeometry(rad,rad,h,8),new T.MeshBasicMaterial({color:col}));
      cell.position.y=y;g.add(cell);
    };
    tube(.193,.57,0,p.blue);tube(.244,.14,-.32,p.white);tube(.244,.14,.32,p.white);
    tube(.253,.056,-.237,p.edge);tube(.253,.056,.237,p.edge);
    const light=block(g,0,0,.187,.064,.38,.02,p.white,true);light.rotation.z=.16;
    scene.add(g);return g;
  }
  const items=game.fuses.map(f=>({token:fuse(),base:ring(scene,f.x,f.z,.63,p.blue)}));
  const pack=fuse();pack.scale.setScalar(.7);
  const marker=new T.Group();scene.add(marker);
  for(const s of [-1,1]){
    const chevron=block(marker,s*.19,0,0,.145,.11,.59,p.white,true);
    chevron.rotation.y=-s*.76;
  }
  const halo=ring(scene,0,0,.64,p.white,.045);
  const drones=game.drones.map((_,i)=>{
    const bot=drone();scene.add(bot);
    const [x,z,dx,dz]=game.job.drones[i];
    const path=new T.BufferGeometry().setFromPoints([new T.Vector3(x-dx,.048,z-dz),new T.Vector3(x+dx,.048,z+dz)]);
    const line=new T.Line(path,new T.LineDashedMaterial({color:p.hot,dashSize:.19,gapSize:.16,transparent:true,opacity:.64}));
    line.computeLineDistances();scene.add(line);
    return {bot,shadow:shadow(x,z,.61),danger:ring(scene,x,z,.69,p.hot)};
  });
  const spark=new T.InstancedMesh(new T.BoxGeometry(.1,.1,.1),new T.MeshBasicMaterial(),96);
  spark.frustumCulled=false;spark.count=0;scene.add(spark);
  const dummy=new T.Object3D(),trace=new T.Color();
  const sparks:{x:number;y:number;z:number;vx:number;vy:number;vz:number;life:number;col:number}[]=[];
  function burst(sound:Sound,pos:Point){
    const many=sound==='won'||sound==='clear';
    const col=sound==='hit'||sound==='miss'?p.hot:sound==='fuse'||sound==='dash'?p.blue:p.gold;
    for(let i=0;i<(many?64:sound==='dash'?9:20);i++){
      const a=Math.random()*Math.PI*2,s=(1+Math.random()*3)*(many?2:1);
      sparks.push({x:pos.x,y:.7,z:pos.z,vx:s*Math.cos(a),vz:s*Math.sin(a),vy:Math.random()*(many?11:5),life:.35+Math.random()*(many?1.4:.43),col:many&&i%2?p.mint:col});
    }
    if(sparks.length>96)sparks.splice(0,sparks.length-96);
  }
  let width=0,height=0,axisX=0,axisZ=0;
  const eye=new T.Vector3(),aim=new T.Vector3();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(t:number,dt:number){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.max(.65,Math.min(devicePixelRatio||1,1.65,Math.sqrt(1630000/(w*h)))));
      renderer.setSize(w,h,false);camera.aspect=w/h;
    }
    const pos=game.player,intro=game.phase==='intro',view=w/h;
    if(intro){
      const wave=reduced?0:Math.sin(t*.4);
      const narrow=view<1.12;
      eye.set(1.35+wave*.65,2.0+wave*.09,pos.z+(narrow?4.8:3.9));
      aim.set(narrow?0:-1.52,narrow?.39:1.07,pos.z+.1);
      camera.fov=narrow?46:38;
    }else{
      const k=1-Math.exp(-dt*8);
      const zoom=view<.93?1.14:view>1.92?.86:1;
      const cx=clamp(pos.x*.88,-Math.max(0,10-view*6.4),Math.max(0,10-view*6.4));
      const cz=clamp(pos.z*.58,-2.9,2.9);
      axisX+=(cx-axisX)*k;axisZ+=(cz-axisZ)*k;
      eye.set(axisX+.8,zoom*13.9,axisZ+zoom*12.8);
      aim.set(axisX,.48,axisZ);
      camera.fov=49;
    }
    camera.position.copy(eye);camera.lookAt(aim);camera.updateProjectionMatrix();
    city.update(t,dt,intro?.78:game.done/game.boxes.length);
    windows.count=Math.floor(66*game.done/game.boxes.length);
    const avatar=character.root;
    avatar.position.set(pos.x,game.dash?Math.sin(game.dash/.21*Math.PI)*.35:0,pos.z);
    avatar.rotation.y=intro?.28:game.angle;
    character.animate(t,dt,Math.min(1,Math.hypot(game.velocity.x,game.velocity.z)/5.35),game.active>=0);
    playerShadow.position.set(pos.x,.017,pos.z);
    halo.position.set(pos.x,.044,pos.z);
    halo.visible=!intro;
    halo.material.color.setHex(game.invuln>0&&Math.floor(t*8)%2?p.hot:game.carrying?p.gold:p.white);
    const target=game.target;
    const angle=Math.atan2(target.x-pos.x,target.z-pos.z);
    marker.visible=!intro && game.active<0 && game.done<game.boxes.length;
    const range=1.64+.15*Math.sin(t*5);
    marker.position.set(pos.x+range*Math.sin(angle),.23,pos.z+range*Math.cos(angle));marker.rotation.y=angle;
    pack.visible=game.carrying;
    pack.position.set(pos.x,2.32+.1*Math.sin(t*4),pos.z);pack.rotation.z=.46;
    items.forEach(({token,base},i)=>{
      const f=game.fuses[i];token.visible=base.visible=!f.used;
      token.position.set(f.x,.9+.15*Math.sin(3*t+i),f.z);
      token.rotation.set(.21,1.2*t,.34);
      base.scale.setScalar(1+.15*Math.sin(4*t+i));
    });
    stations.forEach(({setPowered,r,wire},i)=>{
      const b=game.boxes[i];setPowered(b.lit);r.material.color.setHex(b.lit?p.mint:p.gold);
      r.scale.setScalar(game.carrying&&!b.lit?1.2+Math.sin(t*5)*.13:1);
      wire.material.color.setHex(b.lit?p.mint:p.edge);
    });
    drones.forEach(({bot,shadow,danger},i)=>{
      const d=game.drones[i];
      bot.position.set(d.x,(d.stun?.48:1.21)+.12*Math.sin(t*5+i),d.z);
      shadow.position.set(d.x,.02,d.z);
      danger.position.set(d.x,.046,d.z);danger.visible=!d.stun;
      bot.rotation.set(d.stun?.7:0,Math.sin(t*1.8+i)*.4,d.stun?1.24:Math.sin(t*4)*.12);
    });
    for(let i=sparks.length-1;i>=0;i--){
      const q=sparks[i];q.life-=dt;q.vy-=dt*9;q.y+=dt*q.vy;q.x+=dt*q.vx;q.z+=dt*q.vz;
      if(q.life<=0||q.y<0)sparks.splice(i,1);
    }
    spark.count=sparks.length;
    sparks.forEach((q,i)=>{
      dummy.position.set(q.x,q.y,q.z);dummy.rotation.set(q.y*2,q.vx*t,q.life*4);dummy.scale.setScalar(Math.min(1.4,q.life*4));dummy.updateMatrix();
      spark.setMatrixAt(i,dummy.matrix);spark.setColorAt(i,trace.setHex(q.col));
    });
    spark.instanceMatrix.needsUpdate=true;if(spark.instanceColor)spark.instanceColor.needsUpdate=true;
    renderer.render(scene,camera);
  }
  return {draw,burst,close:()=>{dispose(scene);spark.dispose();windows.dispose();renderer.dispose();}};
}
