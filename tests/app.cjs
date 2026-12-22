// Exercise the packed script and the worker entry point with a minimal document adapter.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('dist/index.html','utf8'),matches=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
assert.equal(matches.length,2);
const script=matches[1][1],worker=matches[0][1];
let events={},nodes={};
function element(id){return nodes[id]??={id,style:{},textContent:'',innerHTML:'',value:'',open:false,scrollTop:0,addEventListener(k,f){events[this.id+':'+k]=f},querySelector(){return null},showModal(){this.open=true},close(){this.open=false},click(){},remove(){}}}
const document={getElementById:element,addEventListener(k,f){events[k]=f},createElement(){return element('new')},body:{append(){}}};
element('worker').textContent=worker;
class Worker{
 constructor(){this.context={onmessage:null,postMessage:obj=>this.onmessage({data:structuredClone(obj)})};vm.createContext(this.context);vm.runInContext(worker,this.context)}
 terminate(){}
 postMessage(data){this.context.onmessage({data})}
}
const scrollTo=()=>{};
eval(script+`
assert($('detail').innerHTML.includes('queen sacrifice'));
assert($('detail').innerHTML.includes('bishop on'));
assert.equal(($('left').innerHTML.match(/class="square /g)||[]).length,64);
doAction('before');assert(before);assert($('left').innerHTML.includes('Before 16.Qb8+'));doAction('before');assert(!before);
doAction('line actual 2');assert.equal(branch.pos,2);
doAction('next');assert.equal(branch.pos,3);doAction('back');assert.equal(branch,null);
doAction('retry');doAction('square '+ix('b3'));doAction('square '+ix('b8'));assert(tryIt.msg.includes('matches'));
doAction('solution');doAction('back');doAction('tab moves');assert($('detail').innerHTML.includes('Qb8+'));
doAction('tab report');assert($('detail').innerHTML.includes('Attacking'));
$('view').value='-1';events.change({target:$('view')});assert($('detail').innerHTML.includes('Defending'));assert(flip);
doAction('tab coach');for(let i=-1;i<33;i++){jump(i);assert(!/undefined|NaN/.test($('detail').innerHTML))}
let saved=annotated(g),back=parseGame(splitGames(saved)[0]);assert.deepEqual(back.moves,g.moves);
assert(saved.includes('clearing the d-file'));
doAction('page library');assert($('results').innerHTML.includes('Paul Morphy'));
doAction('page profile');assert($('data').innerHTML.includes('Most frequent'));
doAction('import');$('raw').value='1. e4 e6 2. e5 Zg4';doAction('read');assert($('err').textContent.includes('illegal'));
$('raw').value='[White "Learner"]\\n[Black "Rival"]\\n1. f3 e5 2. g4 Qh4# 0-1';doAction('read');$('target').value='learner';defaults=0;doAction('accept');
assert.equal(g.r.length,4);jump(2);assert($('detail').innerHTML.includes('Blunder'));assert($('detail').innerHTML.includes('Qh4#'));
doAction('retry');doAction('hint');assert(tryIt.msg.includes('Look at'));doAction('square '+ix('g2'));doAction('square '+ix('g4'));assert(tryIt.trial);assert(tryIt.msg.includes('Qh4#'));doAction('line trial 2');assert.equal(branch.key,'trial');doAction('back');
doAction('page profile');assert($('data').innerHTML.includes('2 of 2 player moves'));
let raw=Array.from({length:1000},(_,i)=>'[White "'+(i%2?'Target':'Other')+'"]\\n[Black "'+(i%2?'Other':'Target')+'"]\\n\\n1. e4 {note} e5 (1... c5 (1... e6)) 2. Nf3 $1 Nc6 3. Bb5 a6 1/2-1/2').join('\\n\\n');
doAction('import');$('raw').value=raw+'\\n1.d4 *';doAction('read');assert($('err').textContent.includes('1,000'));$('raw').value=raw;doAction('read');$('target').value='target';doAction('accept');
assert.equal(games.length,1000);assert.equal(profile(games,person).t.n,3000);assert($('data').innerHTML.includes('500 as White'));
doAction('page library');$('query').value='Ruy Lopez';events.input({target:$('query')});assert($('results').innerHTML.includes('Page 1 of 40'));
doAction('pg 1');assert($('results').innerHTML.includes('Page 2 of 40'));
console.log('Packed review, practice, import, profile, annotations, paging and worker checks passed');
`)
