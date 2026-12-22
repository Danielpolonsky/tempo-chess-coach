const fs=require('fs'),assert=require('assert'),vm=require('vm');
let source=Array.from(fs.readFileSync('dist/lessons.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).join('\n');
let els={},el=x=>els[x]??={value:'',querySelector(){return null},classList:{remove(){},toggle(){}},showModal(){},close(){}};
let ctx={atob,document:{getElementById:el,body:el('bod')},history:{replaceState(){}},window:{scrollTo(){}},location:{hash:'#285-B',href:''},console,assert,localStorage:{getItem(){},setItem(){}}};
vm.runInNewContext(source+'\n('+run.toString()+')()',ctx);
function run(){
 assert.equal(id,285);assert.equal(task.mark,'f6');touch(num('g8'));assert(!solved);touch(num('f6'));assert(solved);
 begin(2);touch(num('d1'));touch(num('d5'));assert(!solved);assert(feedback.includes('knight'));
 for(let i=1;i<=3;i++){
 begin(i);assert(valid(pos),task.f);while(!solved){let m=remaining[moveList.length];touch(num(m.slice(0,2)));touch(num(m.slice(2,4)));assert(!feedback,feedback)}
 console.log(i,full(root,moveList),check(pos),moves(pos).length);if(i>=2)assert.equal(all.filter(z=>abs(pos.b[z])===5).length,1)
 }
 for(const t of [sequence[2],sequence[3]]){
 let p=decode(t.f),q=line(p,[t.l[0]])[0];assert(check(q));let defenses=moves(q);console.log('Defenses',defenses.length);
 for(const m of defenses){let z=apply(q,m),r=readMove(z,t.l[2]);assert.equal(abs(z.b[r.z]),5);assert(!moves(apply(z,r)).some(n=>n.z===r.z))}
 }
 assert(complete(285));switchMode();assert(!solo);switchMode();assert(solo);
 filter=()=>{};let counts={};
 for(let n=1;n<=320;n++){
 startLesson(n);
 for(let card of l.cards){assert(valid(decode(card.f)));line(decode(card.f),card.l)}
 if(n!==285)sequence=Array.from({length:10},(_,k)=>makeTask(k));for(let i=0;i<sequence.length;i++){
 begin(i);let key=task.reflect?'explain':task.options?'choice':task.mark||task.many||task.targets?'tap':'move';counts[key]=(counts[key]||0)+1;
 if(task.mark)assert(num(task.mark)>=0);
 if(task.many)assert(task.many.length>0);
 for(let j=0;!solved&&j<22;j++){hint();hint();reveal()}
 assert(solved,n+' '+i);assert($('board').innerHTML.includes('data-square'));
 }
 assert(complete(n));
 }
 console.log('All 320 lessons + 3200 board slots passed',counts)
}
