const pi=Math.PI,base={p:[13.2,-13.2],yaw:pi/2,van:[2.4,-4.0],vanYaw:pi/2-.25,fov:52,trick:0,air:.46,grab:2,more:.25,lift:1.15,hour:16.75,turn:-.95,nod:.05};
module.exports=process.env.TALL?[
 {...base,n:'tall',cam:[-.75,.85,4.9],at:[.05,1.2,-5],fov:73,van:[1.35,-4.6],vanYaw:pi/2-.2,dog:[-1.7,-1.3,.35,.8]},
]:[2,3,4,5,6,8].map((grab,i)=>({...base,grab,more:[.25,.9,.2,.6,.6,.1][i],n:'c'+i,cam:[-2.4,.85,3.9],at:[-1.35,2.1,0],roll:.05,dog:[-2.0,-1.7,.35,.8]}));
