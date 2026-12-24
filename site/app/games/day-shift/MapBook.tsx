'use client';

import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, Check, ChevronRight, Crosshair, Magnet, MapPinned, Truck, X, Zap } from 'lucide-react';
import { roads, places, lakes, parks, river, HALF_W, HALF_H, fromLatLng } from './cityMap';
import {town} from './infill';
import s from './mapBook.module.css';

type Position = { x: number; z: number };
type Props = Position & {
  angle: number;
  van: Position;
  active: string;
  completed: string[];
  visited: string[];
  notes: Record<string,string>;
  extras?: (Position & { name: string })[];
  /** Good places to throw a magnet. */
  water?: (Position & { short: string })[];
  /** People on the sidewalk who could use a hand. */
  folk?: (Position & { name: string; wants?: string })[];
  route?: Position[];
  mini: boolean;
  onSelect: (id: string) => void;
  onExit: () => void;
};

const paths = roads.map(r => ({ ...r, line: r.points.map(p => p.join(',')).join(' ') }));
// Merge collinear blocks for labels, retaining all vertices for the road itself.
const labelRuns=paths.map(({name,points})=>{
  const line:typeof points=[];
  for(const p of points){
    const a=line[line.length-2],b=line[line.length-1];
    if(a && Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))<1)line.pop();
    line.push(p);
  }
  return {name,points:line};
});
const channel = river.map(p => p.join(',')).join(' ');
const fill = (name: string) => 'var(--arc-' + name + ')';
// Dark map, white streets, blue for water and for where you are headed.
const [ink, blue, mint, gold, paper, hot] = ['ink','blue','sky','blue','white','white'].map(fill);
const width = HALF_W * 2, height = HALF_H * 2;
// Use the same equirectangular scale as cityMap, measured over one degree.
const km = (fromLatLng(34,-118)[1]-fromLatLng(35,-118)[1])/111.195;
const bound = (n:number,limit:number) => Math.max(-limit,Math.min(limit,n));
const dist = (a:Position,b:Position) => Math.hypot(a.x-b.x,a.z-b.z);
const district = (name:string,lat:number,lng:number) => {
  const [x,z] = fromLatLng(lat,lng);
  return {name,x,z};
};
const areas = [
  district('HOLLYWOOD',34.108,-118.319),
  district('GRIFFITH PARK',34.122,-118.289),
  district('SILVER LAKE',34.105,-118.271),
  district('ECHO PARK',34.081,-118.253),
  district('DOWNTOWN',34.054,-118.26),
  district('LOS FELIZ',34.108,-118.292),
  district('ELYSIAN PARK',34.09,-118.241),
  district('KOREATOWN',34.059,-118.302),
];

// Keep the base layer stationary in game coordinates as the HUD moves.
const Streets = memo(function Streets({ mini }: { mini: boolean }) {
  return <>
    <rect x={-HALF_W} y={-HALF_H} width={width} height={height} fill={ink}/>
    {!mini && <g fill={paper} opacity=".11">
      {town.map((b,i)=><rect key={i} x={-b.w/2} y={-b.d/2} width={b.w} height={b.d} rx=".7" transform={'translate('+b.x.toFixed(1)+' '+b.z.toFixed(1)+')'+(b.turn?' rotate('+(-b.turn*180/Math.PI).toFixed(1)+')':'')}/>)}
    </g>}
    {parks.map((p,i) => <ellipse key={i} cx={p.x} cy={p.z} rx={p.rx} ry={p.rz}
      fill={paper} fillOpacity=".13" stroke={paper} strokeOpacity=".3" strokeWidth=".55"/>)}
    {lakes.map((p,i) => <ellipse key={i} cx={p.x} cy={p.z} rx={p.rx} ry={p.rz}
      fill={blue} fillOpacity=".7" stroke={blue} strokeWidth=".75"/>)}
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={channel} stroke={blue} strokeWidth="6" opacity=".65"/>
      <g stroke={ink}>
        {paths.map((r,i) => <polyline key={i} points={r.line} strokeWidth={r.width+1.4}/>)}
      </g>
      <g opacity=".28" stroke={paper}>
        {paths.map((r,i) => <polyline key={i} points={r.line} strokeWidth={r.width}/>)}
      </g>
      {!mini && <g opacity=".45" stroke={paper} strokeWidth=".52" strokeDasharray="2.2 3">
        {paths.map((r,i) => <polyline key={i} points={r.line}/>)}
      </g>}
    </g>
  </>;
});

type Mark = Position & { point:Position; color:string; label:string; kind:'player'|'van'|'stop'|'extra'|'folk'|'water' };

// Keep touch targets separate, especially downtown. A leader preserves the
// real location whenever a badge must move to make space for another one.
function markers(props:Props,spacing:number) {
  const {mini,van,active,completed,visited,extras,folk,water} = props;
  const marks:Mark[]=[];
  function add(point:Position,kind:Mark['kind'],color:string,label='') {
    let {x,z}=point;
    if(!mini && kind==='player'){
      x=bound(x,HALF_W-spacing*.45);
      z=bound(z,HALF_H-spacing*.45);
    }else if(!mini){
      const limit=spacing*.55;
      search: for(let ring=0;ring<=8;ring++){
        for(let i=0;i<(ring===0?1:16);i++){
          const a=i*Math.PI/8;
          const px=point.x+ring*.4*spacing*Math.cos(a), pz=point.z+ring*.4*spacing*Math.sin(a);
          if(Math.abs(px)+limit>HALF_W || Math.abs(pz)+limit>HALF_H)continue;
          if(marks.some(m=>dist({x:px,z:pz},m)<spacing*(m.kind==='stop' && kind==='stop'?1:.8)))continue;
          x=px;z=pz;break search;
        }
      }
    }
    marks.push({x,z,point,kind,color,label});
  }
  add(props,'player',hot);
  if(dist(props,van)>(mini?10:2.5))add(van,'van',blue);
  extras?.forEach((p,i)=>add(p,'extra',hot,String.fromCharCode(65+i)));
  folk?.forEach(p=>add(p,'folk',hot,'!'));
  water?.forEach(p=>add(p,'water',hot));
  places.forEach((p,i)=>{
    const color=active===p.id?gold:completed.includes(p.id)?mint:visited.includes(p.id)?blue:paper;
    add(p,'stop',color,String(i+1));
  });
  return marks;
}

// Fill the available space with neighborhood labels first, then street
// names along sufficiently long straight runs. Sizes track the display.
function Labels({marks,px,path}:{marks:Mark[];px:number;path:Position[]}) {
  const boxes=marks.map(m=>({x:m.x,z:m.z,w:Math.max(9,px*14),h:Math.max(9,px*14)}));
  boxes.push({x:HALF_W*.94,z:-HALF_H*.86,w:px*14,h:px*19});
  boxes.push({x:-HALF_W+14*px+km/2,z:HALF_H-18*px,w:km/2+4*px,h:px*12});
  // Reserve a corridor around the route so a street name can't obscure a turn.
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],steps=Math.ceil(dist(a,b)/5);
    for(let n=1;n<=steps;n++)boxes.push({
      x:a.x+(b.x-a.x)*n/steps,z:a.z+(b.z-a.z)*n/steps,w:3,h:3
    });
  }
  const labels:React.ReactNode[]=[];
  function label(name:string,x:number,z:number,angle:number,size:number,area=false){
    const half=size*name.length*(area ? .38 : .305);
    const w=Math.abs(Math.cos(angle)*half)+size*.65;
    const h=Math.abs(Math.sin(angle)*half)+size*.79;
    if(Math.abs(x)+w>HALF_W-2||Math.abs(z)+h>HALF_H-2)return false;
    if(boxes.some(b=>Math.abs(x-b.x)<b.w+w && Math.abs(z-b.z)<b.h+h))return false;
    boxes.push({x,z,w:w+size*.4,h:h+size*.25});
    labels.push(<text key={name} transform={`translate(${x} ${z}) rotate(${angle*180/Math.PI})`}
      y={size*.34} fill={area?paper:'#d5dfef'} fontWeight={area?900:700} fontSize={size}
      letterSpacing={area?'.07em':undefined} strokeWidth={size*.34}>{name}</text>);
    return true;
  }
  const size=Math.max(7.3,px*10);
  for(const a of areas) {
    const placeLabel=(name:string)=>[0,-1,1,-2,2].some(shift=>label(name,a.x,a.z+shift*size,0,size,true));
    if(a.name==='DOWNTOWN'){
      if(px>1 || !placeLabel(a.name))placeLabel('DTLA');
    }else placeLabel(a.name);
  }
  const small=Math.max(5.4,px*9.5);
  for(const r of labelRuns){
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1], [xx,zz]=r.points[i];
      if(Math.hypot(xx-x,zz-z)<r.name.length*small*.53)continue;
      const angle=xx===x?-Math.PI/2:Math.atan((zz-z)/(xx-x));
      if([.5,.28,.72].some(t=>label(r.name,x+(xx-x)*t,z+(zz-z)*t,angle,small)))break;
    }
  }
  return <g stroke={ink} textAnchor="middle" style={{paintOrder:'stroke'}}>{labels}</g>;
}

function Atlas({props,marks,px}:{props:Props;marks:Mark[];px:number}) {
  const {x,z,angle,mini,active,extras,route}=props;
  const destination = extras?.length ? extras.reduce((a,b)=>dist(props,a)<dist(props,b)?a:b) : places.find(p=>p.id===active);
  const goal = route?.length ? route[route.length-1] : destination;
  const path = [props,...(route?.length ? route : goal?[goal]:[])];
  const line = path.map(p=>p.x+','+p.z).join(' ');
  const w=mini?108:width,h=mini?90:height;
  const cx=mini?bound(x,HALF_W-w/2+12):0;
  const cz=mini?bound(z,HALF_H-h/2+12):0;
  // Clip the target along the player's bearing, preserving its direction
  // when the destination is beyond the local map.
  const dx=goal?goal.x-x:0,dz=goal?goal.z-z:0;
  const t=Math.min(1,dx?(cx-x+Math.sign(dx)*(w/2-11))/dx:1,dz?(cz-z+Math.sign(dz)*(h/2-11))/dz:1);
  const scale=mini?1:Math.min(2.1,Math.max(1,px*1.5));
  const stroke=mini?2.8:Math.max(1.65,px*2.2);
  return (
    <svg className={s.drawing} viewBox={`${cx-w/2} ${cz-h/2} ${w} ${h}`} width="100%" height="100%" aria-hidden="true" focusable="false">
      <Streets mini={mini}/>
      {goal && <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={line} stroke={ink} strokeWidth={stroke*1.9}/>
        <polyline points={line} stroke={gold} strokeWidth={stroke} strokeDasharray={route?.length?undefined:`${stroke} ${stroke*2.6}`}/>
      </g>}
      {!mini && <Labels marks={marks} px={px} path={path}/>}
      {!mini && <g transform={`translate(${-HALF_W+14*px} ${HALF_H-13*px})`} fill={paper}>
        <path d={`M0 ${-4*px}V0h${km}v${-4*px}`} fill="none" stroke={paper} strokeWidth={1.6*px}/>
        <text x={km/2} y={-7*px} textAnchor="middle" fontSize={Math.max(px*9.5,5.4)}
          stroke={ink} strokeWidth={px*3} style={{paintOrder:'stroke'}}>1 km</text>
      </g>}
      {!mini && marks.map((m,i)=>dist(m,m.point)>1 && <g key={i} stroke={m.color} fill={m.color}>
        <line x1={m.point.x} y1={m.point.z} x2={m.x} y2={m.z} strokeWidth={scale}/>
        <circle cx={m.point.x} cy={m.point.z} r={scale*1.3}/>
      </g>)}
      {mini && goal && <circle cx={x+dx*t} cy={z+dz*t} r="6" fill="none" stroke={gold} strokeWidth="2"/>}
      {marks.slice().reverse().map(({x,z,kind,label,color},i)=>{
        if(mini && kind==='stop' && (color===gold || dist({x,z},props)<11 || (goal && dist({x,z},goal)<10)))return null;
        return <g key={i} transform={`translate(${x} ${z}) scale(${scale})`} stroke={ink} strokeWidth="1.1" fill={color}>
          {kind==='stop' && <>
            {color===gold && <circle fill="none" r="10" stroke={gold} strokeWidth="1"/>}
            <circle r={mini?3:8}/>
            {!mini && <text fill={ink} stroke="none" textAnchor="middle" y="2.75" fontSize="8.2" fontWeight="900">{label}</text>}
            {!mini && color===mint && <g transform="translate(5.5 -5.5)">
              <circle r="3.4" strokeWidth=".7"/>
              <path d="M-1.6 0l1.1 1.1L1.7-1.2" strokeWidth="1" strokeLinecap="round" fill="none"/>
            </g>}
          </>}
          {kind==='extra' && <>
            <path d="M0-7 7 0 0 7-7 0Z"/>
            {!mini && <text textAnchor="middle" y="2.1" fontSize="6" fontWeight="900" fill={ink} stroke="none">{label}</text>}
          </>}
          {kind==='folk' && <>
            <circle r={mini?5:7}/>
            <text textAnchor="middle" y={mini?3.1:4.2} fontSize={mini?8.6:12} fontWeight="900" fill={blue} stroke="none">!</text>
          </>}
          {kind==='water' && <>
            <circle r={mini?4.4:6.4}/>
            <path d={mini?'M-1.9 2.2v-2.4a1.9 1.9 0 0 1 3.8 0v2.4':'M-2.7 3.2v-3.4a2.7 2.7 0 0 1 5.4 0v3.4'} fill="none" stroke={blue} strokeWidth={mini?1.5:2.1}/>
          </>}
          {kind==='van' && <>
            <rect x="-7" y="-6" width="14" height="12" rx="3"/>
            <path d="M-5-3h6v5h-6ZM2-2H4L5 0v2H2Z" fill={ink} stroke="none"/>
            <g fill={ink}><circle cx="-3" cy="2.7" r="1"/><circle cx="3" cy="2.7" r="1"/></g>
          </>}
          {kind==='player' && <g transform={`rotate(${180-angle*180/Math.PI})`} strokeLinejoin="round">
            <path d="M0-8 5.8 5.6 0 3.3-5.8 5.6Z" strokeWidth="3.1"/>
            <path d="M0-8 5.8 5.6 0 3.3-5.8 5.6Z" stroke={paper}/>
          </g>}
        </g>;
      })}
    </svg>
  );
}

export default function MapBook(props: Props) {
  const { active, completed, visited, notes, extras, folk, water, mini, onExit, onSelect } = props;
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const heading = useId();
  useEffect(() => {
    if (mini) return;
    const before = document.activeElement;
    close.current?.focus({preventScroll:true});
    return () => { if (before instanceof HTMLElement && before.isConnected) before.focus({preventScroll:true}); };
  }, [mini]);
  const board = useRef<HTMLDivElement>(null);
  // World units per CSS pixel for the full map's hit targets and text.
  const [px,setPx] = useState(1);
  useLayoutEffect(()=>{
    const el=board.current;
    if(!el)return;
    const fit=()=>setPx(width/Math.max(1,el.clientWidth));
    fit();
    const observer=new ResizeObserver(fit);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[mini]);
  const spacing=Math.max(21,Math.min(45,px*32));
  const marks=markers(props,spacing);
  const atlas=<Atlas props={props} marks={marks} px={px}/>;
  if (mini) return atlas;
  const stops=marks.filter(m=>m.kind==='stop');
  const doneCount = places.filter(p=>completed.includes(p.id)).length;
  const target = places.find(p=>p.id===active);
  return (
    <div className={s.book} role="dialog" aria-modal="true" aria-labelledby={heading} ref={panel}
      onKeyDown={event=>{
        if(event.key !== 'Tab') return;
        const buttons = panel.current?.querySelectorAll<HTMLButtonElement>('button');
        if(!buttons?.length) return;
        const first=buttons[0], last=buttons[buttons.length-1];
        if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
        if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
      }}>
      <div className={s.bar}>
        <h2 id={heading}><MapPinned aria-hidden="true"/> LA dispatch</h2>
        <span>{doneCount} / {places.length} <span>done</span></span>
        <button className={s.close} ref={close} type="button" aria-label="Close map" onClick={onExit}><X aria-hidden="true"/></button>
      </div>
      <div className={s.body}>
        <div className={s.city}>
          <div className={s.map} ref={board}>
            {atlas}
            <div className={s.north}><ArrowUp size={15} aria-hidden="true"/>N</div>
            {places.map((p,i)=><button type="button" key={p.id} className={s.pin}
              style={{left:(stops[i].x/width+.5)*100+'%',top:(stops[i].z/height+.5)*100+'%',width:spacing/width*100+'%'}} onClick={()=>onSelect(p.id)}
              aria-label={`Track ${i+1}. ${p.name}, ${p.district}`} aria-pressed={active===p.id}
              data-name={p.name} data-edge={stops[i].x<0?'left':'right'} data-low={stops[i].z>0} />)}
          </div>
          <div className={s.key}>
            <span><ArrowUp size={16}/>You</span><span><Truck size={16}/>Van</span>
            <span><Crosshair size={16}/>Tracked</span><span><Check size={16}/>Done</span>
          </div>
        </div>
        <div className={s.list} role="region" aria-label="Destinations">
          <p className={s.target}><Crosshair size={18} aria-hidden="true"/>{target ? 'Tracking ' + target.name : 'Pick a stop to track'}</p>
          {extras?.map((stop,i)=><p key={i} className={s.extra}><b>{String.fromCharCode(65+i)}</b>{stop.name}</p>)}
          {folk?.map(p=><p key={p.name} className={s.extra}><b>!</b>{p.name} {p.wants??'needs a hand'}</p>)}
          {!!water?.length && <p className={s.extra}><b><Magnet size={15} strokeWidth={2.8} aria-hidden="true"/></b>Magnet fishing: {water.map(p=>p.short).join(', ')}</p>}
          {places.map((p,i)=>{
            const current=p.id===active, complete=completed.includes(p.id), seen=visited.includes(p.id);
            return <button key={p.id} type="button" onClick={()=>onSelect(p.id)} className={s.job}
              data-state={complete?'done':seen?'seen':'new'} aria-pressed={current}>
              <b>{i+1}</b>
              <span>
                <small>{p.district}{complete?' · Done':seen?' · Visited':''}</small>
                <strong>{p.name}</strong>
                {notes[p.id] && !complete && <span>{notes[p.id]}</span>}
              </span>
              {current?<Zap fill="currentColor" aria-label="Tracked"/>:complete?<Check aria-hidden="true"/>:<ChevronRight aria-hidden="true"/>}
            </button>;
          })}
        </div>
      </div>
    </div>
  );
}
