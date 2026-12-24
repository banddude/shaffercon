import type {ReactNode} from 'react';
/** Leaving the game is an ordinary page load. */
export default function Link({href,children,prefetch,...rest}:{href:string;children?:ReactNode;prefetch?:boolean;className?:string}){void prefetch;return <a href={href} {...rest}>{children}</a>;}
