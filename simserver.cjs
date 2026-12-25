// The exact shipped build plus a small reporter. node simserver.cjs PORT ROOT
const http=require('http'),fs=require('fs'),path=require('path');const PORT=+process.argv[2],ROOT=path.resolve(process.argv[3]);const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2',webp:'image/webp',avif:'image/avif',png:'image/png',svg:'image/svg+xml',wasm:'application/wasm',bin:'application/octet-stream',pack:'application/octet-stream'};
const slow=+(process.env.SLOW||0);
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/__log'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{fs.appendFileSync(path.join(__dirname,'sim-'+(u.searchParams.get('run')||'x')+'.log'),b+'\n');r.end('ok');});return;}
 if(u.pathname==='/__probe.js'){r.setHeader('content-type','text/javascript');r.setHeader('cache-control','no-store');r.end(fs.readFileSync(path.join(__dirname,'probe.cjs')));return;}
 if(u.pathname==='/__robot.js'){r.setHeader('content-type','text/javascript');r.setHeader('cache-control','no-store');r.end(fs.readFileSync(path.join(__dirname,'robot.cjs')));return;}
 if(u.pathname.startsWith('/scen/')){r.setHeader('content-type','text/plain');r.end(fs.readFileSync(path.join(__dirname,u.pathname)));return;}
 let f=path.join(ROOT,decodeURIComponent(u.pathname));if(!f.startsWith(ROOT)){r.statusCode=403;r.end();return;}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){r.statusCode=404;r.end('no');return;}let b=fs.readFileSync(f);const e=f.split('.').pop();r.setHeader('content-type',types[e]||'application/octet-stream');r.setHeader('cache-control','no-store');
 if(e==='html'&&u.searchParams.get('robot'))b=Buffer.from(b.toString().replace(/<head([^>]*)>/,'<head$1><script src="/__probe.js"></script><script src="/__robot.js"></script>'));
 else if(e==='html'&&u.pathname.includes('day-shift'))b=Buffer.from(b.toString().replace(/<head([^>]*)>/,'<head$1><script src="/__probe.js"></script>'));
 setTimeout(()=>r.end(b),slow);
}).listen(PORT,'127.0.0.1',()=>console.log('up',PORT));
