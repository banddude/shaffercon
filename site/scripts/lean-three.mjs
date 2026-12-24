// Trims three.js to what Day Shift draws. The library ships shaders for clear coat, sheen,
// virtual reality headsets and a dozen other things this game never turns on. Every piece
// removed here sits behind a switch that stays off, so the picture is identical.
import fs from 'node:fs';
const never=new Set(['TOON','MATCAP','USE_LOGARITHMIC_DEPTH_BUFFER','USE_REVERSED_DEPTH_BUFFER','USE_ALPHAHASH','USE_ANISOTROPY','USE_BATCHING','USE_BATCHING_COLOR','USE_CLEARCOAT','USE_CLEARCOATMAP','USE_CLEARCOAT_NORMALMAP','USE_CLEARCOAT_ROUGHNESSMAP','USE_DISPERSION','USE_DISPLACEMENTMAP','USE_GRADIENTMAP','USE_IRIDESCENCE','USE_IRIDESCENCEMAP','USE_IRIDESCENCE_THICKNESSMAP','USE_LIGHTMAP','USE_LIGHT_PROBES','USE_INSTANCING_MORPH','USE_MORPHTARGETS','USE_MORPHNORMALS','USE_MORPHCOLORS','USE_SHEEN','USE_SHEEN_COLORMAP','USE_SHEEN_ROUGHNESSMAP','USE_SPECULAR','USE_SPECULAR_COLORMAP','USE_SPECULAR_INTENSITYMAP','USE_SPECULARMAP','USE_THICKNESSMAP','USE_TRANSMISSION','USE_TRANSMISSIONMAP','USE_ANISOTROPYMAP','USE_NORMALMAP_OBJECTSPACE','USE_POINTS_UV','USE_VIDEO_TEXTURE','DECODE_VIDEO_TEXTURE','IOR','PHYSICAL_NEVER','USE_LIGHT_PROBES_GRID','DITHERING','USE_SIZEATTENUATION_NEVER','ENVMAP_TYPE_CUBE','USE_COLOR_NEVER']);
/** Is the condition of an #if made only of switches that are never on? */
function dead(line){
 let m=line.match(/^#ifdef\s+(\w+)\s*$/);if(m)return never.has(m[1]);
 m=line.match(/^#if\s+(.+)$/);if(!m||!/^(\s*defined\s*\(\s*\w+\s*\)\s*(\|\|)?)+$/.test(m[1]))return false;
 return [...m[1].matchAll(/defined\s*\(\s*(\w+)\s*\)/g)].every(x=>never.has(x[1]));
}
export function glsl(src){
 const out=[],stack=[];
 for(const line of src.split('\n')){
  const t=line.trim(),top=stack[stack.length-1],off=stack.some(s=>s.off);
  if(/^#if/.test(t)){const d=!off&&dead(t);const live=/^#ifndef\s+(\w+)/.exec(t),always=!off&&!!live&&never.has(live[1]);stack.push({off:off||d,mine:d||always,outer:off,kept:always});if(!off&&!d&&!always)out.push(line);continue;}
  if(/^#elif/.test(t)&&top&&!top.outer&&top.mine){if(top.off&&!top.kept){top.off=top.mine=false;out.push(line.replace('#elif','#if'));}else top.off=true;continue;}
  if(/^#else/.test(t)){if(top.outer)continue;if(top.mine){top.off=top.kept;continue;}out.push(line);continue;}
  if(/^#endif/.test(t)){const s=stack.pop();if(!s.outer&&!s.mine)out.push(line);continue;}
  if(!off&&t)out.push(line.replace(/^\s+/,'').replace(/\s*([=+*\/<>,;(){}?:&|-])\s*/g,(a,c)=>/^#/.test(t)?a:c));
 }
 return out.join('\n');
}
const drop=/^(meshtoon|meshmatcap|meshnormal|linedashed|equirect|cube|backgroundCube|distanceRGBA)_(vert|frag)$/;
function cut(src,name,stub){
 const at=src.search(new RegExp('^class '+name+'\\b','m'));if(at<0)throw new Error('No '+name);
 let i=src.indexOf('{',at),d=0,q='';for(;i<src.length;i++){const c=src[i];if(q){if(c==='\\')i++;else if(c===q)q='';continue;}
  if(c==='/'&&src[i+1]==='/'){i=src.indexOf('\n',i);continue;}if(c==='/'&&src[i+1]==='*'){i=src.indexOf('*/',i)+1;continue;}
  if(c==='"'||c==="'"||c==='`'){q=c;continue;}if(c==='{')d++;else if(c==='}'&&!--d)break;}
 return src.slice(0,at)+stub+src.slice(i+1);
}
export function lean(src){
 const keys=new Map([...src.match(/const ShaderChunk = \{([\s\S]*?)\n\};/)[1].matchAll(/^\s*(\w+): ([\w$]+)/gm)].map(m=>[m[2],m[1]]));
 src=src.replace(/^((?:var|const) ([\w$]+) = )("(?:[^"\\]|\\.)*");$/gm,(all,head,id,text)=>{const k=keys.get(id);if(!k)return all;return head+JSON.stringify(drop.test(k)?'void main(){}':glsl(JSON.parse(text)))+';';});
 src=cut(src,'WebXRManager',`class WebXRManager extends EventDispatcher{constructor(){super();this.enabled=false;this.isPresenting=false;this.cameraAutoUpdate=false;}
 setAnimationLoop(){}dispose(){}hasDepthSensing(){return false;}getDepthSensingMesh(){return null;}getEnvironmentBlendMode(){return undefined;}getSession(){return null;}getCamera(){return null;}updateCamera(){}}`);
 // Something can be thrown away while its shader is still cooking. The library trips over that and never reports back.
 const wait='if ( program.isReady() ) {';if(src.split(wait).length!==2)throw new Error('three.js changed how it waits for shaders');src=src.replace(wait,'if ( ! program || program.isReady() ) {');
 return cut(src,'WebXRDepthSensing','class WebXRDepthSensing{}');
}
/** Nobody gets to throw out a shader the game draws with. The airplanes over the city once flew in the dark for a whole day because of that. */
const kinds=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?kinds(dir+'/'+f.name):/\.tsx?$/.test(f.name)?[...fs.readFileSync(dir+'/'+f.name,'utf8').matchAll(/new T\.(\w+)Material\b/g)].map(m=>m[1].toLowerCase()):[]);
export const leanThree={name:'lean-three',setup(b){for(const k of new Set(kinds('app/games/day-shift')))if(drop.test(k+'_frag'))throw new Error('Day Shift draws with '+k+', so lean-three.mjs has to keep its shader');b.onLoad({filter:/three[\\/]build[\\/]three\.module\.js$/},a=>({contents:lean(fs.readFileSync(a.path,'utf8')),loader:'js'}));}};
