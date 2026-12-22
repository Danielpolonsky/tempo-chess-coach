const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=['core','engine','time','games','sample','fish'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function realWorker(){
 const w={postMessage:data=>ctx.onmessage({data}),terminate(){}};
 const ctx={console,fetch,Response,ReadableStream,Headers,TextDecoder,TextEncoder,URL,WebAssembly,performance,setTimeout,clearTimeout,setInterval,clearInterval,Blob,postMessage:data=>w.onmessage({data}),location:{href:'blob:http://localhost/worker',hash:'#'+encodeURIComponent(URL.createObjectURL(new Blob([fs.readFileSync('node_modules/stockfish/bin/stockfish-19-lite-single.wasm')],{type:'application/wasm'})))},onmessage:null,importScripts(){},WorkerGlobalScope:Object};
 ctx.self=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync('node_modules/stockfish/bin/stockfish-19-lite-single.js','utf8'),ctx);
 return w
}
async function test(){
 let s=fishSession(realWorker),z=parseGame(splitGames(SAMPLE)[0]);
 for(let [i,l] of [[30,2],[0,0],[11,1],[32,1],[31,1]]){
  let r=await s.analyze(z,i,z.moves[i],l);console.log(i,r.depth,r.best.v,r.actual.v,r.best.line.map(uci).join(' '));assert.equal(r.actual.line[0],z.moves[i]);if(i===30)assert.equal(r.best.v,29997)
 }
 const bad=parseGame(splitGames('1.f3 e5 2.g4 Qh4# 0-1')[0]);const r=await s.analyze(bad,2,bad.moves[2],1);
 assert.equal(r.actual.v,-29998);assert.equal(grade(r),'Blunder');s.terminate();console.log('Stockfish verified')
}
eval(src+'\n('+test.toString()+')().catch(e=>{console.log(e.message,e.stack.slice(-600));process.exit(1)})')
