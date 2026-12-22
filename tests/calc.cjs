const fs2=require('fs'),base=fs2.readFileSync('tests/app.cjs','utf8').split('eval(script')[0],wrap=fs2.readFileSync('tests/fish.cjs','utf8').split('function realWorker')[1].split('async function test')[0];
async function checkLab(){
 modal.classList={add(){},remove(){}};spawnFish=realWorker;
 calcMenu();assert(modal.innerHTML.includes('Independent studies'));
 for(let s of calcStudyList)assert(legal(position(s.start)).length>1);
 await calcStudy(0);assert(lab);assert(!lab.error);assert.equal(modal.innerHTML.split('labSq ').length>60,true);
 const find=(p,s)=>legal(p).find(m=>uci(m)===s);
 let p=lab.p,m=find(p,'c6e7');assert(m);
 labChoose(m);await labGrade(find(labPosition(lab),'a4d7'));assert(lab.fail,lab.msg);assert.equal(lab.pred,1);labAction('labForward');assert.equal(labPosition(lab).c,1);labAction('labPrev');assert.equal(labPosition(lab).c,-1);console.log('bad move',lab.msg.slice(0,120));labAction('labAgain');
 for(let n=0;n<4&&!lab.end;n++){
 let p=lab.p,ms=legal(p),r=await lab.sf.analyze(lab.hist,lab.hist.moves.length,ms[0],2);labChoose(r.best.line[0]);if(lab.busy)break;
 await labGrade(r.best.line[1]);if(lab.fail)labAction('labBest');assert(!lab.error,lab.msg);
 }
 console.log(lab.log,lab.end);assert(lab.end);calcClose();
 let z=parseGame(splitGames('[White "Master"]\n[Black "Alt"]\n[WhiteElo "2150"]\n[FEN "8/pp3pkp/5n2/3q2B1/8/8/PP3PPP/3Q2K1 w - - 0 1"]\n1.Qxd5 Nxd5 *')[0]);
 let sf=fishSession(realWorker);z.r=[await sf.analyze(z,0,z.moves[0],2)];sf.terminate();
 let a=practiceHTML([{z,c:1,id:0}]);assert(a.includes('Calculation training'));assert(!a.includes('Start lesson 285'));
 let t=trainingPlan([{z,c:1,id:0}]);assert(t.chosen.length);await calcStart(t.chosen[0].pool.map(v=>({...v,key:t.chosen[0].lesson.key,checkMiss:true})));
 assert(!lab.skip&&!lab.error,lab.msg);labChoose(find(lab.p,'g5f6'));await labGrade(find(labPosition(lab),'g7f6'));assert.equal(lab.turn,1);console.log(lab.msg);calcClose();
 console.log('Personal and independent calculation tests passed')
}
eval(base+'\nfunction realWorker'+wrap+'\n eval(script+"\\n("+checkLab.toString()+")().catch(e=>{console.log(e.message,e.stack.slice(-600));process.exit(1)})")')
