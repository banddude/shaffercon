import {useEffect,useState,type ComponentType} from 'react';
import type {Pack} from './play/files';
import {piece} from './load';

/** The starter that travels inside the page knows how to fetch styles. */
const wear=(w:'story'|'later')=>(window as Window&{__dayShift?:Pack}).__dayShift?.wear?.(w);
/** A screen that stays out of the first download. It loads the first time it is needed, or quietly before that. */
export function part<P extends object>(load:()=>Promise<{default:ComponentType<P>}>,wave:'story'|'later'='later'){
 let C:ComponentType<P>|null=null;
 const get=async()=>{for(let n=0;!C;n++)try{C=(await Promise.all([piece(load),wear(wave)]))[0].default;}catch(e){if(n>5)throw e;await new Promise(d=>setTimeout(d,700*1.7**n));}return C;};
 return function Part(p:P){
  const [,go]=useState(0);useEffect(()=>{let on=true;if(!C)void get().then(()=>{if(on)go(1);});return ()=>{on=false;};},[]);
  return C?<C {...p}/>:null;
 };
}
