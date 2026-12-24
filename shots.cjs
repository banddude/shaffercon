const pi=Math.PI,base={p:[13.2,-13.2],yaw:pi/2,van:[2.4,-4.0],vanYaw:pi/2-.25,fov:52,trick:0,air:.46,grab:2,more:1,lift:1.15,hour:16.75,turn:-.75,nod:.1};
module.exports=process.env.TALL?[
 {...base,n:'tall',cam:[-.75,.85,4.9],at:[.05,1.2,-5],fov:73,van:[1.35,-4.6],vanYaw:pi/2-.2,dog:[-1.7,-1.3,.35,.8]},
]:[
 {...base,n:'card',cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]},
 {...base,n:'c2',grab:7,more:.4,yaw:-pi/2,turn:.3,cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]},
 {...base,n:'c3',grab:1,more:1,cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]},
 {...base,n:'c4',grab:8,more:0,cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]},
];
