const fs2=require('fs'),base=fs2.readFileSync('tests/app.cjs','utf8').split('eval(script')[0],wrap=fs2.readFileSync('tests/fish.cjs','utf8').split('function realWorker')[1].split('async function test')[0];
async function checkChat(){
 global.window={};$('question').focus=()=>{};
 talkEngine=fishSession(realWorker);doAction('tab ask');
 async function ask(q){
  await askCoach(q);
  let msg=thread(g).log.at(-1);console.log(q,msg.by,msg.text.substring(0,100));assert(!msg.text.includes('couldn’t evaluate'));return msg
 }
 assert((await ask('Why is Qb8+ good?')).text.includes('mate'));
 assert((await ask('What should I have thought about?')).by.includes('Stockfish'));
 let alt=await ask('What if I played Qb7?');assert(alt.by.includes('Qb7'));
 assert((await ask('And then what?')).by.includes('Qb7'));
 assert((await ask('Why not Qh1?')).text.includes('legal move'));
 assert((await ask('What about move 12?')).i===22);
 assert((await ask('Did I rush?')).text.includes('no reliable'));
 let z=parseGame(splitGames('[White "Demo"]\n[Black "Test"]\n1.f3 e5 2.g4 Qh4# 0-1')[0]);z.r=[];
 z.r[2]=await talkEngine.analyze(z,2,z.moves[2],1);
 const ids=[];
 for(let elo of [300,1050,1500,2100]){
  z.h.WhiteElo=String(elo);
  let a=trainingPlan([{z,c:1,id:0}]);console.log(elo,a.chosen[0].lesson);ids.push(a.chosen[0].lesson.advanced?999:a.chosen[0].lesson.n)
 }
 assert.equal(new Set(ids).size,4);
 for(let [k,arr] of Object.entries(courses))assert(arr[1][0]!==arr[1][3],k);
 g=z;ps=replay(g);games=[z];view=1;at=2;
 assert((await ask('What was my biggest mistake?')).text.includes('Qh4'));
 assert((await ask('What should I practice?')).lesson.advanced);
 talkEngine.terminate();console.log('Dialogue and level checks passed')
}
eval(base+'\nfunction realWorker'+wrap+'\n eval(script+"\\n("+checkChat.toString()+")().catch(e=>{console.log(e.message,e.stack.slice(-500));process.exit(1)})")')
