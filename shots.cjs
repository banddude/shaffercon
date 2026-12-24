const pi=Math.PI,base={p:[13.2,-13.2],yaw:pi/2,van:[2.4,-4.0],vanYaw:pi/2-.25,fov:52,trick:0,air:.42,grab:2,lift:.35,hour:16.75,turn:-1.6,nod:.15};
module.exports=process.env.TALL?[
 {...base,n:'tall',cam:[-.9,.85,5.0],at:[-.5,.95,-5],fov:70,van:[1.3,-4.4],vanYaw:pi/2-.15},
 {...base,n:'tall2',cam:[-.9,.85,4.6],at:[-.2,1.25,-5],fov:72,van:[1.6,-4.2],vanYaw:pi/2-.2,dog:[-1.5,-1.2,.35,.8]},
]:[
 {...base,n:'wide',cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05},
 {...base,n:'wide2',cam:[-2.6,.85,3.9],at:[-2.9,2.05,0],roll:.045,dog:[-1.9,-1.6,.35,.8],hour:17.1},
];
