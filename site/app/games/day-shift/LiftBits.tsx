'use client';
import {Car,Frown,Laugh,Meh,Smile} from 'lucide-react';
import {tastes,type Lift,type Paid} from './lifts';
import s from './city.module.css';

/** Who is in the passenger seat, how long they have got and how they feel about you. */
export function LiftChip({ride}:{ride:Lift}){
 const n=Math.ceil(ride.left),Face=ride.mood>4?Laugh:ride.mood>2.7?Smile:ride.mood>1.4?Meh:Frown;
 return <div className={s.lift} role="group" aria-label={ride.who.name+' in the passenger seat'} data-late={n<=0}>
  <Face size={34} strokeWidth={2.1}/><span><b>{ride.who.name}</b><small>{tastes[ride.who.taste]}</small></span><strong>{n>0?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Late'}</strong>
  <i aria-hidden="true"><u style={{width:ride.mood*20+'%'}}/></i>
 </div>;
}
export function LiftDone({paid,rating}:{paid:Paid;rating:number}){
 return <div className={s.deed} role="status"><i><Car size={22} strokeWidth={2.4}/></i><span><small>{paid.who.name} · {paid.stars} star{paid.stars>1?'s':''} · {paid.streak>1?paid.streak+' happy riders in a row':'Your rating '+rating.toFixed(1)}</small><b>“{paid.line}”</b></span><strong>+${paid.pay}</strong></div>;
}
