const pi=Math.PI,base={p:[13.2,-13.2],yaw:pi/2,van:[2.4,-4.0],vanYaw:pi/2-.25,fov:50,trick:0,air:.5,grab:2,lift:.35,hour:15.5};
module.exports=[
 {...base,n:'t0',cam:[-2.4,.85,3.9],at:[-1.35,2.25,0],turn:-1.1,roll:.05},
 {...base,n:'t1',cam:[-2.4,.85,3.9],at:[-1.35,2.25,0],turn:-1.6,nod:.15,roll:.05,air:.42,hour:16.9},
 {...base,n:'t2',cam:[-1.6,.75,4.2],at:[-1.35,2.2,0],turn:-1.3,nod:.1,roll:.04,van:[1.8,-4.2]},
 {...base,n:'t3',cam:[-2.8,.7,3.6],at:[-1.4,2.15,0],turn:-1.3,mood:'wow',roll:.06,trick:3,air:.55,grab:0},
];
