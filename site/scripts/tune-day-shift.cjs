// The rest of the page (menu, footer, sign-up form) runs on the site framework. On this one
// page the framework waits until the game has arrived, or until somebody touches it.
const fs=require('fs'),path=require('path');
const file=path.join(__dirname,'../out/games/day-shift/index.html');
let html=fs.readFileSync(file,'utf8');const wait=[];
// The title screen as plain HTML with its own styles, then the list of files the game needs.
const {html:title,critical,...pack}=JSON.parse(fs.readFileSync(path.join(__dirname,'../out/games/day-shift/app/manifest.json'),'utf8')),slot='<div id="day-shift"></div>';
if(!html.includes(slot))throw new Error('No place for the game on the Day Shift page');
// Everything extra goes inside the game's own box or the head, where the framework does not look.
html=html.replace(slot,()=>'<div id="day-shift"><style>'+critical+'</style>'+title+'</div>');
html=html.replace('</head>',()=>'<script>window.__dayShift='+JSON.stringify(pack).replace(/</g,'\\u003c')+'</script><script type="module" data-day-shift-boot="" src="'+pack.boot+'"></script></head>');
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
