import * as T from 'three';
import {Person,type Act,type Look,type Mood} from './body';
import {has} from './kit';

let built=0;
/** Somebody in the city. They are put together the first time they could be seen, one per
 *  moment, and only once their clothes have finished downloading. */
export class Extra{
 readonly root=new T.Group();gaze:T.Vector3|null=null;
 private who:Person|null=null;private act:Act='none';private mood:Mood='calm';
 constructor(readonly style:Look){}
 play(act:Act,mood?:Mood){this.act=act;if(mood)this.mood=mood;this.who?.play(act,mood);}
 update(t:number,dt:number,speed:number){
  if(!this.who){
   const now=performance.now();if(now-built<30||!has(this.style.parts))return;built=now;
   this.who=new Person(this.style);this.who.play(this.act,this.mood);this.root.add(this.who.root);
  }
  this.who.gaze=this.gaze;this.who.update(t,dt,speed);
 }
 dispose(){this.who?.dispose();}
}
