import * as T from 'three';
import {effects} from './electric';
import {overlord} from './overlord';
import {makeCity} from './city';
import {electrician, cabinet, drone} from './models';
import {paint as p, ink, type View} from './view';
import {clamp,type Shift,type Sound,type Point} from './game';

function deck(level:number){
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
  const accent=[p.blue,p.mint,p.gold,p.violet,p.hot][level];
  ctx.globalAlpha=.24;ctx.lineWidth=6;ctx.strokeStyle=ink(accent);
  for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(800+side*735,130);ctx.lineTo(800+side*705,100);
    ctx.lineTo(800+side*105,100);ctx.lineTo(800+side*64,59);ctx.stroke();
    for(let i=0;i<6;i++){
      const x=800+side*(450+42*i);
      ctx.beginPath();ctx.moveTo(x,1010);ctx.lineTo(x+side*20,1030);ctx.lineTo(x,1050);ctx.stroke();
    }
  }
  ctx.fillStyle=ink(accent);ctx.font='900 122px sans-serif';ctx.fillText('0'+(level+1),800,608);
  ctx.globalAlpha=1;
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
  const floor=new T.Mesh(new T.PlaneGeometry(20,14),new T.MeshLambertMaterial({map:deck(game.level)}));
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
  const boss=game.level===4||game.level===0?overlord():null;
  if(boss)scene.add(boss.root);
  const danger=ring(scene,0,0,1,p.hot,.064);
  const zone=ring(scene,0,0,1,p.hot,1);
  zone.material.transparent=true;zone.material.depthWrite=false;
  const reticle=ring(scene,0,0,1,p.hot,.11);reticle.position.y=.08;
  const fire=block(scene,0,0,0,.14,1,.14,p.hot,true);
  const head=new T.Vector3(),foot=new T.Vector3(),up=new T.Vector3(0,1,0);
  let flash=0,impact=0,kick=0;
  const pathDots=new T.InstancedMesh(new T.SphereGeometry(.056,5,4),new T.MeshBasicMaterial({color:p.mint}),72);
  pathDots.frustumCulled=false;scene.add(pathDots);
  const goal=ring(scene,0,0,.45,p.mint,.062);
  const cells=game.chips.map(()=>{
    const g=new T.Group();
    const coin=new T.Mesh(new T.CylinderGeometry(.26,.26,.09,12),new T.MeshBasicMaterial({color:p.gold}));
    coin.rotation.x=Math.PI/2;g.add(coin);
    for(const side of [-1,1]){
      block(g,0,0,side*.052,.29,.067,.015,p.deck,true);
      block(g,0,0,side*.052,.067,.29,.015,p.deck,true);
    }
    scene.add(g);return g;
  });
  const fx=effects(scene,game);
  const spark=new T.InstancedMesh(new T.BoxGeometry(.1,.1,.1),new T.MeshBasicMaterial(),96);
  spark.frustumCulled=false;spark.count=0;scene.add(spark);
  const dummy=new T.Object3D(),trace=new T.Color();
  const sparks:{x:number;y:number;z:number;vx:number;vy:number;vz:number;life:number;col:number}[]=[];
  function burst(sound:Sound,pos:Point){
    fx.burst(sound,pos);
    if(sound==='hit'||sound==='perfect'||sound==='surge')impact=sound==='hit'?.13:.066;
    if(sound==='dash')kick=1;
    if(sound==='blast'){
      flash=.26;foot.set(pos.x,.05,pos.z);head.set(game.bossX,2.45,-7.8);
      const dir=head.clone().sub(foot);
      fire.position.lerpVectors(head,foot,.5);
      fire.scale.y=dir.length();fire.quaternion.setFromUnitVectors(up,dir.normalize());
    }
    if(sound==='warning')return;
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
  const ray=new T.Raycaster(), ground=new T.Plane(up,0), spot=new T.Vector3();
  function pick(x:number,y:number):Point|null{
    const rect=canvas.getBoundingClientRect();
    const nx=(x-rect.left)/rect.width*2-1,ny=1-(y-rect.top)/rect.height*2;
    ray.setFromCamera(new T.Vector2(nx,ny),camera);
    // Hit the visible top of the cabinet or fuse as well as its footprint.
    let snap:Point|null=null,best=Math.max(20,Math.min(44,rect.height*.045));
    for(const obj of game.carrying?game.boxes.filter(v=>!v.lit):game.fuses.filter(v=>!v.used)){
      spot.set(obj.x,.9,obj.z).project(camera);
      const d=Math.hypot((spot.x-nx)*rect.width*.5,(spot.y-ny)*rect.height*.5);
      if(d<best){snap=obj;best=d;}
    }
    if(snap)return {x:snap.x,z:snap.z};
    if(!ray.ray.intersectPlane(ground,spot))return null;
    return {x:spot.x,z:spot.z};
  }
  let ratio=1,slow=0;
  function draw(t:number,dt:number){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      ratio=Math.max(.65,Math.min(devicePixelRatio||1,1.65,Math.sqrt(1620000/(w*h))));
      renderer.setPixelRatio(ratio);
      renderer.setSize(w,h,false);camera.aspect=w/h;
    }
    const pos=game.player,intro=game.phase==='intro',view=w/h;
    if(game.phase==='run'&&dt>0&&ratio>.76){
      slow=dt>.041?slow+1:Math.max(0,slow-1);
      if(slow>=21){slow=0;ratio=Math.max(.75,ratio*.8);renderer.setPixelRatio(ratio);}
    }
    kick=Math.max(0,kick-dt*3.9);
    impact*=Math.exp(-dt*9);
    flash=Math.max(0,flash-dt);
    if(intro){
      const wave=reduced?0:Math.sin(t*.4);
      const narrow=view<1.12;
      eye.set(1.35+wave*.65,2.0+wave*.09,pos.z+(narrow?4.8:3.9));
      aim.set(narrow?0:-1.52,narrow?.39:1.07,pos.z+.1);
      camera.fov=narrow?46:38;
    }else{
      const k=1-Math.exp(-dt*8);
      const zoom=view<.93?1.14:view>1.92?.86:1;
      const bossView=game.level===4;
      const cx=clamp(pos.x*.88,-Math.max(0,10-view*6.4),Math.max(0,10-view*6.4));
      const cz=clamp(pos.z*.58,-2.9,2.9);
      axisX+=(cx-axisX)*k;axisZ+=(cz-axisZ)*k;
      eye.set(axisX+.8,zoom*13.9,axisZ+zoom*12.8);
      aim.set(axisX,.48,axisZ);
      if(bossView){eye.y+=2.95;eye.z-=.8;aim.z-=3.1;}
      if(!reduced){
        eye.x+=Math.sin(t*79)*impact;
        eye.y+=Math.sin(t*60)*impact;
      }
      camera.fov=49+(reduced?0:kick*3.6);
    }
    camera.position.copy(eye);camera.lookAt(aim);camera.updateProjectionMatrix();
    city.update(t,dt,intro?.78:game.done/game.boxes.length);
    windows.count=Math.floor(66*game.done/game.boxes.length);
    if(boss){
      boss.root.visible=intro||game.level===4;
      if(boss.root.visible){
        boss.root.position.set(intro?(view<1.12?-5.9:-5.58):game.bossX,intro?(view<1.12?1.42:2.03):2.45,-7.8);
        boss.root.rotation.y=intro?.32:Math.atan2(pos.x-game.bossX,pos.z+7.8)*.35;
        boss.root.scale.setScalar(intro?(view<1.12?.69:.82):1);
        boss.animate(t,dt,intro?1:1-game.done/game.boxes.length,intro?.6:game.bossCharge,game.bossHit);
      }
    }
    const a=game.strike;
    danger.visible=zone.visible=reticle.visible=!!a;
    if(a){
      for(const m of [danger,zone,reticle]){
        m.position.x=a.x;m.position.z=a.z;m.scale.setScalar(a.radius);
      }
      zone.material.opacity=.14+.22*game.bossCharge;
      reticle.scale.setScalar(a.radius*(1-game.bossCharge));
    }
    fire.visible=flash>0;
    pathDots.count=0;
    goal.visible=game.route.length>0;
    if(goal.visible){
      const dest=game.route[game.route.length-1];
      goal.position.set(dest.x,.07,dest.z);
      let last=pos;
      matrix.scale.setScalar(1);
      for(const node of game.route){
        const length=Math.hypot(node.x-last.x,node.z-last.z);
        for(let at=.26;at<length&&pathDots.count<72;at+=.32){
          matrix.position.set(last.x+(node.x-last.x)*at/length,.09,last.z+(node.z-last.z)*at/length);
          matrix.updateMatrix();pathDots.setMatrixAt(pathDots.count++,matrix.matrix);
        }
        last=node;
      }
      pathDots.instanceMatrix.needsUpdate=true;
    }
    cells.forEach((cell,i)=>{
      const q=game.chips[i];
      cell.visible=!intro&&!q.used;
      cell.position.set(q.x,.58+.11*Math.cos(t*3+i),q.z);cell.rotation.set(-.43,t*1.8,.12);
    });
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
    fx.draw(t,dt);
    renderer.render(scene,camera);
  }
  return {draw,pick,burst,close:()=>{fx.dispose();pathDots.dispose();dispose(scene);spark.dispose();windows.dispose();renderer.dispose();}};
}
