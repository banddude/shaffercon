// node t.cjs scenario W H "names" cols width : run it, then glue the pictures together and print them
const cp=require('child_process'),fs=require('fs');const [,,scen,W,H,names,cols,width]=process.argv;
fs.rmSync('out',{recursive:true,force:true});fs.mkdirSync('out');
let log='';try{log=cp.execSync(`node run.cjs scen/${scen}.cjs ${W} ${H} 2>&1`,{timeout:52000,encoding:'utf8'});}catch(e){log=(e.stdout||'')+' ERR '+(e.message||'').slice(0,300);}
console.log(log.slice(0,3500));
const list=(names||'').split(' ').filter(n=>fs.existsSync('out/'+n+'.jpg')),c=+(cols||2);if(!list.length&&fs.existsSync('out/fail.jpg'))list.push('fail');
if(list.length){const rows=Math.ceil(list.length/c),inputs=list.map(n=>'-i out/'+n+'.jpg').join(' ');let f=list.map((_,i)=>`[${i}]scale=${width||900}:-1[s${i}]`).join(';');const pos=list.map((_,i)=>`${i%c?Array(i%c).fill('w0').join('+'):0}_${Math.floor(i/c)?Array(Math.floor(i/c)).fill('h0').join('+'):0}`).join('|');
 f+=list.length>1?`;${list.map((_,i)=>`[s${i}]`).join('')}xstack=inputs=${list.length}:layout=${pos}:fill=black`:';[s0]null';
 cp.execSync(`ffmpeg -v error -y ${inputs} -filter_complex "${f}" -q:v ${process.env.QV||4} out/sheet.jpg`);
 console.log('\n@@BEGIN sheet.jpg\n'+fs.readFileSync('out/sheet.jpg').toString('base64').replace(/(.{180})/g,'$1\n')+'\n@@END');}
