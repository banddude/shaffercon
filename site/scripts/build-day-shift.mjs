// Day Shift LA ships as its own small bundle, separate from the site's framework, so it
// can start on a bad connection. Runs before `next build` and `next dev`.
// Output: public/games/day-shift/app/ (generated, not committed)
import * as esbuild from 'esbuild';
import postcss from 'postcss';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {leanThree} from './lean-three.mjs';

const site=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),game=path.join(site,'app/games/day-shift'),out=path.join(site,'public/games/day-shift/app'),base='/games/day-shift/app/';
const dev=process.argv.includes('--dev'),sheets=new Map();
/** CSS modules with stable, readable names: city.module.css .goal becomes .city-goal. */
function sheet(file){
 const old=sheets.get(file);if(old)return old.names;
 const tag=(file.includes('night-shift')?'n-':'')+path.basename(file,'.module.css'),names={},tree=postcss.parse(fs.readFileSync(file,'utf8')),frames=new Set();
 tree.walkAtRules(/keyframes$/,r=>{frames.add(r.params);r.params=tag+'-'+r.params;});
 tree.walkRules(r=>{if(r.parent?.type==='atrule'&&/keyframes$/.test(r.parent.name))return;r.selector=r.selector.replace(/\.(-?[A-Za-z_][\w-]*)/g,(_,n)=>{names[n]=tag+'-'+n;return '.'+names[n];});});
 tree.walkDecls(/^animation(-name)?$/,d=>{d.value=d.value.replace(/[A-Za-z_][\w-]*/g,w=>frames.has(w)?tag+'-'+w:w);});
 sheets.set(file,{names,css:tree.toString()});return names;
}
const styles={name:'styles',setup(b){b.onLoad({filter:/\.module\.css$/},a=>({contents:'export default '+JSON.stringify(sheet(a.path)),loader:'js'}));}};
const light={react:'preact/compat','react-dom':'preact/compat','react/jsx-runtime':'preact/jsx-runtime','next/link':path.join(game,'play/link.tsx')};
const shared={bundle:true,jsx:'automatic',jsxImportSource:'preact',alias:light,plugins:[styles,leanThree],define:{'process.env.NODE_ENV':dev?'"development"':'"production"'},logLevel:'warning',target:'es2020',nodePaths:[path.join(site,'node_modules')]};
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const result=await esbuild.build({...shared,entryPoints:{boot:path.join(game,'play/boot.ts')},splitting:true,format:'esm',outdir:out,entryNames:'[name]-[hash]',chunkNames:'[name]-[hash]',minify:!dev,sourcemap:false,legalComments:'none',metafile:true});
// Every file a piece of the game needs before it can run.
const files=Object.fromEntries(Object.entries(result.metafile.outputs).map(([k,v])=>[path.basename(k),v]));
const entry=name=>{const hit=Object.entries(files).find(([,v])=>v.entryPoint&&v.entryPoint.replace(/\\/g,'/').endsWith(name));if(!hit)throw new Error('No bundle for '+name);return hit[0];};
const needs=(name,seen=new Set())=>{if(!seen.has(name)){seen.add(name);for(const i of files[name].imports)if(i.kind==='import-statement')needs(path.basename(i.path),seen);}return seen;};
const now=new Set(['play/shell.tsx','day-shift/scene.ts'].flatMap(n=>[...needs(entry(n))])),story=new Set(['day-shift/indoors.ts','company/OpsView.tsx'].flatMap(n=>[...needs(entry(n))]).filter(f=>!now.has(f))),later=Object.keys(files).filter(f=>f.endsWith('.js')&&!now.has(f)&&!story.has(f)&&f!==entry('play/boot.ts'));
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,8),target=['safari15','chrome100','firefox100'];
// Styles travel with the code that uses them: the city's now, the rooms' with the story, the side gigs' later.
const wave=file=>{const hit=Object.entries(files).find(([,v])=>Object.keys(v.inputs).some(i=>file.replace(/\\/g,'/').endsWith(i)));return hit&&story.has(hit[0])?'story':hit&&later.includes(hit[0])?'later':'game';};
const cssNames={};for(const w of ['game','story','later']){const {code}=await esbuild.transform([...sheets].filter(([f])=>wave(f)===w).map(([,s])=>s.css).join('\n'),{loader:'css',minify:!dev,target});cssNames[w]=w+'-'+hash(code)+'.css';fs.writeFileSync(path.join(out,cssNames[w]),code);}
// The title screen as plain HTML, so it is on the page before any script is.
const tmp=path.join(out,'title.mjs');
await esbuild.build({...shared,entryPoints:[path.join(game,'play/title.tsx')],outfile:tmp,format:'esm',platform:'node',minify:false,external:[]});
const {title,loading}=await import(pathToFileURL(tmp).href+'?'+Date.now());const html=title(),wait=loading();fs.rmSync(tmp);
// Only the rules the title screen uses travel inside the page.
const used=new Set([...(html+wait).matchAll(/class="([^"]+)"/g)].flatMap(m=>m[1].split(/\s+/))),first=postcss.parse([...sheets.values()].map(s=>s.css).join('\n'));
first.walkRules(r=>{if(r.parent?.type==='atrule'&&/keyframes$/.test(r.parent.name))return;const keep=r.selectors.filter(s=>{const n=[...s.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map(m=>m[1]);return n.length>0&&n.every(x=>used.has(x));});if(keep.length)r.selectors=keep;else r.remove();});
first.walkComments(c=>{c.remove();});const live=first.toString();first.walkAtRules(/keyframes$/,r=>{if(!new RegExp('[^-\\w]'+r.params+'[^-\\w]').test(live.replace(new RegExp('keyframes\\s+'+r.params),'')))r.remove();});
for(let i=0;i<3;i++)first.walkAtRules(r=>{if(r.nodes&&!r.nodes.length)r.remove();});
const letters="@font-face{font-family:'Day Shift';font-weight:700;src:url('data:font/woff2;base64,"+fs.readFileSync(path.join(game,'play/title.woff2')).toString('base64')+"') format('woff2')}";
const critical=(await esbuild.transform(letters+first.toString(),{loader:'css',minify:true,target})).code.trim();
const size=f=>gzipSync(fs.readFileSync(path.join(out,f)),{level:9}).length,crew=n=>{const p=path.join(site,'public/games/day-shift',n);return {f:'/games/day-shift/'+n+'?v='+hash(fs.readFileSync(p)),b:fs.statSync(p).size};};
const item=f=>({f:base+f,b:size(f)}),list=(names)=>[...names].map(item).sort((a,b)=>b.b-a.b);
// On a slow line all of that arrives as one tight package instead. scripts/squeeze explains it.
let tight;if(!dev){
 const box=fs.readFileSync(path.join(site,'scripts/squeeze/squeeze.wasm')),tool=fs.readFileSync(path.join(game,'play/unsqueeze.wasm')),parts=[...list(now).map(x=>path.basename(x.f)),cssNames.game].map(f=>[f,fs.readFileSync(path.join(out,f))]),text=Buffer.concat(parts.map(p=>p[1]));
 const a=(await WebAssembly.instantiate(box)).instance.exports;new Uint8Array(a.memory.buffer).set(text,a.source());const n=a.squeeze(text.length),small=Buffer.from(new Uint8Array(a.memory.buffer,a.input(),n));
 // Unpack it again right here, the way a phone will. Every byte has to match.
 const b=(await WebAssembly.instantiate(tool)).instance.exports;b.start();new Uint8Array(b.memory.buffer).set(small,b.input());let sum=0x811c9dc5;for(const c of text)sum=Math.imul(sum^c,0x01000193);
 if(b.more(n,n,text.length)!==text.length||!text.equals(Buffer.from(new Uint8Array(b.memory.buffer,b.output(),text.length))))throw new Error('The packed game does not match');
 const f='game-'+hash(small)+'.pack';fs.writeFileSync(path.join(out,f),small);tight={f:base+f,b:n,n:text.length,sum:sum>>>0,parts:parts.map(p=>[p[0],p[1].length]),tool:tool.toString('base64'),shell:entry('play/shell.tsx')};
}
const manifest={boot:base+entry('play/boot.ts'),css:item(cssNames.game),now:[...list(now),crew('crew-1.bin')],story:[item(cssNames.story),...list(story),crew('crew-2.bin')],later:[item(cssNames.later),...list(later)],html,loading:wait,critical,tight};
// The page, the list and the worker all carry the same version, so an open page can tell when the game has moved on.
const version=manifest.v=hash(JSON.stringify(manifest));
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));
// The worker that keeps a copy, so the second visit needs no internet at all.
fs.writeFileSync(path.join(site,'public/games/day-shift/sw.js'),fs.readFileSync(path.join(game,'play/sw.js'),'utf8').replaceAll('__VERSION__',version).replace('__FILES__',JSON.stringify([manifest.boot,manifest.css.f,...manifest.now.map(x=>x.f),...manifest.story.map(x=>x.f),...manifest.later.map(x=>x.f),'/fonts/manrope-latin.woff2','/fonts/barlow-condensed-bold-latin.woff2'])));
const kb=l=>Math.round(l.reduce((s,x)=>s+x.b,0)/1024);
console.log('Day Shift: first '+kb([manifest.css,...manifest.now])+' KB'+(tight?' ('+kb([tight,...manifest.now.filter(x=>x.f.includes('.bin'))])+' on a slow line)':'')+', story '+kb(manifest.story)+' KB, then '+kb(manifest.later)+' KB. '+manifest.now.length+' + '+manifest.story.length+' + '+manifest.later.length+' files, title '+Math.round((html.length+critical.length)/1024)+' KB.');
if(process.argv.includes('--sizes')){
 for(const x of [...manifest.now,...manifest.story,...manifest.later])console.log((manifest.now.includes(x)?'now   ':manifest.story.includes(x)?'story ':'later ')+String(x.b).padStart(7),x.f.split('/').pop());
 for(const [k,v] of Object.entries(files)){if(size(k)<18000)continue;console.log('\n'+k,size(k));for(const [f,i] of Object.entries(v.inputs).sort((a,b)=>b[1].bytesInOutput-a[1].bytesInOutput).slice(0,14))console.log('  '+String(i.bytesInOutput).padStart(7),f.replace(/.*node_modules\//,''));}
}
