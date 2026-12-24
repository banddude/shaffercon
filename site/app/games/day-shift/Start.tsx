'use client';
import {useEffect} from 'react';
import type {Pack} from './play/files';

type Page=Window&{__dayShiftStop?:()=>void};
/** Arriving from another page of the site, the page's own scripts do not run by themselves. Leaving, the game has to stop. */
export default function Start(){
 useEffect(()=>{
  let on=true;const w=window as Page;
  if(!document.querySelector('script[data-day-shift-boot]'))void fetch('/games/day-shift/app/manifest.json').then(r=>r.json()).then((m:Pack&{html:string;critical:string})=>{
   const home=document.getElementById('day-shift');if(!on||!home)return;
   w.__dayShift=m;home.innerHTML='<style>'+m.critical+'</style>'+m.html;
   const s=document.createElement('script');s.type='module';s.src=m.boot+'?at='+Date.now();s.dataset.dayShiftBoot='';document.head.append(s);
  }).catch(()=>{});
  return ()=>{on=false;w.__dayShiftStop?.();document.querySelectorAll('script[data-day-shift-boot]').forEach(s=>s.remove());};
 },[]);
 return null;
}
