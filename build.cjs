const fs=require('node:fs');
const read=f=>fs.readFileSync('src/'+f,'utf8'),js=(...a)=>a.map(f=>read(f+'.js')).join('\n');
const engine=js('core','engine','time','games'),sample=js('sample');
const results=eval(engine+'\n'+sample+`
let g=parseGame(splitGames(SAMPLE)[0]),ps=replay(g);
g.moves.map((m,i)=>({...search(ps[i],m,{limit:145000,maxDepth:9},ps.slice(0,i).map(repKey)),level:1}))
`);
console.log('Demo scores',results.map(r=>r.actual.v));
const lib='node_modules/stockfish/bin/stockfish-19-lite-single';
const embedded='const SF_JS='+JSON.stringify(fs.readFileSync(lib+'.js','utf8'))+',SF_WASM='+JSON.stringify(fs.readFileSync(lib+'.wasm','base64'))+',SF_LICENSE='+JSON.stringify(fs.readFileSync('node_modules/stockfish/Copying.txt','utf8'))+';\n';
const source=engine+'\n'+embedded+'\n'+sample+'\n const DEMO_RESULTS='+JSON.stringify(results)+';\n'+js('coach','art','ui','lessons','fish','calc','path','trainer','talk','pages','chess','actions');
new Function(source);new Function(engine+js('worker'));
let html=read('template.html').replace('/*STYLE*/',()=>read('style.css')+read('calc.css')).replace('/*WORKER*/',()=>engine+js('worker')).replace('/*SOURCE*/',()=>source);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',html);console.log(html.length+' chars');
