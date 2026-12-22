const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=['core','engine','time','games','sample','fish'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
const w=fs.readFileSync('tests/fish.cjs','utf8').split('function realWorker')[1].split('async function test')[0];
async function test(){
 let s=fishSession(realWorker);
 for(let [start,play] of [
 ['8/pp3pkp/5n2/3q2B1/8/8/PP3PPP/3Q2K1 w - - 0 1','g5f6'],
 ['4q1k1/pp3ppp/8/8/1b2Q3/2N5/PK3PPP/8 b - - 0 1','b4c3']
 ]){
 let z={start,moves:[]},p=position(start);
 async function ev(m){let r=await s.analyze(z,z.moves.length,m,2);let a=p,tt=r.best.line.slice(0,7).map(m=>{let b=san(a,m,legal(a));a=after(a,m);return b});console.log(uci(m),fmt(r.actual.v),fmt(r.best.v),tt.join(' '))}
 let m=legal(p).find(m=>uci(m)===play);
 await ev(m);await ev(legal(p).find(m=>abs(taken(p,m))===5));
 z.moves.push(m);p=after(p,m);console.log(legal(p).map(m=>uci(m)));for(let n of legal(p))await ev(n)
 }
 s.terminate()
}
eval(src+'\nfunction realWorker'+w+'\n('+test.toString()+')().catch(e=>{console.log(e.message,e.stack.slice(-550));process.exit(1)})')
