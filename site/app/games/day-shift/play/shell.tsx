import {render} from 'preact';
import DayShift from '../DayShift';

/** Take over the title screen that is already on the page. `behind` leaves the loading screen up in front. */
export function mount(home:HTMLElement,picked:string,behind=false){
 const root=document.createElement('div');render(<DayShift auto={picked||undefined}/> as never,root);
 // The styles that came with the page stay. Only the plain copy of the screen goes.
 if(!behind)home.querySelectorAll(':scope>div').forEach(d=>d.remove());home.append(root);
 (window as Window&{__dayShiftStop?:()=>void}).__dayShiftStop=()=>{render(null,root);root.remove();};
}
