const fs=require('node:fs'),assert=require('node:assert/strict');
eval(['core','engine','time','games','coach','worker'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').replace('onmessage=e=>','let onmessage=e=>')+`
let records=[],seen=new Set(),randState=8;
for(let i=0;i<1000;i++){
 let p=position(),s='',len=8;
 do{
 p=position();s='';
 for(let j=0;j<len;j++){
  let ls=legal(p);if(!ls.length)break;
  randState=(Math.imul(randState,1664525)+1013904223)>>>0;
  let m=ls[randState%ls.length];
  s+=(p.c===1?label(p):'')+san(p,m,ls)+' ';make(p,m)
 }
 }while(seen.has(s));
 seen.add(s);
 records.push('[Event "Regression '+i+'"]\\n[White "'+(i%2?'Jordan':'Rival '+i)+'"]\\n[Black "'+(i%2?'Rival '+i:'Jordan')+'"]\\n\\n'+s+'*')
}
let games,g,count=0;
function postMessage(r){if(r.type==='error')throw Error(r.error);if(r.type==='loaded'){assert.deepEqual(r.errors,[]);games=r.games}
 if(r.type==='grade'){count++;g.r[r.i]=r.r}}
console.time('review');
onmessage({data:{cmd:'load',raw:records.join('\\n\\n')}});assert.equal(games.length,1000);
for(g of games){
 g.r=[];onmessage({data:{cmd:'search',game:g,seq:g.moves.map((m,i)=>i),opt:{limit:3000,maxDepth:5,level:0}}});
 assert.equal(g.r.length,g.moves.length);
 let p=position();for(let i=0;i<g.moves.length;i++){
  let r=g.r[i],note=coaching(p,g.moves[i],r,g.sans[i-1]?.includes('x')?g.moves[i-1]:0);
  assert(!coachingPoint(p,g.moves[i],r).includes('undefined'));
  assert(note.body&&note.why&&!JSON.stringify(note).includes('undefined'));
  assert.equal(lineInfo(p,r.best.line).length,r.best.line.length);
  make(p,g.moves[i])
 }
}
let a=profile(games,'jordan');assert.equal(a.n,1000);assert.equal(a.t.n,a.graded);assert.equal(a.reviewed,1000);assert.equal(a.white,500);
console.log(count+' graded moves, '+a.graded+' player moves, '+seen.size+' distinct games, '+a.reviewed+' profiled.');console.timeEnd('review')
`)
