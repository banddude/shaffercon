import {frame,outline,type Part} from './brand';

/** The company logo as crisp outlines. `night` swaps the black parts for a dark background. */
export default function Logo({part='full',night=false,className}:{part?:Part;night?:boolean;className?:string}){
 const [x,y,w,h]=frame[part],dark=night?'var(--background)':'var(--text)';
 return <svg className={className} viewBox={[x,y,w,h].join(' ')} role="img" aria-label="Shaffer Construction" fillRule="evenodd">
  {part!=='word'&&<><path fill="var(--primary)" d={outline.mark.blue}/><path fill={dark} opacity={night?.72:1} d={outline.mark.dark}/></>}
  {part!=='mark'&&<><path fill="var(--primary)" d={outline.word.blue}/><path fill={dark} d={outline.word.dark}/></>}
 </svg>;
}
