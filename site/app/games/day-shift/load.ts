import type {Pack} from './play/files';
/** Load one more piece of the game. The starter that travels inside the page knows what to do when a file is gone. */
export function piece<T>(load:()=>Promise<T>,patient=false):Promise<T>{
 const k=typeof window==='undefined'?undefined:(window as Window&{__dayShift?:Pack}).__dayShift;return k?.piece?k.piece(load,patient):load();
}
