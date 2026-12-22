const assert=require('node:assert/strict'),fs=require('fs');
const {Chess}=require(process.argv[2]||'chess.js');
const src=['core','engine','time','games','coach'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
eval(src+`
let x=523;function rng(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return x%n}
let steps=0;
for(let z=0;z<24;z++){
 let c=new Chess,p=position(),history=[],last;
 for(let i=0;i<100&&!c.isGameOver();i++){
  let ls=legal(p),truth=c.moves({verbose:true});
  assert.deepEqual(ls.map(uci).sort(),truth.map(it=>it.lan).sort());
  let m=ls[rng(ls.length)],s=san(p,m,ls);
  assert.equal(s,truth.find(it=>it.lan===uci(m)).san);
  assert.equal(m,parseMove(p,s,ls));
  if(i%6===0){
   let r=search(p,m,{limit:3000,maxDepth:6},history),a=coaching(p,m,r,last);
   for(let line of [r.actual.line,r.best.line])assert.equal(line.length,lineInfo(p,line).length);
   assert(r.best.v>=r.actual.v);
   assert(!JSON.stringify(a).includes('undefined'),JSON.stringify(a));
   assert(!JSON.stringify(a).includes('NaN'));
  }else snapshot(p,m,last);
  last=taken(p,m)?m:0;history.push(repKey(p));make(p,m);c.move(s);
  assert.equal(position(fen(p)).h,p.h);
  assert.equal(fen(p).split(' ').slice(0,3).join(' '),c.fen().split(' ').slice(0,3).join(' '));
  steps++
 }
}
console.log(steps+' positions checked against chess.js')
`)
