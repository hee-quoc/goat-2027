// npm run check        -> a bot plays every leg and fetches every key in all levels (several minutes)
// npm run check -- 4   -> only the 4th month
const M = require('./sim.js'), LV = require('./levels.js');
const only = +process.argv[2];
LV.forEach((D, li) => { if (only && D.month !== only) return; const L = M.buildLevel(D);
function go(S0,goal,cap=2.2e6){let Q=[S0],seen=new Set(),n=0,dep=0;while(Q.length&&n<cap){dep++;const nq=[];for(const s0 of Q)for(const x of[1,-1,0])for(const jump of[false,true]){const s={...s0};let hit=0;for(let k=0;k<6&&!s.dead&&!hit;k++){M.step(L,s,{x,jump,down:false});if(!s.dead&&goal(s))hit=1}if(hit)return{s,t:(dep*.1).toFixed(1)+'s'};if(s.dead||s.win)continue;
const key=[s.x/7|0,s.y/7|0,Math.round(s.vy/1.5),s.dir,Math.round(s.vx),s.ground?1:0,s.held?1:0,s.cut?1:0,s.wco?1:0,s.killed,((s.t/25)|0)%8].join();if(seen.has(key))continue;seen.add(key);n++;nq.push(s)}Q=nq}return null}
const at=(p,t=0)=>({...M.newState(L),x:p.x+3,y:p.y-M.PH,dir:p.dir,t});
const P=[{x:L.start.x-3,y:L.start.y+M.PH,dir:1,n:'start'},...L.flags.map((f,i)=>({...f,n:'flag'+(i+1)}))];
const near=(s,f)=>Math.abs(s.x-f.x)<14&&s.y<f.y&&s.y>f.y-40;const out=[];
P.forEach((p,i)=>{const q=P[i+1],r=go(at(p,37),q?s=>near(s,q):s=>s.win);out.push(p.n+'→'+(q?q.n:'door')+' '+(r?r.t:'STUCK'))});
L.items.filter(i=>i.k==='key').forEach((k,n)=>{const c=P.map((p,i)=>({p,i,d:Math.hypot(p.x-k.x,p.y-k.y)})).sort((a,b)=>a.d-b.d);for(const {p,i} of c){const r=go(at(p),s=>M.touches(s,k,7),1.2e6);if(r){const nx=P.filter((_,j)=>j>=i),e=go(r.s,s=>s.win||nx.some(f=>near(s,f)&&s.ground),1.2e6);out.push('key'+(n+1)+' from '+p.n+' '+r.t+(e?' ok':' DEAD END'));return}}out.push('key'+(n+1)+' UNREACHABLE')});
console.log(LV[li].month,LV[li].name,'|',out.join(' | '));
});
