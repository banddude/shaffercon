const pi=Math.PI;
module.exports=[
 // in front of the shop, sun on the camera side
 {n:'t0',p:[20,-13],yaw:pi/2,van:[0,-1.2],vanYaw:pi/2,cam:[-2.5,1.05,8.2],at:[-1.2,2.25,-1],fov:46,trick:0,air:.5,grab:1,lift:1.35,roll:.03},
 {n:'t1',p:[20,-13],yaw:-pi/2,van:[0,-1.2],vanYaw:-pi/2,cam:[-4.5,.9,7.2],at:[-1.2,2.3,-1],fov:48,trick:0,air:.5,grab:1,lift:1.35,roll:-.03},
 // Echo Park, downtown behind
 {n:'t2',p:[49,56],yaw:pi*.85,van:[0,0],vanYaw:pi*.35,cam:[-6,1.05,-5.5],at:[0,2.3,0],fov:46,trick:0,air:.5,grab:1,lift:1.35},
 // Sunset, looking down the street
 {n:'t3',p:[-50,-47],yaw:pi/2,van:[0,-1.5],vanYaw:pi/2+.3,cam:[-6.5,1.0,5],at:[0,2.3,0],fov:48,trick:0,air:.5,grab:1,lift:1.35},
 {n:'t4',p:[97,60.5],yaw:pi*.7,van:[0,0],vanYaw:pi*.7,cam:[-6,1.0,-5],at:[0,2.3,0],fov:48,trick:0,air:.5,grab:1,lift:1.35},
 {n:'t5',p:[-60,-92.5],yaw:pi/2,van:[0,0],vanYaw:pi/2,cam:[-1.5,1.0,8],at:[0,2.5,0],fov:48,trick:0,air:.5,grab:1,lift:1.35},
];
