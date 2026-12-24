// The loading screen is a game. While the city is on its way over a slow line, you skate
// to work: tap to ollie, tap again in the air to kickflip. The bolts you pick up are yours.
type Thing={x:number;kind:0|1|2|3;y:number;hit?:boolean};
export function commute(box:HTMLElement,ready:()=>boolean){
 const c=document.createElement('canvas'),g=c.getContext('2d')!;Object.assign(c.style,{position:'absolute',inset:'0',width:'100%',height:'100%',touchAction:'none'});box.prepend(c);
 let W=0,H=0,k=1,on=true,last=0,far=0,v=250,y=0,vy=0,flip=0,spin=0,crash=0,next=420,bolts=0,air=0,pushes=0,played=false,t=0;
 const things:Thing[]=[],rnd=(a:number,b:number)=>a+Math.random()*(b-a),G=1900;
 const fit=()=>{const d=Math.min(2,devicePixelRatio||1);W=box.clientWidth;H=box.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);k=Math.max(.8,Math.min(1.35,Math.min(W/480,H/620)));};
 const jump=(e:Event)=>{if((e.target as HTMLElement).closest?.('button'))return;if(e.type==='keydown'&&(e as KeyboardEvent).code!=='Space'&&(e as KeyboardEvent).code!=='ArrowUp')return;e.preventDefault();played=true;if(crash>0)return;
  if(y<=0){vy=690;pushes=1;air=0;}else if(pushes===1&&y>8){pushes=2;flip=1;vy=Math.max(vy,330);}};
 const at=(x:number)=>(x-far)*k+W*.26,rect=(x:number,yy:number,w:number,h:number,col:string)=>{g.fillStyle=col;g.fillRect(x,yy,w,h);};
 const poly=(p:number[],col:string)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill();};
 const limb=(p:number[],w:number,col:string)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();};
 const seed=(i:number)=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s);};
 function city(base:number){
  const sky=g.createLinearGradient(0,0,0,base);sky.addColorStop(0,'#3f86c4');sky.addColorStop(.55,'#f2b98d');sky.addColorStop(1,'#ffd9ad');g.fillStyle=sky;g.fillRect(0,0,W,base);
  g.fillStyle='#fff1cf';g.beginPath();g.arc(W*.72,base-150*k,46*k,0,7);g.fill();
  const layer=(speed:number,w:number,paint:(x:number,i:number)=>void)=>{const o=far*speed*k,first=Math.floor(o/w)-1;for(let i=first;i*w-o<W+w;i++)paint(i*w-o,i);};
  layer(.06,260*k,(x,i)=>poly([x-60*k,base,x+110*k,base-(90+60*seed(i))*k,x+330*k,base],'#c98d86'));
  layer(.14,46*k,(x,i)=>{const h=(46+150*seed(i*3)**2)*k;rect(x,base-h,42*k,h,'#8b7f9d');for(let q=0;q<h/(15*k)-1;q++)if(seed(i*9+q)>.45)rect(x+7*k,base-h+(8+q*15)*k,28*k,4*k,'#ffd99a');});
  layer(.42,150*k,(x,i)=>{const h=(66+46*seed(i*5))*k,w=112*k,col=['#f3e2c7','#e9b59a','#b9d3cd','#f1cf86'][Math.floor(seed(i*7)*4)];rect(x,base-h,w,h,col);rect(x-3*k,base-h-7*k,w+6*k,9*k,'#fff6e6');rect(x+10*k,base-40*k,w-46*k,28*k,'#3b6f8f');rect(x+w-28*k,base-44*k,18*k,44*k,'#7b4a35');for(let q=0;q<6;q++)rect(x+(8+q*13)*k,base-52*k,13*k,12*k,q%2?'#ffffff':'#2b7fbd');});
  layer(.8,230*k,(x,i)=>{const h=(170+60*seed(i*11))*k,q=6*k;poly([x,base,x+q*1.4,base,x+q*2.2,base-h,x+q*1.3,base-h],'#7a4c37');for(let n=0;n<9;n++){const a=n/8*Math.PI*1.25-.4,r=(46+9*Math.sin(t*2+n))*k,ex=x+q*1.7+Math.cos(a)*r,ey=base-h-Math.sin(a)*r*.55+Math.abs(Math.cos(a))*17*k;g.strokeStyle=n%2?'#3f8d52':'#2f6f49';g.lineWidth=9*k;g.beginPath();g.moveTo(x+q*1.7,base-h);g.quadraticCurveTo(x+q*1.7+Math.cos(a)*r*.6,base-h-26*k*Math.max(.25,Math.sin(a)+.45),ex,ey);g.stroke();}});
 }
 function rider(px:number,py:number){
  const s=k*1.05,down=crash>0,lean=down?1.25:Math.max(-.22,Math.min(.22,vy/3400)),low=y<=0&&!down?Math.max(0,.24-air)*26:y>0?9:0;g.save();g.translate(px,py);
  // The board has its own ideas in the air.
  g.save();g.translate(0,-11*s-(flip?14*s*Math.sin(spin/2):0));if(down)g.translate(46*s*(1-crash),0);g.rotate(down?-crash*7:-lean);g.scale(1,flip?Math.cos(spin):1);rect(-27*s,-3*s,54*s,6*s,'#24262b');rect(-27*s,2*s,54*s,3*s,'#2b7fbd');g.restore();
  if(!flip)for(const x of [-16,16]){g.fillStyle='#f7f5ef';g.beginPath();g.arc(x*s*Math.cos(lean),-5*s-x*s*Math.sin(lean),4.6*s,0,7);g.fill();}
  g.rotate(down?1.35-crash*.4:-lean*.4);const hip=-46*s+low*s,kick=y>0?6:0;
  limb([-13*s,-14*s,-17*s,(-31-kick)*s+low*.4*s,-4*s,hip],10*s,'#34445f');limb([14*s,-14*s,17*s,(-32-kick)*s+low*.4*s,-2*s,hip],10*s,'#3d5074');
  limb([-4*s,hip,2*s,hip-26*s],21*s,'#2b7fbd');limb([-3*s,hip-3*s,2*s,hip-23*s],14*s,'#ff6a1f');
  const arm=y>0?-22:-4+5*Math.sin(t*7);limb([1*s,hip-24*s,17*s,hip+(arm-12)*s*.7,28*s,hip+arm*s],7*s,'#2b7fbd');limb([0,hip-24*s,-17*s,hip+(arm-8)*s*.6,-26*s,hip+(arm+3)*s],7*s,'#2b7fbd');
  g.fillStyle='#c98557';g.beginPath();g.arc(6*s,hip-39*s,11*s,0,7);g.fill();g.fillStyle='#ffc21c';g.beginPath();g.arc(5*s,hip-42*s,13*s,Math.PI,0);g.fill();rect(-8*s,hip-43*s,30*s,4*s,'#ffc21c');rect(10*s,hip-52*s,7*s,7*s,'#1d2024');g.restore();
 }
 function draw(){
  const base=H*.62;city(base);rect(0,base,W,H-base,'#4b4854');rect(0,base,W,20*k,'#d8c7ae');rect(0,base+20*k,W,4*k,'#9a8d80');const road=base+62*k;
  for(let i=Math.floor(far/120)-3;at(i*120)<W+80;i++)rect(at(i*120),road+34*k,58*k,6*k,'#f0c45a');
  for(const q of things){const x=at(q.x),s=k;if(q.kind===0){poly([x-15*s,road,x+15*s,road,x+5*s,road-36*s,x-5*s,road-36*s],'#ff6a1f');poly([x-10.5*s,road-13*s,x+10.5*s,road-13*s,x+7.4*s,road-24*s,x-7.4*s,road-24*s],'#ffffff');rect(x-19*s,road-3*s,38*s,5*s,'#d9541a');}
   else if(q.kind===1){rect(x-9*s,road-30*s,18*s,30*s,'#d8433b');rect(x-14*s,road-22*s,28*s,7*s,'#d8433b');g.fillStyle='#d8433b';g.beginPath();g.arc(x,road-30*s,9*s,Math.PI,0);g.fill();rect(x-12*s,road-4*s,24*s,4*s,'#9c2f29');}
   else if(q.kind===2){g.fillStyle='#8a5b34';g.beginPath();g.arc(x,road-20*s,20*s,0,7);g.fill();g.fillStyle='#f07a2e';g.beginPath();g.arc(x,road-20*s,13*s,0,7);g.fill();g.fillStyle='#5c3b20';g.beginPath();g.arc(x,road-20*s,5*s,0,7);g.fill();}
   else if(!q.hit){const b=road-q.y*s+4*Math.sin(t*5+q.x)*s;poly([x+2*s,b-15*s,x+9*s,b-15*s,x+3*s,b-3*s,x+9*s,b-3*s,x-5*s,b+16*s,x-1*s,b+2*s,x-8*s,b+2*s],'#ffe27a');}}
  g.fillStyle='rgba(20,18,30,.28)';g.beginPath();g.ellipse(W*.26,road+3*k,Math.max(12,34-y*.12)*k,5*k,0,0,7);g.fill();rider(W*.26,road-y*k);
  g.fillStyle='#ffffff';g.textAlign='center';g.font='800 '+Math.round(19*k)+'px Manrope,Arial,sans-serif';if(!played&&t%1.6<1.15)g.fillText('Tap to ollie. Tap again to flip.',W/2,road+92*k);if(bolts){g.textAlign='right';g.font='800 '+Math.round(24*k)+'px Manrope,Arial,sans-serif';g.fillText('⚡ '+bolts,W-20,Math.max(44,H*.07));}
 }
 function step(dt:number){
  t+=dt;if(crash>0){crash-=dt*1.1;v=Math.max(0,v-dt*620);far+=v*dt;if(crash<=0){crash=0;v=160;for(const q of things)if(q.kind<3&&Math.abs(q.x-far)<130)q.x=-1e6;}return;}
  v=Math.min(430,v+dt*7)+Math.max(0,250-v)*dt;far+=v*dt;air+=dt;
  if(y>0||vy>0){vy-=G*dt;y+=vy*dt;if(flip){spin+=dt*13;if(spin>=Math.PI*2){spin=0;flip=0;bolts++;}}if(y<=0){y=vy=0;air=0;pushes=0;if(flip){flip=0;spin=0;crash=1;}}}
  if(far+W/k>next){next=far+W/k+rnd(210,420)+v*.45;const n=Math.floor(rnd(0,3)) as 0|1|2;things.push({x:next,kind:n,y:0});if(Math.random()<.35)things.push({x:next+34,kind:0,y:0});for(let i=-1;i<=1;i++)things.push({x:next+i*46,kind:3,y:96-Math.abs(i)*16});if(Math.random()<.5)for(let i=0;i<3;i++)things.push({x:next+190+i*42,kind:3,y:24});}
  while(things.length&&things[0].x<far-W)things.shift();
  for(const q of things){const d=Math.abs(q.x-far);if(q.kind===3){if(!q.hit&&d<30&&Math.abs(q.y-y-32)<46){q.hit=true;bolts++;}}else if(d<21&&y<(q.kind===2?26:21)){crash=1;y=Math.max(0,y);vy=0;y=0;flip=0;spin=0;}}
 }
 function frame(now:number){if(!on)return;requestAnimationFrame(frame);const dt=Math.min(.05,(now-(last||now))/1000);last=now;for(let i=0;i<4;i++)step(dt/4);draw();void ready;}
 fit();addEventListener('resize',fit);c.addEventListener('pointerdown',jump);addEventListener('keydown',jump);requestAnimationFrame(frame);
 return {get played(){return played;},get bolts(){return bolts;},stop(){on=false;removeEventListener('resize',fit);removeEventListener('keydown',jump);c.remove();}};
}
