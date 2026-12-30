// npm run check        → bot thử mọi chặng của cả 5 màn
// npm run check -- 4   → chỉ thử màn 4
const M=require('./sim.js');
require('./levels.js').forEach((d,li)=>{if(process.argv[2]&&process.argv[2]!=li+1)return;const L=M.buildLevel(d);
 L.flags.forEach((f,i)=>{const nx=L.flags[i+1];const goal=s=>nx?Math.abs(s.x-nx.x)<14&&s.y<nx.y&&s.y>nx.y-40:s.win;
 const res=[0].map(t0=>{let Q=[{...M.newState(L),x:f.x+3,y:f.y-M.PH,dir:f.dir,t:t0}],seen=new Set(),n=0,win=0,dep=0;
  while(Q.length&&!win&&n<3e6){dep++;const nq=[];for(const s0 of Q){for(const x of[-1,1,0])for(const jump of[false,true]){const s={...s0};for(let k=0;k<6&&!s.dead&&!win;k++){M.step(L,s,{x,jump});if(!s.dead&&goal(s))win=1}if(win)break;if(s.dead||s.win)continue;
  const key=[s.x/6|0,s.y/6|0,Math.round(s.vy/1.2),s.dir,Math.round(s.vx),s.lock?1:0,s.ground?1:0,s.held?1:0,s.cut?1:0,s.wco?1:0,s.killed,((s.t/25)|0)%8].join();if(seen.has(key))continue;seen.add(key);n++;nq.push(s)}if(win)break}Q=nq}
  return win?(dep*.1).toFixed(1)+'s':'KẸT('+n+')'});
 console.log('màn',li+1,'cờ',i+1,'→',nx?'cờ '+(i+2):'cửa',res.join(' '))})})
