const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(n){return fs.readFileSync('src/'+n+'.js','utf8')}
const src=['core','engine','time','games','sample'].map(load).join('\n');
eval(src+`
let samples=splitGames(SAMPLE).map(parseGame);
console.log(samples.map(g=>[g.opening,g.styles,g.moves.length]));
assert.equal(samples.length,4);
function perft(p,d){if(!d)return 1;let n=0;for(let m of legal(p)){let u=make(p,m);n+=perft(p,d-1);unmake(p,m,u)}return n}
for(let [f,d,n] of [[START,4,197281],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3,97862],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',4,43238]]){
 let p=position(f),z=perft(p,d);assert.equal(z,n);console.log('perft',d,z);assert.equal(fen(p),f)
}
for(let [f,s] of [['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','exd6'],['4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a8=N'],['4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1','O-O-O']]){
 let p=position(f),m=parseMove(p,s);assert(m);assert.equal(san(p,m),s);let q=after(p,m);assert.equal(q.h,position(fen(q)).h)
}
let w=samples[0],ps=replay(w);
let r=search(ps[30],w.moves[30]);assert.equal(r.best.v,29997);assert.equal(formatLine(lineInfo(ps[30],r.best.line)),'16.Qb8+ Nxb8 17.Rd8#');
let probe=samples[1];r=search(replay(probe)[5],probe.moves[5]);assert.equal(grade(r),'Blunder');assert.equal(r.actual.v,-29998);
if(process.argv.includes('bulk')){
 let raw=Array.from({length:1000},(_,i)=>'[Event "Game '+i+'"]\\n[White "'+(i%2?'Target':'Other'+i)+'"]\\n[Black "'+(i%2?'Other'+i:'Target')+'"]\\n\\n'+SAMPLE.split('1-0\\n\\n')[0].split('\\n\\n')[1]+'1-0').join('\\n\\n');
 console.time('1000 games');let gs=splitGames(raw).map(parseGame);let a=profile(gs,'target');
 assert.equal(a.n,1000);assert.equal(a.white,500);assert.equal(a.black,500);assert.equal(a.w,500);assert.equal(a.t.n,16500);console.timeEnd('1000 games')
}
console.log('checks passed')
`)

