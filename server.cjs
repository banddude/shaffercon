// tiny static server: www first, then public
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root=path.join(__dirname,'www'),port=+(process.argv[2]||8300);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.bin':'application/octet-stream','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'};
http.createServer((q,s)=>{
 if(q.method==='POST'){let b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const n=path.basename(new URL(q.url,'http://x').pathname);fs.appendFileSync(path.join(__dirname,'out',n),Buffer.concat(b));s.writeHead(200,{'access-control-allow-origin':'*'});s.end('ok');});return;}
 let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.normalize(root+p);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}
 s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(s);
}).listen(port,'127.0.0.1');
