import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
const worker=(await import('data:text/javascript;base64,'+(await readFile(new URL('./index.js',import.meta.url))).toString('base64'))).default;
const db = new DatabaseSync(':memory:');
db.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
const DB={prepare(sql,args=[]){const stmt=db.prepare(sql);return {bind:(...next)=>DB.prepare(sql,next),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}};
const code='A'.repeat(26),snapshot={version:1,position:{x:5,z:3},completed:[],money:35,visited:[],dispatch:{high:64}};
async function call(action,revision,status,snap=snapshot,key=code,origin='https://shaffercon.com'){
 const r=await worker.fetch(new Request('https://save.local/api/save',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action,revision,snapshot:snap,code:key})}),{DB});
 assert.equal(r.status,status);
 return r.json();
}
assert.equal((await worker.fetch(new Request('https://save.local/api/save',{method:'OPTIONS',headers:{origin:'https://shaffercon.com'}}),{DB})).status,204);
await call('put',0,403,snapshot,code,'https://example.net');
await call('put',0,400,{});
await call('put',0,400,snapshot,'bad');
await call('put',0,400,{...snapshot,oversize:'A'.repeat(70000)});
assert.equal((await call('put',0,200)).revision,1);
assert.notEqual(db.prepare('SELECT id FROM shifts').get().id,code);
await call('get',0,404,snapshot,'B'.repeat(26));
assert.deepEqual((await call('get',0,200)).snapshot,snapshot);
await call('put',0,409);
await call('put',1,200,{...snapshot,money:500});
await call('put',1,409);
await call('remove',1,409);
assert.equal((await call('get',1,200)).snapshot.money,500);
await call('remove',2,200);
await call('get',0,404);
console.log('Day Shift save service tests passed');

const limited=await worker.fetch(new Request('https://save.local/api/save',{method:'POST',headers:{origin:'https://shaffercon.com','content-type':'application/json','CF-Connecting-IP':'192.0.2.11'},body:'{}'}),{DB,SAVE_LIMIT:{limit:()=>({success:false})}});
assert.equal(limited.status,429);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM shifts').get().n,0);
