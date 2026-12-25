// Serves one of several versions of the game, the way a website does that gets updated while people are using it.
// /__use?v=NAME switches the version. /__slow?ms=N makes the page itself slow to arrive.
const http=require('http'),fs=require('fs'),path=require('path');
const roots=JSON.parse(process.env.ROOTS),PORT=+(process.env.PORT||8260);let now=Object.keys(roots)[0],slow=0;const log=[];
const types={js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2',webp:'image/webp',bin:'application/octet-stream',pack:'application/octet-stream'};
const probe=()=>fs.existsSync(path.join(__dirname,'probe.cjs'))?'<script>'+fs.readFileSync(path.join(__dirname,'probe.cjs'),'utf8').replace(/<\/script/g,'<\\/script')+'</script>':'';
const page=()=>{const dir=roots[now],m=JSON.parse(fs.readFileSync(path.join(dir,'games/day-shift/app/manifest.json'),'utf8')),{html,critical,...k}=m;
 return '<!doctype html><html lang="en"><head>'+probe()+'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Day Shift '+now+'</title><style>body{margin:0}'+critical+'</style></head><body><div id="day-shift" data-version="'+now+'">'+html+'</div><script>window.__dayShift='+JSON.stringify(k).replace(/</g,'\\u003c')+'</script>'+(fs.existsSync(path.join(dir,'boot-guard.js'))?'<script>'+fs.readFileSync(path.join(dir,'boot-guard.js'),'utf8')+'</script>':'')+'<script type="module" src="'+m.boot+'" data-day-shift-boot=""></script></body></html>';};
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/__use'){now=u.searchParams.get('v');r.end(now);return;}if(u.pathname==='/__slow'){slow=+u.searchParams.get('ms');r.end('ok');return;}if(u.pathname==='/__log'&&q.method==='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{fs.appendFileSync(path.join(__dirname,'sim-'+(u.searchParams.get('run')||'x')+'.log'),b+'\n');r.end('ok');});return;}
 if(u.pathname==='/__log'){r.end(log.splice(0).join('\n'));return;}
 if(u.pathname==='/games/day-shift/'){const b=page(),v=now;setTimeout(()=>{log.push('page '+v);r.setHeader('content-type','text/html');r.setHeader('cache-control','max-age=0');r.end(b);},slow);return;}
 const f=path.join(roots[now],decodeURIComponent(u.pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){log.push('404 '+u.pathname);r.statusCode=404;r.end('no');return;}
 r.setHeader('content-type',types[f.split('.').pop()]||'application/octet-stream');r.setHeader('cache-control',process.env.AGE||'max-age=600');r.end(fs.readFileSync(f));
}).listen(PORT,'127.0.0.1',()=>console.log('up',PORT));
