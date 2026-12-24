// tiny static server: www first, then public
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root=path.join(__dirname,process.argv[3]||'www'),port=+(process.argv[2]||8300),zip=!!process.argv[3];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.bin':'application/octet-stream','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'};
http.createServer((q,s)=>{
 if(q.method==='POST'){let b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const n=path.basename(new URL(q.url,'http://x').pathname);fs.appendFileSync(path.join(__dirname,'out',n),Buffer.concat(b));s.writeHead(200,{'access-control-allow-origin':'*'});s.end('ok');});return;}
 let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.normalize(root+p);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}
 const h={'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':zip?'max-age=600':'no-store'};
 if(zip&&/\.(html|js|css|txt|json|svg|bin)$/.test(f)){const z=zlib.gzipSync(fs.readFileSync(f),{level:6});h['content-encoding']='gzip';h['content-length']=z.length;s.writeHead(200,h);s.end(z);return;}
 s.writeHead(200,h);fs.createReadStream(f).pipe(s);
}).listen(port,'127.0.0.1');
