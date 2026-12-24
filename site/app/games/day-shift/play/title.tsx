// Rendered once at build time: the title screen and the loading screen as plain HTML.
import {renderToStaticMarkup} from 'preact-render-to-string';
import DayShift from '../DayShift';
import {Loading} from './Loading';
export const title=()=>renderToStaticMarkup(<DayShift/> as never);
export const loading=()=>renderToStaticMarkup(<Loading/> as never);
