const origins = new Set(['https://shaffercon.com','https://www.shaffercon.com']);
const help = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Day Shift LA • Save desk</title><style>
*{box-sizing:border-box}body{margin:0;background:#102530;color:#fff8e9;font:18px/1.5 system-ui;display:grid;min-height:100svh;place-items:center}
main{width:min(92%,560px);padding:26px 12px}small{color:#ffbe66;font-weight:800;letter-spacing:.08em}h1{font-size:clamp(42px,9vw,76px);line-height:1;letter-spacing:-.055em;margin:.36em 0}
a{display:inline-block;border-radius:50px;background:#ffbe66;color:#102530;padding:14px 24px;font-weight:750;text-decoration:none}p{color:#d3e4e7}</style>
<main><small>SHAFFER ARCADE &nbsp; / &nbsp; SAVE DESK</small><h1>Day Shift LA</h1><p>Use <strong>Game saves</strong> on the title screen to save your shift online. On another device, open the same menu and enter your private code.</p>
<p>Anyone with your code can open, replace or delete your online save. Keep it somewhere safe. There’s no email lookup or password reset. You can keep playing locally at any time.</p>
<a href="https://shaffercon.com/games/day-shift/">Open the game →</a></main></html>`;
const maxSize = 65536;
async function parse(request) {
  const stream = request.body?.getReader();
  if(!stream) return null;
  const decoder = new TextDecoder();
  let size=0, raw='';
  for(;;){
    const {done,value}=await stream.read();
    if(done) break;
    size+=value.length;
    if(size>maxSize){await stream.cancel();return null;}
    raw+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(raw+decoder.decode());
}
function valid(v){
 return v?.version===1 && Number.isFinite(v.position?.x) && Number.isFinite(v.position?.z) &&
   Array.isArray(v.completed) && v.completed.length<=11 && v.completed.every(s=>typeof s==='string'&&s.length<=20) &&
   Number.isFinite(v.money) && Array.isArray(v.visited) && typeof v.dispatch==='object' && !!v.dispatch && !v.prior;
}
export default {
 async fetch(request,env){
   const url=new URL(request.url);
   const origin=request.headers.get('origin');
   const headers={'cache-control':'no-store','vary':'Origin','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
   if(url.pathname==='/' && request.method==='GET')return new Response(help,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}});
   const respond=(status,body)=>Response.json(body,{headers,status});
   if(url.pathname!=='/api/save'||url.search)return respond(404,{error:'path'});
   if(!origins.has(origin))return respond(403,{error:'origin'});
   headers['Access-Control-Allow-Origin']=origin;
   headers['Access-Control-Allow-Methods']='POST, OPTIONS';
   headers['Access-Control-Allow-Headers']='Content-Type';
   headers['Access-Control-Max-Age']='600';
   if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
   if(request.method!=='POST'||!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return respond(415,{error:'json'});
   if(Number(request.headers.get('content-length'))>maxSize)return respond(413,{error:'size'});
   // This transient rate-limit key never goes in the game database.
   const ip=request.headers.get('CF-Connecting-IP');
   if(ip && !(await env.SAVE_LIMIT.limit({key:ip})).success)return respond(429,{error:'busy'});
   const data=await parse(request).catch(()=>null);
   if(typeof data?.code!=='string'||!/^[A-HJ-NP-Z2-9]{26}$/.test(data.code)||!['put','get','remove'].includes(data.action))return respond(400,{error:'request'});
   const {code,revision,action,snapshot}=data;
   if(action!=='get' && (!Number.isSafeInteger(revision)||revision<0))return respond(400,{error:'version'});
   if(action==='put'&&!valid(snapshot))return respond(400,{error:'save'});
   const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Day Shift LA v1/'+code))),n=>n.toString(16).padStart(2,'0')).join('');
   const db=env.DB;
   try{
    if(action==='get'){
      const row=await db.prepare('SELECT revision,modified,snapshot FROM shifts WHERE id=?').bind(id).first();
      if(!row)return respond(404,{error:'missing'});
      return respond(200,{...row,snapshot:JSON.parse(row.snapshot)});
    }
    const modified=Date.now();
    // A stale device cannot replace a newer save or erase it.
    const result=action==='remove'?
     await db.prepare('DELETE FROM shifts WHERE id=? AND revision=?').bind(id,revision).run():
     revision===0?
       await db.prepare('INSERT INTO shifts (id,revision,snapshot,modified) VALUES (?,1,?,?) ON CONFLICT(id) DO NOTHING').bind(id,JSON.stringify(snapshot),modified).run():
       await db.prepare('UPDATE shifts SET revision=revision+1,snapshot=?,modified=? WHERE id=? AND revision=?').bind(JSON.stringify(snapshot),modified,id,revision).run();
    if(result.meta.changes!==1)return respond(409,{error:'changed'});
    return respond(200,{modified,revision:action==='remove'?0:revision+1});
   }catch{return respond(503,{error:'offline'});}
 }
};
