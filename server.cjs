// tiny static server: www first, then public
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root=path.join(__dirname,process.argv[3]||'www'),port=+(process.argv[2]||8300),zip=!!process.argv[3];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.bin':'application/octet-stream','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'};
// NET="kbps,latency" makes this a slow line: every byte of every request shares one pipe.
const [kbps,lag]=(process.env.NET||'').split(',').map(Number),pipe=[];let tick=0;
if(kbps){let owe=0,was=Date.now();setInterval(()=>{const now=Date.now();owe=Math.min(kbps*125*.05,owe+(now-was)/1000*kbps*125);was=now;while(owe>=1&&pipe.length){const j=pipe[tick%=pipe.length],n=Math.min(1400,j.b.length-j.at);if(owe<Math.min(n,1400)&&owe<n)break;j.s.write(j.b.subarray(j.at,j.at+n));j.at+=n;owe-=n+60;if(j.at>=j.b.length){j.s.end();pipe.splice(tick,1);}else tick++;}},4);}
const send=(s,code,h,b)=>{if(!kbps){s.writeHead(code,h);s.end(b);return;}setTimeout(()=>{s.writeHead(code,h);s.flushHeaders();if(b.length)pipe.push({s,b,at:0});else s.end();},lag);};
http.createServer((q,s)=>{
 if(q.method==='POST'){let b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const n=path.basename(new URL(q.url,'http://x').pathname);fs.appendFileSync(path.join(__dirname,'out',n),Buffer.concat(b));s.writeHead(200,{'access-control-allow-origin':'*'});s.end('ok');});return;}
 let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.normalize(root+p);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}
 const h={'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':zip?'max-age=600':'no-store'};
 if(zip&&/\.(html|js|css|txt|json|svg|bin)$/.test(f)){const z=zlib.gzipSync(fs.readFileSync(f),{level:6});h['content-encoding']='gzip';h['content-length']=z.length;send(s,200,h,z);return;}
 let body=fs.readFileSync(f),code=200;const r=/^bytes=(\d+)-$/.exec(q.headers.range||'');if(r){const at=+r[1];h['content-range']='bytes '+at+'-'+(body.length-1)+'/'+body.length;body=body.subarray(at);code=206;}h['accept-ranges']='bytes';h['content-length']=body.length;send(s,code,h,body);
}).listen(port,'127.0.0.1');
