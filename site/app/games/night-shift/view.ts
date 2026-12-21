import type {Point, Shift, Sound} from './game';
export interface View {
  draw:(t:number,dt:number)=>void;
  burst:(s:Sound,p:Point)=>void;
  pick:(x:number,y:number)=>Point|null;
  close:()=>void;
}

// The graphic palette belongs to the game art only. UI uses Shaffer tokens.
export const paint={steel:0x404969,deck:0x222a4c,edge:0x111c34,aluminum:0x7988a6,blue:0x36caff,hot:0xff5371,mint:0x54ffe1,
  gold:0xffbb35,white:0xfff5ce,lamp:0xffec88,sky:0x39285e,sun:0xffd8bc,hemi:0xe9ebff,under:0xb596d2,
  seam:0x2d3653,tile:0x38435e,paint:0x697598,violet:0x7462ba};
export const ink=(n:number)=>'rgb('+[n>>16,(n>>8)&255,n&255].join(',')+')';

export function mapView(canvas:HTMLCanvasElement, game:Shift):View {
  const c=canvas.getContext('2d')!;
  const color=paint;
  function draw(t:number){
    const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.floor(w*r)||canvas.height!==Math.floor(h*r)){canvas.width=w*r;canvas.height=h*r;}
    c.setTransform(r,0,0,r,0,0);c.fillStyle=ink(color.edge);c.fillRect(0,0,w,h);
    const scale=Math.min(w/21,h/18.8);
    c.translate(w/2,h*.49);c.scale(scale,scale);
    c.fillStyle=ink(color.steel);c.fillRect(-10,-7,20,14);
    c.strokeStyle=ink(color.deck);c.lineWidth=.06;
    for(let i=-10;i<=10;i++){c.beginPath();c.moveTo(i,-7);c.lineTo(i,7);c.stroke();}
    for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(-10,i);c.lineTo(10,i);c.stroke();}
    function icon(p:Point,shape:string,col:number,r:number){
      c.beginPath();c.arc(p.x,p.z,r,0,2*Math.PI);c.fillStyle=ink(col);c.fill();
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink(color.edge);c.font='900 '+r*1.48+'px sans-serif';c.fillText(shape,p.x,p.z+.03);
    }
    if(game.level===4){
      icon({x:game.bossX,z:-7.35},'⚡',color.hot,1.36);
      if(game.strike){
        const a=game.strike;
        c.beginPath();c.arc(a.x,a.z,a.radius,0,Math.PI*2);c.strokeStyle=ink(color.hot);c.lineWidth=.18;c.stroke();
        c.globalAlpha=.4;c.fillStyle=ink(color.hot);c.fill();c.globalAlpha=1;c.lineWidth=.06;
        icon(a,'!',color.hot,.54);
      }
    }
    for(const cell of game.chips)if(!cell.used)icon(cell,'+',color.gold,.36);
    game.vents.forEach(v=>{c.fillStyle=ink(color.deck);c.fillRect(v.x-.98,v.z-.66,1.96,1.32);icon(v,'+',color.aluminum,.48);});
    game.boxes.forEach((b,i)=>icon(b,b.lit?'✓':String(i+1),b.lit?color.mint:color.gold,.82));
    game.fuses.forEach(f=>{if(!f.used)icon(f,'ϟ',color.blue,.53+.05*Math.sin(t*4));});
    game.drones.forEach(d=>icon(d,'×',d.stun?color.aluminum:color.hot,.69));
    const p=game.player;
    c.strokeStyle=ink(game.boost?color.gold:color.white);
    if(game.route.length){
      c.beginPath();c.moveTo(p.x,p.z);game.route.forEach(q=>c.lineTo(q.x,q.z));c.setLineDash([.2,.2]);c.stroke();c.setLineDash([]);
    }
    if(game.phase==='run'&&game.active<0){
      const a=Math.atan2(game.target.z-p.z,game.target.x-p.x);
      c.save();c.translate(p.x,p.z);c.rotate(a);c.beginPath();c.moveTo(.84,-.21);c.lineTo(1.14,0);c.lineTo(.84,.21);c.lineWidth=.16;c.stroke();c.restore();
    }
    c.beginPath();c.arc(p.x,p.z,.65,0,Math.PI*2);c.stroke();
    icon(p,game.carrying?'ϟ':'▲',game.carrying?color.blue:color.white,.52);
  }
  return {draw,pick(x,y){
    const r=canvas.getBoundingClientRect(),k=Math.min(r.width/21,r.height/18.8);
    return {x:(x-r.left-r.width/2)/k,z:(y-r.top-r.height*.49)/k};
  },burst:()=>{},close:()=>{}};
}
