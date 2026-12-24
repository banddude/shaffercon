// The rest of the page (menu, footer, sign-up form) runs on the site framework. On this one
// page the framework waits until the game has arrived, or until somebody touches it.
const fs=require('fs'),path=require('path');
const file=path.join(__dirname,'../out/games/day-shift/index.html');
let html=fs.readFileSync(file,'utf8');const wait=[];
// The title screen as plain HTML with its own styles, then the list of files the game needs.
const out=path.join(__dirname,'../out'),listFile=path.join(out,'games/day-shift/app/manifest.json'),year='/_next/static/day-shift/';
// Files under /_next/static are kept by the network edge and by browsers for a year, everything
// else for ten minutes. Every one of these has its fingerprint in the name, so a year is right.
fs.mkdirSync(path.join(out,year),{recursive:true});
for(const f of fs.readdirSync(path.join(out,'games/day-shift/app')))if(/\.(js|css)$/.test(f))fs.copyFileSync(path.join(out,'games/day-shift/app',f),path.join(out,year,f));
const move=u=>{
 if(u.startsWith('/games/day-shift/app/'))return year+u.slice('/games/day-shift/app/'.length);
 const m=u.match(/^\/games\/day-shift\/(crew-\d)\.bin\?v=(\w+)$/);if(!m)return u;
 const to=year+m[1]+'-'+m[2]+'.bin';fs.copyFileSync(path.join(out,'games/day-shift',m[1]+'.bin'),path.join(out,to));return to;
};
const list=JSON.parse(fs.readFileSync(listFile,'utf8')),items=[list.css,...list.now,...list.story,...list.later];
const worker=path.join(out,'games/day-shift/sw.js');let sw=fs.readFileSync(worker,'utf8');
for(const x of [...items.map(i=>[i,'f']),[list,'boot']]){const [o,k]=x,to=move(o[k]);sw=sw.split(JSON.stringify(o[k])).join(JSON.stringify(to));o[k]=to;}
fs.writeFileSync(worker,sw);fs.writeFileSync(listFile,JSON.stringify(list));
for(const i of [...items.map(x=>x.f),list.boot])if(!fs.existsSync(path.join(out,i)))throw new Error('Missing game file '+i);
const {html:title,critical,...pack}=list,slot='<div id="day-shift"></div>';
if(!html.includes(slot))throw new Error('No place for the game on the Day Shift page');
// Everything extra goes inside the game's own box or the head, where the framework does not look.
html=html.replace(slot,()=>'<div id="day-shift"><style>'+critical+'</style>'+title+'</div>');
html=html.replace('</head>',()=>'<script>window.__dayShift='+JSON.stringify(pack).replace(/</g,'\\u003c')+'</script></head>');
// The first script travels inside the page. On a slow line that saves a whole trip.
const starter=fs.readFileSync(path.join(out,pack.boot),'utf8').replace(/(["'])\.\/(?=[\w-]+\.js\1)/g,(_,q)=>q+year);
if(/<\/script|<!--/i.test(starter)||/["']\.\//.test(starter))throw new Error('The game starter cannot go inside the page');
html=html.replace('</body>',()=>'<script type="module" data-day-shift-boot="">'+starter+'</script></body>');
html=html.replace(/<script src="(\/_next\/static\/[^"]+)"([^>]*)><\/script>/g,(all,src,rest)=>{if(/noModule|nomodule/.test(rest))return all;wait.push(src);return '';});
html=html.replace(/<link rel="preload" as="script"[^>]*href="\/_next\/static\/[^"]+"[^>]*\/>/g,'');
if(!wait.length)throw new Error('No framework scripts found on the Day Shift page');
const boot=`(function(){var list=${JSON.stringify(wait)},on=0,again=null;
function load(){if(on)return;on=1;list.forEach(function(s){var e=document.createElement('script');e.src=s;e.async=false;document.body.appendChild(e);});}
function ready(n){for(;n&&n!==document;n=n.parentNode)for(var k in n)if(k.indexOf('__reactFiber$')===0)return true;return false;}
function touch(e){var t=e.target&&e.target.closest&&e.target.closest('button,summary,input,[role=button]');if(!t||t.closest('#day-shift'))return;load();
 if(e.type==='click'&&!ready(t)&&!again&&t.tagName!=='INPUT'){e.preventDefault();e.stopPropagation();again=t;var n=0,i=setInterval(function(){if(ready(t)||n++>150){clearInterval(i);again=null;if(ready(t))t.click();}},60);}}
['pointerdown','focusin','click'].forEach(function(n){document.addEventListener(n,touch,true);});
window.addEventListener('day-shift-ready',function(){setTimeout(load,300);});setTimeout(load,25000);})();`;
html=html.replace('</body>',()=>'<script>'+boot+'</script></body>');fs.writeFileSync(file,html);
console.log('Day Shift page: '+wait.length+' framework scripts wait for the game.');
