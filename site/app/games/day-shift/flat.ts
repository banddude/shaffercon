import { paint } from '../night-shift/view';
import { HALF_W as W, HALF_H as H, lakes, lots, parks, places, river, roads, type Pair } from './cityMap';
import {parked,sites} from './infill';
import {crosswalks,riverBar,skateLines,skateSolids,type Rail} from './rails';
import type {Adventure} from './adventure';
import { door, shoreline } from './cityGame';
import type {Point} from './travel';

const colors = Object.fromEntries(Object.entries(paint).map(([name, value]) =>
  [name, '#' + value.toString(16).padStart(6, '0')])) as Record<keyof typeof paint, string>;
const {edge, deck, steel, aluminum, gold, white, mint, hot, blue, sun, violet, lamp, under, hemi} = colors;
const tau = Math.PI * 2;
const shadow = edge + '44';
const roofs = [sun, under, white, mint, lamp, hemi];
const stops = [blue, mint, hot, gold, lamp, blue, violet, hot, white, mint, sun];

// The same north-up coordinates as the dispatch map, including the pick ray.
// Cache the pavement and plants once, then draw crisp buildings and actors at
// screen resolution. No WebGL context or image downloads are needed.
export function flat(canvas:HTMLCanvasElement, game:Adventure) {
  const screen = canvas.getContext('2d', {alpha:false});
  if (!screen) throw new Error('A fresh canvas is needed for the 2D city');
  const terrain = document.createElement('canvas');
  const grid = 8, tw=W+38, th=H+38;
  terrain.width = 2*tw*grid;
  terrain.height = 2*th*grid;
  let c = terrain.getContext('2d', {alpha:false})!;
  let w=0, h=0, scale=1, cx=0, cz=0;
  const visible = (x:number,z:number,r=8) => Math.abs(cx-x)<w/(2*scale)+r && Math.abs(cz-z)<h/(2*scale)+r;

  function fill(color:string, border=0, stroke=edge) {
    c.fillStyle=color;c.fill();
    if(border){c.strokeStyle=stroke;c.lineWidth=border;c.stroke();}
  }
  function box(x:number,z:number,a:number,b:number,color:string,r=0,border=0) {
    c.beginPath();
    if(r && c.roundRect)c.roundRect(x-a/2,z-b/2,a,b,r);
    else c.rect(x-a/2,z-b/2,a,b);
    fill(color,border);
  }
  function oval(x:number,z:number,a:number,b:number,color:string,border=0,stroke=edge) {
    c.beginPath();c.ellipse(x,z,a,b,0,0,tau);fill(color,border,stroke);
  }
  function chain(p:Pair[]) {
    c.beginPath();c.moveTo(...p[0]);
    for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
  }
  function line(p:Pair[],width:number,color:string) {
    chain(p);c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function poly(p:Pair[],color:string,border=0) {
    chain(p);c.closePath();fill(color,border);
  }
  function text(title:string,x:number,z:number,size:number,color:string,maxWidth:number) {
    c.font='900 '+size*32+'px Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.save();c.translate(x,z);c.scale(1/32,1/32);c.fillText(title,0,0,maxWidth*32);c.restore();
  }
  function bolt(x:number,z:number,k:number,color:string) {
    c.save();c.translate(x,z);c.scale(k,k);
    poly([[.09,-1],[-.62,.17],[-.12,.17],[-.22,1],[.65,-.25],[.12,-.25],[.42,-1]],color,.08);
    c.restore();
  }
  function palm(x:number,z:number,k:number) {
    c.save();c.translate(x,z);c.scale(k,k);
    oval(.4,.45,1.18,.91,shadow);
    for(let i=0;i<7;i++){
      c.rotate(tau/7);
      poly([[0,0],[.46,-.31],[.88,-.27],[1.32,.16],[.74,.05],[.6,.19],[.21,.26]],i%2?mint:steel,.075);
      line([[.08,0],[.72,-.09]],.08,white+'86');
    }
    oval(0,0,.21,.21,gold,.06);c.restore();
  }
  function drawLine(rail:Rail,active=false){
    const {a:u,b:v,kind}=rail;
    const axis:Pair[]=[[u.x,u.z],[v.x,v.z]];
    const dx=v.x-u.x,dz=v.z-u.z,len=Math.hypot(dx,dz);
    const width=Math.max(rail.width??.16,kind==='bar'?.34:.21);
    c.save();c.lineCap='butt';
    const tint=kind==='curb'?sun:kind==='bench'?gold:kind==='planter'?mint:kind==='bridge'?blue:aluminum;
    if(kind!=='curb')line([[u.x+.22,u.z+.3],[v.x+.22,v.z+.3]],width+.13,shadow);
    line(axis,width+.14,edge);line(axis,width,active?mint:tint);
    if(active||kind!=='curb')line(axis,.08,white);
    c.translate(u.x,u.z);c.rotate(Math.atan2(dz,dx));
    if(kind==='curb'&&!active){
      const tip=Math.min(1.7,len*.21);
      for(const x of [tip/2,len-tip/2])box(x,0,tip,width,hot);
    }else if(kind==='bar'||kind==='ledge'){
      for(const x of [.2,len*.5,len-.2])box(x,0,.22,width+.14,gold);
      if(rail.id!=='river-apron')for(const x of [-6.8,-6.1])line([[x-.33,-.45],[x+.04,0],[x-.33,.45]],.21,hot);
    }else if(kind==='bench'||kind==='planter'){
      for(const z of [-.23,.23])box(len/2,z,len,.1,kind==='bench'?steel:sun);
    }
    c.restore();
  }
  function ground() {
    c.setTransform(grid,0,0,grid,tw*grid,th*grid);
    c.lineCap='round';c.lineJoin='round';
    box(0,0,2*tw,2*th,mint);
    for(let z=-th;z<th;z+=5)for(let x=-tw;x<tw;x+=5){
      if(Math.abs(z)<H+2&&Math.abs(x)<W+2)continue;
      oval(x,z,3.8,3.8,steel+'32');
      if((x+z)%3===0)palm(x,z,.84);
    }
    box(0,0,2*W,2*H,sun,.5,.25);
    for(let x=-W;x<W;x+=4)line([[x,-H],[x,H]],.11,white+'94');
    for(let z=-H;z<H;z+=4)line([[-W,z],[W,z]],.11,white+'94');
    for(const p of parks){
      oval(p.x,p.z,p.rx,p.rz,white);
      oval(p.x,p.z,p.rx-.55,p.rz-.55,mint);
      oval(p.x,p.z,p.rx-.55,p.rz-.55,steel+'38');
    }
    line(river,8.6,white);line(river,7.1,blue);
    c.setLineDash([.4,2.4]);line(river,.24,white);c.setLineDash([]);
    for(const [extra,paint] of [[2.3,white],[.64,aluminum],[0,steel]] as const)
      for(const r of roads)line(r.points,r.width+extra,paint);
    c.lineCap='butt';c.setLineDash([1.6,1.3]);
    for(const r of roads)line(r.points,.15,lamp);
    c.setLineDash([]);
    for(const r of roads){
      const [x,z]=r.points[0], [u,v]=r.points[1], len=Math.hypot(u-x,v-z);
      if(len<19)continue;
      c.save();c.translate((u+x)/2,(v+z)/2);c.rotate(Math.atan2(v-z,u-x));
      if(u<x)c.rotate(Math.PI);
      text(r.name.toUpperCase(),0,-1.7,.86,hemi+'94',len*.65);c.restore();
    }
    for(const p of lakes){
      oval(p.x,p.z,p.rx,p.rz,blue,.5,white);
      oval(p.x,p.z,p.rx-.7,p.rz-.7,steel+'30');
      for(let i=0;i<20;i++){
        const x=p.x+Math.sin(i*5)*p.rx*.57,z=p.z+Math.cos(i*3)*p.rz*.67;
        line([[x-.76,z],[x-.36,z+.1],[x,z-.08],[x+.51,z]],.13,white+'bb');
      }
    }
    c.strokeStyle=gold;c.lineWidth=.4;c.setLineDash([1,1]);c.strokeRect(-119,-98,238,196);c.setLineDash([]);
    // Bake only the static shapes. Redraw the active coping over the map.
    for(const [lane,crossings] of crosswalks){
      c.save();c.translate(lane.ax,lane.az);c.rotate(Math.atan2(lane.dz,lane.dx));
      for(const u of crossings){
        for(let z=-lane.half+.57;z<lane.half-.32;z+=.72)box(u,z+.17,1.12,.34,white);
      }
      c.restore();
    }
    for(const {x,z,kind,radius:r} of skateSolids()){
      if(kind==='palm')palm(x,z,.76);
      else if(kind==='tree'){
        oval(x,z,.87,.82,mint,.09,steel);
        oval(x,z,r,r,gold,.08);
      }else{
        oval(x+.12,z+.12,.32,.3,shadow);
        oval(x,z,r+.09,r+.09,kind==='hydrant'?hot:kind==='lamp'?lamp:blue,.11);
        if(kind==='sign')box(x,z,.73,.21,mint,.05,.06);
        if(kind==='signal')box(x,z,.16,.37,hot,.06,.06);
      }
    }
    for(const rail of skateLines())drawLine(rail);
  }
  ground();c=screen;
  function building(x:number,z:number,a:number,b:number,roof:string,style:number,turn=0) {
    c.save();c.translate(x,z);if(turn)c.rotate(-turn);
    box(.54,.72,a,b,shadow,.45);
    box(0,0,a,b,deck,.33,.18);
    box(0,-.5,a,b-.93,roof,.26,.16);
    box(0,-.48,a-.74,b-1.69,edge+'22',.14);
    for(let i=0;i<4;i++)box((i-1.5)*a*.23,b/2-.48,a*.18,.45,i===style%4?lamp:blue,.04);
    if(style%2){
      box(-.45,-.4,a*.58,b*.46,steel,.06,.14);
      for(let i=-1;i<=1;i++)box(-.45+i*a*.18,-.43,a*.15,b*.39,blue+'88');
      box(-.45,-.43,a*.58,.13,hemi);
    }else{
      box(-a*.18,-.33,1.85,1.93,hemi,.15,.12);
      oval(-a*.18,-.33,.64,.64,steel);
      for(let i=-1;i<=1;i++)box(-a*.18,-.33+i*.26,.99,.1,aluminum);
      box(a*.26,-b*.19,.73,.73,deck,.1);
    }
    c.restore();
  }
  function landmark(i:number,t:number) {
    const p=places[i], a=game.data, done=a.completed.includes(p.id);
    const tracked=a.track===p.id&&!game.objectives.length;
    const tint=tracked?gold:done?mint:stops[i];
    c.save();c.translate(p.x,p.z);
    box(.5,.72,12,9,shadow,.6);
    box(0,0,12,9,deck,.4,.2);box(0,-1,12,7,stops[i],.38,.22);
    box(0,-1,11.25,6.25,white+'78',.3);
    for(let k=-4;k<=4;k++)box(k*1.2,3.48,.9,1.19,k===-1||k===-2?edge:blue,.08);
    for(let k=-5;k<=5;k++)box(k,2.64,1,.7,k%2?white:stops[i],.12);
    // A different rooftop silhouette at each dispatch stop.
    switch(p.id){
      case 'shop':
        box(0,-.68,7.5,3.1,blue,.4,.17);
        text('SHAFFER',0,-.57,1.38,edge,6.4);
        for(const side of [-1,1])bolt(4.64*side,-.72,1.14,gold);
        break;
      case 'griffith':
        for(const k of [-1,0,1]){const r=k?1.21:1.94;oval(3.72*k,-.48,r,r,steel,.16);oval(3.72*k-.22,-.78,r*.68,r*.63,blue);}
        line([[-.7,.46],[.97,-1.46]],.37,edge);break;
      case 'hollywood':
        box(0,-.51,9.65,3.31,hot,.21,.1);
        for(let j=-5;j<=5;j++)for(const row of [-1.8,.8])oval(j*.84,row,.16,.16,lamp);
        text('CINEMA',0,-.45,1.54,white,7);break;
      case 'lake':
        oval(0,-.45,2.65,1.76,white,.12);oval(0,-.45,1.85,1.42,deck,.14);
        oval(.12,-.46,.72,.45,sun);break;
      case 'tacos':
        for(const x of [-2.55,0,2.55]){oval(x,-.5,.94,1.58,gold,.14);oval(x,-.56,.44,1.27,hot);box(x,-.56,.35,1.1,mint,.17);}break;
      case 'echo':
        oval(0,-.58,4.17,1.56,blue,.14);oval(-.5,-.54,1.9,.8,white,.1);
        line([[.88,-.58],[1.34,-1.54],[1.96,-1.54]],.48,white);line([[2,-1.54],[2.48,-1.54]],.37,gold);break;
      case 'river':
        box(0,-.5,7.8,2.7,violet,1.33,.19);
        for(const k of [-1,1])box(k*2.34,-.5,.52,2.92,deck,.11);
        bolt(0,-.48,1.08,white);break;
      case 'stadium':
        oval(0,-.5,4.1,1.95,steel,.17);oval(0,-.48,3.42,1.56,mint);poly([[0,.8],[1.76,-.46],[0,-1.75],[-1.76,-.46]],sun,.08);break;
      case 'market':
        for(let j=-3;j<=3;j++)box(j*1.37,-.28,1.37,2.87,j%2?hot:white,.18,.08);break;
      case 'station':
        oval(0,-.5,1.77,1.77,white,.25);line([[0,-1.81],[0,-.5],[.87,-.5]],.23,edge);break;
      default:
        for(let j=0;j<3;j++)box(0,-.5,7-j*2.22,3.55-j,white,.21,.11);
    }
    const size=Math.max(1,Math.min(1.45,15/scale));
    box(0,-3.85,12.25,1.95*size,edge,.4);
    text(p.name,0,-3.8,size*1.13,tint,11.72);
    const y=5.85;
    oval(-1.65,y,1.08,1.08,tint,.18);
    if(tracked)oval(-1.65,y,1.62+.19*Math.sin(t*4),1.62+.19*Math.sin(t*4),gold+'38',.16,gold);
    if(done)line([[-2.23,y],[-1.88,y+.41],[-1,y-.55]],.23,edge);
    else bolt(-1.65,y,.83,edge);
    c.restore();
  }
  function van() {
    const v=game.data.van;
    c.save();c.translate(v.x,v.z);c.rotate(-v.angle);
    box(.21,.27,2.66,4.93,shadow,.36);
    for(const x of [-1.22,1.22])for(const z of [-1.44,1.44])box(x,z,.46,.91,edge,.1);
    box(0,0,2.57,4.76,white,.38,.2);box(0,.23,2.52,2.85,blue,.28,.08);
    box(0,1.12,2.1,.88,deck,.21);box(0,-.86,2.14,2.34,white,.18);
    bolt(0,-.86,.83,gold);
    for(const x of [-.83,.83]){
      box(x,2.14,.54,.34,lamp,.07,.08);box(x,-2.13,.56,.32,hot,.08);
    }
    c.restore();
  }
  function crew(t:number) {
    const a=game.data,p=a.position;
    const height=a.ride==='skate'?game.skate.pose(game.jump).height:1.5*Math.sin(game.jump*Math.PI/.62);
    const step=Math.sin(t*14)*Math.min(.29,game.speed*.08);
    c.save();c.translate(p.x,p.z);
    oval(.16,.17,1.02,.74,shadow);
    c.translate(0,-height);c.rotate(-a.angle);
    if(game.boating){
      oval(0,0,1.1,1.83,white,.14);
      oval(0,0,.76,1.3,blue,.14);
      oval(0,1.55,.51,.67,white,.13);oval(0,2.18,.32,.3,gold,.07);
      for(const x of [-.22,.22])oval(x,1.77,.08,.08,edge);
    }else if(a.ride==='skate'){
      const style=game.skate.pose(game.jump);c.save();c.rotate(-style.spin);c.scale(.3+.7*Math.abs(Math.cos(style.roll)),1);
      box(0,0,.83,2.63,hot,.37,.15);
      for(const z of [-.8,.8])box(0,z,1.18,.33,edge,.13);c.restore();c.rotate(-style.yaw+Math.PI/2);
      for(const side of [-1,1])box(side*.56,0,.35,.7,edge,.12);
    }
    for(const side of [-1,1]){
      box(side*.27,side*step,.4,1.11,edge,.18);
      oval(side*.64,-side*step,.26,.4,blue,.13);
      oval(side*.64,.26-side*step,.2,.21,sun,.09);
    }
    box(0,0,1.07,1.09,blue,.33,.12);
    oval(0,.35,.46,.47,sun,.1);oval(0,-.07,.66,.64,gold,.11);
    box(0,.36,1.25,.24,gold,.11,.075);box(0,-.15,.23,.8,lamp,.1);
    for(const x of [-.19,.19])oval(x,.584,.066,.091,edge);
    c.restore();
  }
  function puppy(p:Point,t:number) {
    c.save();c.translate(p.x,p.z);
    oval(.16,.21,.84,.68,shadow);oval(0,.19,.59,.72,sun,.09);
    line([[0,.64],[.59*Math.sin(t*11),1.09]],.22,gold);box(0,.23,1.17,.24,hot,.1);
    oval(0,-.29,.74,.71,white,.13);
    for(const side of [-1,1]){
      oval(side*.67,-.59,.28,.48,gold,.11);oval(side*.27,-.35,.078,.115,edge);
    }
    oval(0,-.06,.16,.1,edge);c.restore();
  }
  function draw(t:number,_dt:number,_intro:boolean) {
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(window.devicePixelRatio||1,1.65,1800/Math.max(w,h));
    const pw=Math.round(w*ratio), ph=Math.round(h*ratio);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    const a=game.data, player=game.player;
    scale=Math.min(w/27,h/25,34)*(game.driving ? .78 : 1);
    const race=game.race;
    const center=race?race.course.pose(race.data.at):player;
    cx=center.x;cz=center.z;
    if(race)scale=Math.min(w/18,h/31,37);
    else if(game.jam){
      scale*=1.48;cx+=Math.sin(a.angle)*game.speed*.16;
      // Keep the rider below the rail gauge on short landscape screens.
      cz+=h<=420&&w>h?-1.5:Math.cos(a.angle)*game.speed*.16;
    }
    c.setTransform(pw/w,0,0,ph/h,0,0);
    c.fillStyle=deck;c.fillRect(0,0,w,h);
    c.translate(w/2,h*(race?.67:.5));c.scale(scale,scale);
    if(race)c.rotate(Math.PI+a.angle);
    c.translate(-cx,-cz);
    c.lineCap='round';c.lineJoin='round';
    c.drawImage(terrain,-tw,-th,2*tw,2*th);
    for(const b of lots)if(visible(b.x,b.z))building(b.x,b.z,b.w,b.d,roofs[b.style],b.style);
    for(const b of sites)if(visible(b.x,b.z))building(b.x,b.z,b.w,b.d,roofs[b.seed%roofs.length],b.seed,b.turn);
    for(const b of parked)if(visible(b.x,b.z)){c.save();c.translate(b.x,b.z);c.rotate(-b.turn);box(.2,.3,1.8,3.9,shadow,.5);box(0,0,1.8,3.9,[white,steel,blue,hot][b.seed%4],.5,.1);box(0,.1,1.5,1.9,edge,.3);c.restore();}
    for(let i=0;i<places.length;i++)if(visible(places[i].x,places[i].z))landmark(i,t);
    if(visible(riverBar.a.x,riverBar.a.z))drawLine(riverBar);
    if(a.ride==='skate'&&game.skate.spot)drawLine(game.skate.spot,true);
    if(a.night){
      box(0,0,2*tw,2*th,edge+'74');
      for(const p of places)if(visible(p.x,p.z)){
        for(let i=0;i<9;i++)oval(p.x-5+i*1.25,p.z+4.3+.22*Math.sin(i),.19,.19,[lamp,gold,mint][i%3]);
      }
    }
    if(race){
      const course=race.course;
      for(const lane of [-1.52,1.52]){
        const strip:Pair[]=[];
        for(let at=Math.max(0,race.data.at-10);at<Math.min(race.data.at+32,course.length);at+=.6){
         const q=course.pose(at,lane);strip.push([q.x,q.z]);
        }
        if(strip.length>1)line(strip,.16,mint);
      }
      for(const m of course.marks.slice(race.data.next,race.data.next+3)){
       const q=course.pose(m.at,m.lane),b=course.pose(m.at,m.block);
       c.save();c.translate(q.x,q.z);c.rotate(-a.angle-Math.PI);oval(0,0,1,1,gold,.14);bolt(0,0,.82,edge);c.restore();
       c.save();c.translate(b.x,b.z);c.rotate(-a.angle-Math.PI);poly([[-.8,.68],[.8,.68],[.1,-1],[-.1,-1]],hot,.16);box(0,.1,.87,.24,white);c.restore();
      }
    }
    if(game.route.length) {
      const path:Pair[]=[[player.x,player.z],...game.route.map(({x,z}):Pair=>[x,z])];
      line(path,.43,edge+'a0');
      c.setLineDash([.46,.55]);c.lineDashOffset=-t*1.7;line(path,.22,lamp);c.setLineDash([]);c.lineDashOffset=0;
      const end=game.route[game.route.length-1];
      oval(end.x,end.z,.55,.55,gold,.14);
    }
    const pulse=.16*Math.sin(t*5);
    if(game.boating){
      shoreline.forEach((p,i)=>{
        if(i<a.boat)return;
        const now=i===a.boat;
        oval(p.x,p.z,1.43,1.43,now?gold+'70':white+'33',.36,now?gold:white+'bb');
        if(now)oval(p.x,p.z,1.91+pulse,1.91+pulse,white+'0a',.12,white);
        text(String(i+1),p.x,p.z,1.45,edge,1.65);
      });
    }else for(const p of game.objectives){
      oval(p.x,p.z,1.59+pulse,1.59+pulse,gold+'66',.16,gold);
      if(a.track==='stadium'){
        c.save();c.translate(p.x,p.z-pulse);c.rotate(-.42);
        box(0,0,1.88,1.13,gold,.21,.13);box(.43,0,.14,1.12,deck);
        bolt(-.22,0,.41,white);c.restore();
      }
    }
    if(game.dog)puppy(game.dog,t);
    if(game.following)puppy({x:cx-2.5*Math.sin(a.angle),z:cz-2.5*Math.cos(a.angle)},t);
    if(!game.jam)van();
    if(!game.driving)crew(t);
    const goal=game.goal;
    if(goal&&!game.camera){
      const dx=goal.x-cx,dz=goal.z-cz;
      const d=Math.min(w*.36/(scale*Math.abs(dx)),h*.27/(scale*Math.abs(dz)));
      if(d<1 && Math.hypot(dx,dz)*(1-d)>3.25){
        c.save();c.translate(cx+dx*d,cz+dz*d);c.rotate(Math.atan2(dz,dx));
        const k=Math.max(.76,12/scale);c.scale(k,k);
        poly([[1.3,0],[-.8,-.86],[-.39,0],[-.8,.86]],gold,.19);
        c.restore();
      }
    }
    if(a.ride==='skate'&&game.skate.landing>0&&game.skate.perfect){
      const k=1-game.skate.landing/.22;
      for(let i=0;i<14;i++){
        const u=i*tau/14,r=1.2+k*1.23;
        oval(player.x+Math.cos(u)*r,player.z+Math.sin(u)*r,.19,.19,i%2?white:gold);
      }
    }
    if(game.win||race?.finished||game.jam?.left===0){
      for(let i=0;i<48;i++){
        const drop=(i*.71+t*.48)%1;
        c.save();
        c.translate(cx+Math.sin(i*5+t*.5)*(2+i%7),cz+(drop-.5)*16);
        c.rotate(i+drop*9);
        box(0,0,.31,.52,stops[i%stops.length],0,.06);c.restore();
      }
    }
  }
  function pick(clientX:number,clientY:number):Point|null {
    const b=canvas.getBoundingClientRect();
    if(!b.width||!b.height||!w||!h)return null;
    const x=cx+((clientX-b.left)/b.width-.5)*w/scale;
    const z=cz+((clientY-b.top)/b.height-.5)*h/scale;
    if(Math.abs(x)>W||Math.abs(z)>H)return null;
    if(!game.boating){
      const stop=places.find(p=>Math.abs(x-p.x)<6.2&&Math.abs(z-p.z)<4.95);
      if(stop)return door(stop.id);
    }
    return {x,z};
  }
  return {draw,pick,close(){terrain.width=terrain.height=0;}};
}
