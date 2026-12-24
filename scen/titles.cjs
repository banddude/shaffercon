// the title of the shipped page at several sizes, right away and after the styles of the site arrive
module.exports=async({p,shot,wait})=>{
 let i=0;for(const [w,h] of [[320,568],[390,760],[430,850],[844,390],[1280,720]]){await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:8330/games/day-shift/?q='+i);await wait(700);
  console.log(w,h,await p.evaluate(()=>{const e=document.querySelector('h1'),r=e.getBoundingClientRect(),c=getComputedStyle(e);return JSON.stringify([Math.round(r.left),Math.round(r.width),e.scrollWidth,innerWidth,c.textTransform,c.fontFamily.slice(0,40),c.fontSize]);}));await shot('ti'+i++);}
};
