const pi=Math.PI,base={yaw:pi/2,vanYaw:pi/2-.25,fov:52,trick:0,air:.46,grab:3,more:.92,lift:.80,hour:16.75,turn:-1.05,nod:.04,arm:[.20,1.20,.66,1,.3]};
module.exports=process.env.TALL?[
 {...base,n:'tall',empty:1,p:[13.08,-12.4],cam:[-.63,.85,4.1],at:[.17,1.2,-5.8],fov:73,van:[1.47,-5.4],vanYaw:pi/2-.2,dog:[-1.58,-2.1,.35,.8]},
]:[
 {...base,n:'card',p:[12.8,-12.5],cam:[-2.0,.85,3.2],at:[-.95,2.1,-.7],van:[2.8,-4.7],roll:.05,dog:[-1.6,-2.4,.35,.8]},
 {...base,n:'wide',p:[12.73,-12.44],cam:[-2.13,.85,3.44],at:[-1.68,2.1,-.76],van:[2.87,-4.76],fov:54,roll:.045,dog:[-1.43,-2.36,.35,.8]},
];
