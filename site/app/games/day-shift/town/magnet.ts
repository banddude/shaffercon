// The magnet, and the signs that say where to throw it.
import {M,type Mason,type P} from './mason';

const red=0xc9342a,steel=0xb9c0c5;
/** A smooth bent bar: up one side, around and down the other. `r` is the bend, `w` how thick, `y0` the tips and `y1` where it starts to turn. */
function bent(b:Mason,x:number,z:number,r:number,w:number,y0:number,y1:number,n=12){
 const rows:P[][]=[],ring=(cx:number,cy:number,nx:number,ny:number)=>rows.push(Array.from({length:10},(_,i)=>{const a=i/9*Math.PI*2,c=Math.cos(a)*w,q=-Math.sin(a)*w;return [x+cx+nx*c,cy+ny*c,z+q] as P;}));
 ring(r,y0,1,0);for(let i=0;i<=n;i++){const a=Math.PI*i/n;ring(Math.cos(a)*r,y1+Math.sin(a)*r,Math.cos(a),Math.sin(a));}ring(-r,y0,-1,0);b.sheet(rows,red);
}
/** The famous kind of magnet: red, bent, silver at the ends. Hangs from y = 0. */
export function horseshoe(b:Mason,y=0){bent(b,0,0,.13,.055,y+.09,y+.26);for(const s of [-1,1])b.drum(s*.13,y,0,.057,.057,.10,12,0xe6ebee,{kind:M.metal});b.rod([0,y+.42,0],[0,y+.48,0],.022,steel,{n:6});}
/** A post at the water with a big magnet on it, so you know. */
export function bankSign(b:Mason,x:number,z:number,face:number){
 b.at(x,z,face+Math.PI);b.rod([1.5,0,.1],[1.5,1.55,.1],.035,0x6b4a2c,{n:6});b.box(1.5,1.12,.14,.62,.62,.05,0xf4f1e8);b.box(1.5,1.09,.13,.68,.68,.04,0x2b7fbd);
 bent(b,1.5,.185,.13,.045,1.32,1.45,9);for(const q of [-1,1])b.drum(1.5+q*.13,1.23,.185,.046,.046,.10,8,0x8f979b);
 // A bucket for whatever comes up.
 b.drum(-.72,0,.12,.15,.19,.34,14,0x9aa3a9,{cap:false,kind:M.metal});b.drum(-.72,.30,.12,.175,.175,.01,14,0x1f7480);
}
