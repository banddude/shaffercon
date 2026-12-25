// The rest of the page (menu, footer, sign-up form) runs on the site framework. On this one
// page the framework waits until the game has arrived, or until somebody touches it.
const fs=require('fs'),path=require('path'),postcss=require('postcss'),{createHash}=require('crypto');
const file=path.join(__dirname,'../out/games/day-shift/index.html');
let html=fs.readFileSync(file,'utf8');const wait=[];
// The title screen as plain HTML with its own styles, then the list of files the game needs.
const out=path.join(__dirname,'../out'),listFile=path.join(out,'games/day-shift/app/manifest.json'),year='/_next/static/day-shift/';
// Files under /_next/static are kept by the network edge and by browsers for a year, everything
// else for ten minutes. Every one of these has its fingerprint in the name, so a year is right.
fs.mkdirSync(path.join(out,year),{recursive:true});
for(const f of fs.readdirSync(path.join(out,'games/day-shift/app')))if(/\.(js|css|pack)$/.test(f))fs.copyFileSync(path.join(out,'games/day-shift/app',f),path.join(out,year,f));
const move=u=>{
 if(u.startsWith('/games/day-shift/app/'))return year+u.slice('/games/day-shift/app/'.length);
 const m=u.match(/^\/games\/day-shift\/(crew-\d)\.bin\?v=(\w+)$/);if(!m)return u;
 const to=year+m[1]+'-'+m[2]+'.bin';fs.copyFileSync(path.join(out,'games/day-shift',m[1]+'.bin'),path.join(out,to));return to;
};
const list=JSON.parse(fs.readFileSync(listFile,'utf8')),items=[list.css,...list.now,...list.story,...list.later];
const worker=path.join(out,'games/day-shift/sw.js');let sw=fs.readFileSync(worker,'utf8');
for(const x of [...items.map(i=>[i,'f']),[list,'boot'],...list.tight?[[list.tight,'f']]:[]]){const [o,k]=x,to=move(o[k]);sw=sw.split(JSON.stringify(o[k])).join(JSON.stringify(to));o[k]=to;}
fs.writeFileSync(worker,sw);fs.writeFileSync(listFile,JSON.stringify(list));
for(const i of [...items.map(x=>x.f),list.boot])if(!fs.existsSync(path.join(out,i)))throw new Error('Missing game file '+i);
const {html:title,critical,...pack}=list,slot='<div id="day-shift"></div>';
if(!html.includes(slot))throw new Error('No place for the game on the Day Shift page');
// The site's own styles come inside the page: the rules this page uses, not the whole site's.
// The full sheets follow with the framework, for menus and anything else that opens later.
const sheets=[],names=new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(m=>m[1].split(/\s+/))),fonts=[];
html=html.replace(/<link rel="stylesheet" href="(\/_next\/static\/css\/[^"]+)"[^>]*\/>/g,(_,href)=>{sheets.push(href);return sheets.length===1?'<!--styles-->':'';});
if(!sheets.length)throw new Error('No site styles found on the Day Shift page');
const site=sheets.map(href=>{
 const tree=postcss.parse(fs.readFileSync(path.join(out,href),'utf8'));if(/url\((?!["']?(\/|data:|#))/.test(tree.toString()))throw new Error('A style with a relative address: '+href);
 tree.walkAtRules('font-face',r=>{fonts.push(r.toString());r.remove();});
 const here=s=>[...s.replace(/\((?:[^()]|\([^()]*\))*\)/g,'').matchAll(/\.((?:\\.|[\w-])+)/g)].every(m=>names.has(m[1].replace(/\\(.)/g,'$1')));
 tree.walkRules(r=>{if(r.parent?.type==='atrule'&&/keyframes$/.test(r.parent.name))return;const keep=r.selectors.filter(here);if(keep.length)r.selectors=keep;else r.remove();});
 for(let i=0;i<4;i++)tree.walkAtRules(r=>{if(r.nodes&&!r.nodes.length)r.remove();});
 return tree.toString();}).join('');
html=html.replace('<!--styles-->',()=>'<style>'+site+'</style>');pack.fonts=fonts.join('');
html=html.replace(/<link rel="preload"[^>]*as="(?:font|image)"[^>]*\/>/g,'');
// The logo in the header is already on this page as a drawing, so it doesn't need a file.
const art=title.match(/<svg viewBox="30 24 980 304"[^>]*>(.*?)<\/svg>/s);if(!art)throw new Error('No logo on the title screen');
const logo='data:image/svg+xml,'+("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1040 346.7' fill-rule='evenodd'>"+art[1].replace(/var\(--primary\)/g,'#2b7fbd').replace(/var\(--text\)/g,'#000').replace(/"/g,"'")+'</svg>').replace(/%/g,'%25').replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E');
if(!html.includes('src="/images/shaffer-logo-header.webp"'))throw new Error('No logo in the header');html=html.replace('src="/images/shaffer-logo-header.webp"',()=>'src="'+logo+'"');
// The first script travels inside the page. On a slow line that saves a whole trip.
const starter=fs.readFileSync(path.join(out,pack.boot),'utf8').replace(/(["'])\.\/(?=[\w-]+\.js\1)/g,(_,q)=>q+year);
if(/<\/script|<!--/i.test(starter)||/["']\.\//.test(starter))throw new Error('The game starter cannot go inside the page');
// A page from just before an update can miss its own files. Then it asks once for the newest page, by a name no cache has seen.
const guard="/[?&]r=/.test(location.search)||location.replace(location.pathname+'?r='+Date.now().toString(36)+location.hash)".replace(/&/g,'&amp;');
// Everything goes inside the game's own box, where the framework does not look. The starter runs
// the moment it lands, before the rest of the page is here.
html=html.replace(slot,()=>'<div id="day-shift"><style>'+critical+'</style>'+title+'<script>window.__dayShift='+JSON.stringify(pack).replace(/</g,'\\u003c')+'</script><script type="module" async data-day-shift-boot="" onerror="'+guard+'">'+starter+'</script></div>');
// What the framework needs to know about this page waits with the framework.
const notes=[];html=html.replace(/<script>((?:\(self\.__next_f|self\.__next_f)[\s\S]*?)<\/script>/g,(_,code)=>{notes.push(code);return '';});
if(!notes.length)throw new Error('No page data found on the Day Shift page');
const data=notes.join(';\n'),dataFile=year+'page-'+createHash('sha256').update(data).digest('hex').slice(0,8)+'.js';for(const f of [dataFile,dataFile.replace(year,'/games/day-shift/app/')])fs.writeFileSync(path.join(out,f),data);
html=html.replace(/<script src="(\/_next\/static\/[^"]+)"([^>]*)><\/script>/g,(all,src,rest)=>{if(/noModule|nomodule/.test(rest))return all;wait.push(src);return '';});
html=html.replace(/<link rel="preload" as="script"[^>]*href="\/_next\/static\/[^"]+"[^>]*\/>/g,'');
if(!wait.length)throw new Error('No framework scripts found on the Day Shift page');
wait.unshift(dataFile);
const boot=`(function(){var list=${JSON.stringify(wait)},looks=${JSON.stringify(sheets)},on=0,again=null;
function load(){if(on)return;on=1;looks.forEach(function(h){var e=document.createElement('link');e.rel='stylesheet';e.href=h;e.setAttribute('data-precedence','next');document.head.appendChild(e);});notes(list[0],function(){notes(list[0].replace('${year}','/games/day-shift/app/'));});}
function put(s,ok,no){var e=document.createElement('script');e.src=s;e.async=false;e.onload=ok||null;e.onerror=no||null;document.body.appendChild(e);}
// Without its notes the framework wipes the whole page, game and all. So it only starts once they are here.
function notes(s,no){put(s,function(){list.slice(1).forEach(function(s){put(s);});},no);}
function ready(n){for(;n&&n!==document;n=n.parentNode)for(var k in n)if(k.indexOf('__reactFiber$')===0)return true;return false;}
function touch(e){var t=e.target&&e.target.closest&&e.target.closest('button,summary,input,[role=button]');if(!t||t.closest('#day-shift'))return;load();
 if(e.type==='click'&&!ready(t)&&!again&&t.tagName!=='INPUT'){e.preventDefault();e.stopPropagation();again=t;var n=0,i=setInterval(function(){if(ready(t)||n++>150){clearInterval(i);again=null;if(ready(t))t.click();}},60);}}
['pointerdown','focusin','click'].forEach(function(n){document.addEventListener(n,touch,true);});
window.addEventListener('day-shift-ready',function(){setTimeout(load,300);});setTimeout(load,25000);})();`;
html=html.replace('</body>',()=>'<script>'+boot+'</script></body>');fs.writeFileSync(file,html);
console.log('Day Shift page: '+wait.length+' framework scripts wait for the game.');
