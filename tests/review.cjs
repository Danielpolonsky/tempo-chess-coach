let fs=require('fs'),vm=require('vm'),assert=require('assert');
function review(){
 filter=()=>{};let choices=0,branches=0;
 for(let l0 of L){
  if(l0.id===285)continue;
  startLesson(l0.id);sequence=l.cards.map((_,j)=>makeTask(j));
  for(let [j,c0] of l.cards.entries()){
   if(c0.accept)for(let a of c0.accept){
    begin(j);tryMove(readMove(root,a));assert(solved,id+' '+j+' '+a);choices++
   }
   if(!c0.br)continue;
   for(let [k,ar] of c0.br.entries()){
    begin(j);testBranch(k);
    for(let i=0;i<ar.length;i+=2)tryMove(readMove(pos,ar[i]));
    assert(solved,id+' '+j+' branch '+k);assert.deepEqual(moveList.map(coord),ar);
    if(c0.mateIn)assert(check(pos)&&!moves(pos).length);
    if(c0.collect)assert(safePayoff(root,pos));branches++
   }
  }
 }
 startLesson(118);tryMove(readMove(root,'Qxa7'));assert(!solved);console.log('miss',feedback);
 startLesson(148);tryMove(readMove(root,'Kd4'));assert(!solved&&feedback.includes('stalemate'));
 startLesson(131);for(let k=0;k<7;k++)reveal();assert(solved&&pawnWin(pos));
 startLesson(43,8);reveal();reveal();assert(solved&&safePayoff(root,pos));
 console.log({branches,choices});
}
let s=fs.readFileSync('tests/solo.cjs','utf8').split('function run(){')[0].replace("const fs=require('fs'),assert=require('assert'),vm=require('vm');",'').replace('run.toString()','review.toString()');
try{eval(s)}catch(e){console.log(e.message,e.stack.slice(-600));process.exit(1)}
