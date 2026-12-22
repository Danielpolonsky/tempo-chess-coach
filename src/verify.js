const kpkBytes=atob('KPK_BITS');
function pawnWin(p){
 const z=all.find(i=>abs(p.b[i])===1);
 if(z==null)return false;
 const color=p.b[z],mask=(color<0?56:0)^((z&7)>3?7:0);
 const flat=i=>(((i>>4)*8)+(i&7))^mask;
 let s=flat(z),w=flat(p.k[1+color]),b=flat(p.k[1-color]);
 let i=(((s>>3)-1)*4+(s&7))*8192+w*128+b*2+Number(p.t!==color);
 return !!(kpkBytes.charCodeAt(i>>3)&(1<<(i&7)))
}
function pawnResult(p,m){
 let q=apply(p,m);
 if(!m.u)return pawnWin(q);
 if(m.u<4)return false;
 let replies=moves(q);
 return replies.length?!replies.some(x=>x.z===m.z):check(q)
}
function pawnChoices(p){
 const attack=all.some(j=>p.b[j]===p.t);
 return moves(p).filter(m=>pawnResult(p,m)===attack)
}
function checkMateAfter(p,m){let q=apply(p,m);return check(q)&&!moves(q,true).length}
function forceTree(p,m,turns){
 const q=apply(p,m),def=moves(q);
 if(!def.length)return check(q)?[[coord(m)]]:null;
 if(turns<2||dead(q))return null;
 let allLines=[];
 for(let x of def){
  const r=apply(q,x);let cont=null;
  for(const y of moves(r)){
   if(turns===2&&!checkMateAfter(r,y))continue;
   cont=forceTree(r,y,turns-1);if(cont)break
  }
  if(!cont)return null;
  for(let c of cont)allLines.push([coord(m),coord(x),...c])
 }
 return allLines.sort((a,b)=>b.length-a.length)
}
function safePayoff(p,q){
 const score=r=>all.reduce((s,z)=>s+Math.sign(r.b[z])*[0,1,3,3,5,9,0][abs(r.b[z])],0)*p.t;
 const initial=score(p);if(score(q)<=initial)return false;
 return !moves(q).some(x=>{
  if(checkMateAfter(q,x))return true;
  if(!q.b[x.z]&&!x.u)return false;
  let r=apply(q,x);return score(r)<=initial&&!moves(r).some(y=>score(apply(r,y))>initial)
 })
}
function collectionTree(p,m,dest){
 const q=apply(p,m),def=moves(q);
 if(!check(q)||!def.length||q.b[dest]*p.t>=0||!p.b[dest])return null;
 const paths=[];
 for(let reply of def){
  const r=apply(q,reply);
  if(reply.a===dest)return null;
  let grab=moves(r).find(y=>y.z===dest&&!canTakeBack(r,y)&&safePayoff(p,apply(r,y)));
  if(!grab)return null;
  paths.push([coord(m),coord(reply),coord(grab)])
 }
 return paths
}
function canTakeBack(p,m){
 const q=apply(p,m);return moves(q).some(x=>x.z===m.z)
}
function forcingAlternatives(p,t,m,n){
 if(t.mateIn)return forceTree(p,m,t.mateIn-n/2);
 if(t.collect&&n===0)return collectionTree(p,m,num(t.collect));
 if(t.collect&&n===2&&sq(m.z)===t.collect&&!canTakeBack(p,m)&&safePayoff(root,apply(p,m)))return [[coord(m)]];
 return null
}
