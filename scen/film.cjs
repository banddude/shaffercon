// The real city, one frame at a time: stop the clock, play a script, paste the frames together.
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=(f,a)=>p.evaluate(f,a),save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,{ride:'skate',position:{x:10,z:-11},angle:Math.PI/2});
 await p.goto(url);await S(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000});await wait(400);
 const runs=JSON.parse(fs.readFileSync(__dirname+'/film-'+(process.env.FILM||'a')+'.json','utf8'));
 const said=await S(async ({runs,cols})=>{
  window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,120));
  const g=__ds.game,w=__ds.world.current,cv=document.querySelector('canvas'),out=document.createElement('canvas'),total=runs.reduce((n,r)=>n+r.at.length,0),cw=cv.clientWidth,ch=cv.clientHeight;out.width=cols*cw;out.height=Math.ceil(total/cols)*ch;const c=out.getContext('2d');let i=0,clock=performance.now()/1000;const said=[],dt=1/30;
  Object.defineProperty(g,'rain',{get:()=>0,configurable:true});
  for(const r of runs){
   g.stop();g.skate.clear();g.jump=0;g.skate.switched=!!r.sw;g.data.position={x:r.x,z:r.z};g.data.angle=r.a;g.data.ride=r.ride||'skate';let go=null;g.look=Math.PI-r.a;g.speed=r.v??5;g.hour=r.h??16;let t=0,k=0,sx=0,sz=0;const ev=(r.ev||[]).map(e=>[...e]);w.draw(clock,.5,false);
   while(k<r.at.length&&t<12){
    while(ev.length){const e=ev[0];if(typeof e[0]==='number'?t<e[0]:!(new Function('g','t','return '+e[0]))(g,t))break;ev.shift();const st=g.skate,[,q,a,b]=e;
     if(q==='push')g.pushBoard();else if(q==='load')st.charging=true;else if(q==='pop')g.jumpNow(a??0,b??0);else if(q==='grab')st.grab(a);else if(q==='reach')st.reach=a;else if(q==='let')st.release();else if(q==='stick'){sx=a;sz=b;}else if(q==='call')st.call(a,g.player,g.data.angle,g.jump,g.speed);else if(q==='mode')st.setMode(a);else if(q==='manual')st.toggleManual(a);else if(q==='t0')t=0;else if(q==='go')go=[a,b];}
    if(r.look!=null)g.look=Math.PI-r.a+r.look;if(r.zoom)g.zoom=r.zoom;if(r.tilt!=null)g.tilt=r.tilt;g.swung=r.look!=null?9:g.swung;const pace=g.skate.tempo(dt),way=go?{x:go[0],z:go[1]}:g.skate.lock?{x:sx,z:sz}:g.heading(sx,sz);g.tick(dt*pace,way.x,way.z);clock+=dt;t+=dt;g.skate.fx.length=0;g.won.length=0;w.draw(clock,dt,false);
    if(t>=r.at[k]){const X=(i%cols)*cw,Y=Math.floor(i/cols)*ch;c.drawImage(cv,X,Y,cw,ch);c.fillStyle='#fff';c.font='700 13px sans-serif';c.shadowBlur=4;c.shadowColor='#000';const st=g.skate;c.fillText(t.toFixed(2)+' '+(st.airborne?st.title:st.lock?st.railName:st.names.slice(-2).join(' + '))+' v'+g.speed.toFixed(1),X+6,Y+15);k++;i++;}
   }
   said.push(r.name+': '+g.skate.names.join(' + ')+' line '+g.skate.line+' bail '+g.skate.bailed+' at '+g.player.x.toFixed(1)+','+g.player.z.toFixed(1));
  }
  window.__sheet=out.toDataURL('image/jpeg',.8);return said;
 },{runs,cols:+(process.env.COLS||6)});
 console.log(said.join('\n'));fs.writeFileSync((process.env.OUTF||'out/film.jpg'),Buffer.from((await S(()=>__sheet)).split(',')[1],'base64'));
};
