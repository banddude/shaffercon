// A game controller, if somebody brought one. The left stick walks, the right one looks and
// the buttons press the same keys a keyboard would, so every screen already knows them.
const keys:Record<number,string>={0:'Space',1:'Escape',2:'KeyE',3:'KeyV',4:'KeyF',5:'KeyB',6:'KeyH',7:'ShiftLeft',8:'KeyM',9:'KeyP',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
/** On the board: X pushes, the triggers grab and the left stick clicks to turn around. The rest stays put. */
const board:Record<number,string>={2:'KeyY',6:'KeyG',7:'KeyG',10:'KeyC'};
const soft=(v:number)=>{const a=Math.abs(v);return a<.16?0:Math.sign(v)*(a-.16)/.84;};
export class Pad{
 x=0;z=0;rx=0;ry=0;private held=new Map<number,string>();
 /** Call once a frame. `menu` is true while a panel is up, `van` while driving. */
 read(root:HTMLElement|null,menu:boolean,van:boolean,skate=false){
  this.x=this.z=this.rx=this.ry=0;let pad:Gamepad|null=null;
  try{for(const p of navigator.getGamepads?.()??[])if(p?.connected&&p.mapping==='standard'){pad=p;break;}}catch{return;}
  if(!pad){this.drop();return;}
  const [x=0,z=0,rx=0,ry=0]=pad.axes;if(!menu){this.x=soft(x);this.z=soft(z);this.rx=soft(rx);this.ry=soft(ry);}
  pad.buttons.forEach((b,i)=>{
   const down=b.pressed||b.value>.4,was=this.held.has(i);if(down===was)return;
   if(!down){const k=this.held.get(i)!;this.held.delete(i);if(k)this.send('keyup',k);return;}
   if(menu&&root){this.held.set(i,'');this.press(i,root);return;}
   const k=i===7&&van?'Space':i===0&&van?'':skate&&board[i]||(keys[i]??'');this.held.set(i,k);if(k)this.send('keydown',k);
  });
 }
 private send(type:'keydown'|'keyup',code:string){window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));}
 private drop(){for(const k of this.held.values())if(k)this.send('keyup',k);this.held.clear();}
 /** Menus: the pad moves the focus ring and A presses whatever has it. */
 private press(i:number,root:HTMLElement){
  const box=[...root.querySelectorAll<HTMLElement>('[role=dialog],section')].pop()??root,list=[...box.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input')].filter(e=>e.offsetParent!==null);
  const at=list.indexOf(document.activeElement as HTMLElement);
  if(i===0){const e=at>=0?list[at]:list.find(b=>/primary/.test(b.className))??list[0];e?.click();}
  else if(i===1||i===9)this.send('keydown','Escape');
  else if(i===8)this.send('keydown','KeyM');
  else if(i>=12&&i<=15&&list.length){const e=list[(Math.max(at,i===12||i===14?0:-1)+(i===12||i===14?-1:1)+list.length)%list.length];e.focus({preventScroll:true});e.scrollIntoView({block:'nearest'});}
 }
}
