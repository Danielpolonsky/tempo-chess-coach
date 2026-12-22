// Stockfish.js runs in its own single-threaded Worker. Keep the full game history for repetitions.
const fishName='Stockfish 19 Lite';
let sfBlobs,fishUnavailable=false;
function spawnFish(){
 if(!sfBlobs){
  let url=(s,type)=>URL.createObjectURL(new Blob([s],{type}));
  const bin=Uint8Array.from(atob(SF_WASM),c=>c.charCodeAt(0));
  sfBlobs=url(SF_JS,'text/javascript')+'#'+encodeURIComponent(url(bin,'application/wasm'));
 }
 return new Worker(sfBlobs)
}
function fishLine(p,info){
 const parts=info.match(/\bscore (cp|mate) (-?\d+).*?\bpv (.+)/);
 if(!parts)return;
 let v=+parts[2];
 if(parts[1]==='mate')v=v>0?MATE-(2*v-1):-MATE+2*Math.abs(v);
 const line=[];
 for(let token of parts[3].trim().split(/\s+/).slice(0,28)){
  const m=legal(p).find(n=>uci(n)===token);if(!m)break;
  line.push(m);p=after(p,m)
 }
 if(line.length)return {v,line,depth:+info.match(/\bdepth (\d+)/)?.[1]||0,nodes:+info.match(/\bnodes (\d+)/)?.[1]||0}
}
function fishSession(create=spawnFish){
 const w=create();let active,done=false;
 function waitFor(terminal,cmd){
  return new Promise((resolve,reject)=>{
   if(done)return reject(Error('Session closed'));
   const timer=setTimeout(()=>fail(Error('Stockfish timed out')),30000);
   active={terminal,finish:v=>{clearTimeout(timer);active=null;resolve(v)},reject:e=>{clearTimeout(timer);active=null;reject(e)}};
   w.postMessage(cmd)
  })
 }
 function fail(e){active?.reject(e);done=true;w.terminate()}
 w.onerror=()=>fail(Error('Engine worker unavailable'));
 w.onmessage=({data})=>{
  if(!active||typeof data!=='string')return;
  for(const s of data.split('\n')){
   if(!active)break;
   if(/^info depth /.test(s)&&s.includes(' pv ')&&!/upperbound|lowerbound/.test(s))active.info=s;
   if(s.startsWith(active.terminal))active.finish(active.info)
  }
 };
 const ready=waitFor('uciok','uci').then(()=>{w.postMessage('setoption name Hash value 16');return waitFor('readyok','isready')});
 async function analyze(z,i,m,level){
  await ready;
  let p=position(z.start),history=z.moves.slice(0,i);
  for(let n of history)make(p,n);
  let pos='position fen '+fen(position(z.start))+(history.length?' moves '+history.map(uci).join(' '):'');
  const run=async forced=>{
   w.postMessage(pos);
   const line=await waitFor('bestmove','go depth '+[9,14,20][level]+' nodes '+[2000,20000,200000][level]+(forced?' searchmoves '+uci(forced):''));
   const pv=fishLine(p,line||'');
   if(!pv||forced&&pv.line[0]!==forced)throw Error('No legal engine line returned');
   return pv
  };
  let best=await run(),actual=best.line[0]===m?best:await run(m);
  if(actual.v>best.v)best=actual;
  return {engine:fishName,best,actual,choices:legal(p).length,depth:Math.min(best.depth,actual.depth),level,nodes:best.nodes+(actual===best?0:actual.nodes)}
 }
 return {analyze,terminate:()=>fail(Error('Stopped'))}
}
function grader(){
 if(fishUnavailable||typeof WebAssembly==='undefined'||typeof window==='undefined'||!window.Worker)return analysisWorker();
 let session,backup,dead=false;
 const worker={terminate(){dead=true;session?.terminate();backup?.terminate()},async postMessage(task){
  let next=0;
  try{
   session??=fishSession();
   for(;next<task.seq.length&&!dead;next++){
    const i=task.seq[next],r=await session.analyze(task.game,i,task.game.moves[i],task.opt.level);
    if(!dead)worker.onmessage({data:{type:'grade',i,r}})
   }
   if(!dead)worker.onmessage({data:{type:'done'}})
  }catch(e){
   if(dead)return;
   fishUnavailable=true;session?.terminate();toast('Stockfish unavailable. Continuing with Tempo search.');
   backup=analysisWorker();backup.onmessage=e=>worker.onmessage(e);backup.onerror=e=>worker.onerror(e);
   backup.postMessage({...task,seq:task.seq.slice(next)})
  }
 }};
 return worker
}
