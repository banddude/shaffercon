// find the frames that take too long and say what was new in them
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const fresh=process.env.NEW;const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride=process.env.RIDE||'foot';save.elapsed=45;save.position={x:22,z:-8};save.angle=1.57;
 await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype;window.__gl={link:0,tex:0,buf:0,ms:0,list:[]};for(const [k,n] of [['linkProgram','link'],['texImage2D','tex'],['texSubImage2D','tex'],['texStorage2D','tex'],['bufferData','buf'],['generateMipmap','tex'],['getProgramParameter','link'],['getProgramInfoLog','link']]){const o=P[k];P[k]=function(...a){const t=performance.now(),r=o.apply(this,a),d=performance.now()-t;__gl[n]++;if(k==='linkProgram')(__gl.born??=new Map()).set(a[0],t);if(d>4){let who='';if(/Program/.test(k)&&window.__ds?.world.current?.rig){const q=__ds.world.current.rig.r.info.programs.find(x=>x.program===a[0]);const key=q?.cacheKey||'';let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))|0;who=' ['+(q?.name||'?')+' age '+(t-(__gl.born?.get(a[0])||0)).toFixed(0)+'ms key '+(h>>>0).toString(36)+' '+key.replace(/[^\x20-\x7e]/g,'~').slice(-150)+']';}__gl.list.push(k+' '+d.toFixed(0)+'ms'+who);}return r;};}});
 await p.goto(url);await p.evaluate(s=>{localStorage.clear();if(s)localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},fresh?'':JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:fresh?'Free roam':'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]')&&document.querySelector('[class*=stick]'),null,{timeout:60000});
 await p.evaluate(()=>{const w=__ds.world.current,r=w.rig.r,d=w.draw.bind(w),t0=performance.now();window.__h=[];let known=new Set(r.info.programs.map(q=>q.cacheKey)),geo=r.info.memory.geometries,tex=r.info.memory.textures;__gl.list.length=0;const start=performance.now();
  w.draw=(...a)=>{const t=performance.now();d(...a);const q=performance.now()-t;const add=r.info.programs.filter(x=>!known.has(x.cacheKey));if(q>26||add.length)__h.push(((t-start)/1000).toFixed(1)+'s '+q.toFixed(0)+'ms +prog '+add.map(x=>x.name+'#'+x.cacheKey.length+(x.cacheKey.match(/[a-z_]{6,}/gi)||[]).slice(0,3).join(',')).join(' ; ')+' geo '+(r.info.memory.geometries-geo)+' tex '+(r.info.memory.textures-tex)+' gl '+__gl.list.splice(0).join(','));for(const x of add)known.add(x.cacheKey);geo=r.info.memory.geometries;tex=r.info.memory.textures;};});
 await wait(1500);const k=p.keyboard;const mark=n=>p.evaluate(n=>{__h.push('-- '+n);},n);
 const hold=async(key,ms)=>{await k.down(key);await wait(ms);await k.up(key);};
 await mark('on');await k.press('b');await wait(700);
 await mark('push');for(let i=0;i<4;i++){await hold('w',120);await wait(700);}
 await mark('carve');await hold('a',500);await hold('d',900);await hold('a',400);
 await mark('ollie');await hold(' ',260);await wait(1400);
 await mark('flip');await p.evaluate(()=>{const g=__ds.game;g.skate.pick(4,g.player,.9,.5);});await wait(1500);
 await mark('grab');await p.evaluate(()=>{const g=__ds.game;g.skate.pick(0,g.player,1,1);g.skate.grab(1);});await wait(1700);
 await mark('rail');await p.evaluate(()=>{const g=__ds.game,r=g.rails?.find(r=>r.kind==='rail')||g.rails?.[0];if(!r)return;window.__rail=r;});
 await p.evaluate(()=>{const g=__ds.game;const L=(g.edges||g.lines||[]);window.__n=L.length;});
 await mark('brake');await hold('s',900);await mark('fall');await p.evaluate(()=>{const g=__ds.game;g.skate.slam?.();g.skate.bail?.();});await wait(2500);
 await mark('off');await k.press('b');await wait(900);
 for(const l of await p.evaluate(()=>__h))console.log(l.slice(0,520));
 console.log('programs',await p.evaluate(()=>__ds.world.current.rig.r.info.programs.length));
};
