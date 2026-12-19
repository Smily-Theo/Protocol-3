const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { nodes, edges } = require('./graph');
const app = express(); app.use(cors()); app.use(express.json());
const nodeById = id => nodes.find(n => n.id === id);
const clamp = n => Math.max(0, Math.min(10, Number(n) || 0));

// Distance-only cost model used to find the true fastest route (ignores comfort preferences).
const FASTEST = { crowd:0, noise:0, shade:0, heat:0, stepFree:false, timeOnly:true };

// Dijkstra on a preference-weighted graph. Each edge cost is non-negative.
function edgeCost(e, p) {
  if (e.blocked || (p.stepFree && e.stairs > 0)) return Infinity;
  if (p.timeOnly) return e.distance;
  const comfort = (clamp(e.crowd)*p.crowd + clamp(e.noise)*p.noise + (10-clamp(e.shade))*p.shade + clamp(e.heat)*p.heat) / 10;
  return e.distance * (1 + comfort * 0.105 + e.stairs * (p.stepFree ? 100 : 0.16));
}
function dijkstra(start, end, p, excluded = new Set()) {
  const dist = Object.fromEntries(nodes.map(n => [n.id, Infinity]));
  const prev = {}; const used = new Set(); dist[start] = 0;
  while (used.size < nodes.length) {
    let u = null; for (const n of nodes) if (!used.has(n.id) && (u === null || dist[n.id] < dist[u])) u = n.id;
    if (u === null || dist[u] === Infinity || u === end) break;
    used.add(u);
    for (const e of edges) {
      if (excluded.has(e.id) || e.blocked) continue;
      let v = e.from === u ? e.to : e.to === u ? e.from : null; if (!v) continue;
      const c = edgeCost(e,p); if (dist[u] + c < dist[v]) { dist[v] = dist[u] + c; prev[v] = { node:u, edge:e.id }; }
    }
  }
  if (dist[end] === Infinity) return null;
  const path=[]; let cur=end; while(cur !== start) { const step=prev[cur]; if(!step) return null; path.unshift(step.edge); cur=step.node; }
  return path;
}
function routeFrom(edgeIds, p) {
  const routeEdges=edgeIds.map(id=>edges.find(e=>e.id===id));
  const distance=routeEdges.reduce((s,e)=>s+e.distance,0);
  const stairs=routeEdges.reduce((s,e)=>s+e.stairs,0);
  const avg=k=>routeEdges.reduce((s,e)=>s+e[k],0)/routeEdges.length;
  const crowd=avg('crowd'), noise=avg('noise'), shade=avg('shade'), heat=avg('heat');
  const minutes=Math.max(1,Math.round(distance/78));
  const comfortScore=Math.round(100-(crowd*2.3+noise*1.8+(10-shade)*2.2+heat*1.8+stairs*5));
  return { id:edgeIds.join('-'), edgeIds, distance, minutes, stairs, crowd:Math.round(crowd*10)/10, noise:Math.round(noise*10)/10, shade:Math.round(shade*10)/10, heat:Math.round(heat*10)/10, comfortScore:Math.max(0,Math.min(100,comfortScore)), cost:routeEdges.reduce((s,e)=>s+edgeCost(e,p),0), blocked:routeEdges.some(e=>e.blocked) };
}
function getRoutes(start,end,p) {
  const paths=[]; const first=dijkstra(start,end,p); if(first) paths.push(first);
  // Generate alternatives by temporarily excluding each edge in the best path.
  for(const edgeId of (first||[])) { const candidate=dijkstra(start,end,p,new Set([edgeId])); if(candidate && !paths.some(x=>x.join(',')===candidate.join(','))) paths.push(candidate); }
  const unique=[...new Map(paths.map(x=>[x.join(','),x])).values()];
  return unique.map(x=>routeFrom(x,p)).sort((a,b)=>a.cost-b.cost).slice(0,4);
}
app.get('/api/locations',(req,res)=>res.json(nodes.map(({id,name})=>({id,name}))));
app.get('/api/graph',(req,res)=>res.json({nodes,edges}));
app.post('/api/routes',(req,res)=>{
  const {start='library',end='blockc',preferences={}}=req.body||{};
  if(!nodeById(start)||!nodeById(end)||start===end) return res.status(400).json({error:'Choose two different valid locations.'});
  const p={crowd:clamp(preferences.crowd??7)/10,noise:clamp(preferences.noise??7)/10,shade:clamp(preferences.shade??6)/10,heat:clamp(preferences.heat??6)/10,stepFree:!!preferences.stepFree};
  const routes=getRoutes(start,end,p).map((r,i)=>({...r,label:i===0?'Best match':`Alternative ${i}`,from:nodeById(start).name,to:nodeById(end).name}));
  const fastestPath=dijkstra(start,end,FASTEST);
  const fastest=fastestPath?{...routeFrom(fastestPath,FASTEST),label:'Fastest',from:nodeById(start).name,to:nodeById(end).name}:null;
  const recommended=routes[0]||null;
  res.json({routes,fastest,recommended,preferences:p});
});
app.post('/api/report',(req,res)=>{
  const {edgeId,type}=req.body||{}; const edge=edges.find(e=>e.id===edgeId);
  if(!edge) return res.status(404).json({error:'Path segment not found.'});
  if(type==='crowded') edge.crowd=Math.min(10,edge.crowd+3);
  else if(type==='noisy') edge.noise=Math.min(10,edge.noise+3);
  else if(type==='blocked') edge.blocked=true;
  else if(type==='clear') { edge.blocked=false; edge.crowd=Math.max(1,edge.crowd-2); edge.noise=Math.max(1,edge.noise-2); }
  else return res.status(400).json({error:'Unknown report type.'});
  res.json({message:'Community report applied to the demo graph.',edge});
});
// Production: serve the built frontend (npm run build) from the same origin as the API.
const distDir=path.join(__dirname,'..','dist');
if(fs.existsSync(distDir)){
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/,(req,res)=>res.sendFile(path.join(distDir,'index.html')));
}
const PORT=process.env.PORT||4000; app.listen(PORT,()=>console.log(`PATHWISE running on http://localhost:${PORT}`));
