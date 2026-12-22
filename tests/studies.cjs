const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=['core','engine','time','games','sample','fish'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
const w=fs.readFileSync('tests/fish.cjs','utf8').split('function realWorker')[1].split('async function test')[0];
async function test(){
 const L=JSON.parse(fs.readFileSync('sqbase.html','utf8').split('const D=')[1].split(', L=D.lessons')[0]).lessons;
 let s=fishSession(realWorker),res=[];
 for(let [id,offset] of [[220,1],[220,3],[220,5],[230,1],[230,3],[230,5],[240,1],[240,3],[240,5],[237,1],[237,3],[237,5],[234,1],[234,3],[234,5],[210,3],[210,5],[210,7],[294,0],[292,0],[239,1],[218,1],[230,2],[220,2],[234,2],[239,2],[240,2],[219,2],[210,2]]){
 let c=L[id-1].cards[1],z=parseGame(splitGames(c.start+' *')[0]),i=z.moves.length-offset,p=replay(z)[i];
 if(!offset&&c.l.length)z.moves.push(legal(p).find(m=>uci(m)===c.l[0]));
 if(legal(p).length<3)continue;
 let m=z.moves[i],r=await s.analyze(z,i,m,2),a=p,pv=r.best.line.slice(0,11).map(m=>{let b=san(a,m,legal(a));a=after(a,m);return b});
 let row={id,offset,start:fen(p),move:uci(m),score:fmt(r.best.v),alt:fmt(r.actual.v),pv:pv.join(' ')};res.push(row);
 console.log(id,offset,side(p.c),san(p,m,legal(p)),row.alt,row.score,row.pv);fs.writeFileSync('studies.json',JSON.stringify(res,null,1));
 }
 s.terminate()
}
eval(src+'\nfunction realWorker'+w+'\n('+test.toString()+')().catch(e=>{console.log(e.message,e.stack.slice(-550));process.exit(1)})')
