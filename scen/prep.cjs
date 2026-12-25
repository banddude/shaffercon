// The whole career on a slow chip: which rooms and bench steps keep you waiting, for how long, and what for?
module.exports=async a=>{const {p,wait}=a;
 const spy=setInterval(()=>{p.evaluate(()=>{const w=window.__ds?.world.current,film=w?.rig?.film;if(!film||film.__spied)return;film.__spied=1;const r=w.rig.r,old=film.prepare.bind(film);window.__waits=window.__waits||[];let shut=0,seen=new Set(r.info.programs.map(q=>q.cacheKey));
  const kind=q=>q.type+(q.name?' '+q.name:'')+' '+(q.cacheKey.length);
  film.prepare=(s,c)=>{const ok=old(s,c),o=__ds.ops,where=(o.c.active?.call.job||'')+'/'+o.mode+'/'+(o.step?.kind||o.where||''),t=performance.now(),fresh=r.info.programs.filter(q=>!seen.has(q.cacheKey));
   for(const q of fresh){seen.add(q.cacheKey);let who='';s.traverse(o=>{if(who)return;for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){const ps=r.properties.get(m)?.programs;if(ps&&[...ps.values()].includes(q))who=(o.name||o.type)+'<'+(o.parent?.name||o.parent?.type)+' '+m.type+(m.map?' map':'')+(m.vertexColors?' vc':'')+(m.transparent?' transp':'')+(m.side===2?' dbl':'')+(m.emissiveMap?' emap':'')+(m.toneMapped===false?' notone':'')+(m.depthWrite===false?' nodw':'')+(o.castShadow?' cast':'')+(o.receiveShadow?' recv':'')+(o.isInstancedMesh?' inst':'')+(o.isSkinnedMesh?' skin':'');}});__waits.push('NEW '+where+' '+q.type+' | '+who);}
   if(!ok&&!shut)shut=t;if(ok&&shut){__waits.push('WAITED '+Math.round(t-shut)+'ms '+where);shut=0;}return ok;};}).catch(()=>{});},150);
 try{await require('./career.cjs')(a);}finally{clearInterval(spy);console.log((await p.evaluate(()=>(window.__waits||[]).join('\n'))));}
};
