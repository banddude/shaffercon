const pi=Math.PI,base={p:[13.2,-13.2],yaw:pi/2,van:[2.4,-4.0],vanYaw:pi/2-.25,fov:52,trick:0,air:.42,grab:2,lift:.35,hour:16.75,turn:-1.6,nod:.15};
module.exports=process.env.TALL?[
 {...base,n:'tall',cam:[-.75,.85,4.9],at:[.05,1.2,-5],fov:73,van:[1.35,-4.6],vanYaw:pi/2-.2,dog:[-1.7,-1.3,.35,.8]},
]:[
 {...base,n:'card',cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]},
 {...base,n:'wide',cam:[-2.6,.85,4.2],at:[-2.15,2.1,0],fov:54,roll:.045,dog:[-1.9,-1.6,.35,.8]},
];
