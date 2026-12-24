const pi=Math.PI,base={p:[13.5,-14.2],yaw:pi/2,van:[1.6,-2.9],vanYaw:pi/2,fov:50,trick:0,air:.5,grab:1,lift:.55,hour:15.5};
module.exports=[
 {...base,n:'t0',cam:[-2.6,.95,5.6],at:[-1.3,2.35,0],turn:.5},
 {...base,n:'t1',cam:[-2.6,.95,5.6],at:[-1.3,2.35,0],turn:-.6,grab:2},
 {...base,n:'t2',cam:[-3.6,.8,5.0],at:[-1.6,2.3,0],turn:0,vanYaw:pi/2-.25,van:[2.2,-3.2],roll:.05,air:.42},
 {...base,n:'t3',p:[92,64],cam:[-4.2,.8,4.2],at:[-1.3,2.3,-1.2],yaw:pi*.72,vanYaw:pi*.72,van:[2.4,2.2],turn:.4},
 {...base,n:'t4',p:[-60,-91],cam:[-2.6,.9,5.8],at:[-1.3,2.5,0],van:[1.6,-2.9],turn:.4,hour:16.9},
 {...base,n:'t5',cam:[-2.6,.95,5.6],at:[-1.3,2.35,0],turn:.2,hour:17.6,dog:[-2.2,.6,.3]},
];
