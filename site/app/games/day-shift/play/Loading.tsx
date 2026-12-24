import Logo from '../Logo';
import s from '../city.module.css';
/** The same screen before and after the game takes over, so nothing flashes. */
export function Loading({share}:{share?:number}){
 return <div role="status" className={s.loading}><Logo part="mark" night/><span data-say="">Opening Los Angeles</span><i className={s.bar}><b data-bar="" style={{transform:'scaleX('+(share??.04)+')'}}/></i></div>;
}
