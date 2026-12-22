let solo=true, sequence=[],stage=0,task,solved=false,usedHelp=false,hintStep=0,feedback='',past=false,reviewing=false,observed=[],remaining=[],progress={},showModel=false;
try{progress=JSON.parse(localStorage.getItem('sq.study.v3'))||{}}catch{}
if(!progress.guard2){for(let k of Object.keys(progress))if(k.startsWith('285-'))delete progress[k];progress.guard2=true}
const safeTxt=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const labelAt=(p,z)=>side(Math.sign(p.b[z]))+' '+role[abs(p.b[z])]+' on '+sq(z);
const complete=n=>([1,2,3,5]).every(i=>progress[n+'-'+i]);
const persist=()=>{try{localStorage.setItem('sq.study.v3',JSON.stringify(progress))}catch{}};
const lessonTarget=()=>id===285?guardGoal:l.goal;
const guardFen='8/pp3pkp/5n2/3q2B1/8/8/PP3PPP/3Q2K1 w - - 0 1';
const counterFen='4q1k1/pp3ppp/8/8/1b2Q3/2N5/PK3PPP/8 b - - 0 1';
const guardGoal='Win a queen by capturing its defender with check. Make sure the opponent has no time to move the queen away.';
const calcURL='/tools/tempo-chess-coach/#calculation';
function special285(){
 const f=guardFen;
 return [
 {k:1,name:'Find the guard',f,mark:'f6',target:'d5',arrows:[['d1','d5']],q:'What stops White from winning the queen immediately?',context:'White’s queen can capture on d5 right now. Tap the black piece that could take it back.',h:'Which piece can jump to d5?',a:'The knight on f6 protects d5. If the queens trade now, both sides lose a queen. Look for a way to remove the knight that also forces Black to respond.',wrong:'Trace a possible recapture on d5. Which black piece can reach that square in a single move?',after:[['f6','d5']],heading:'The knight protects d5'},
 {k:2,name:'Test the trade',f,l:['d1d5','f6d5'],q:'Try taking the queen immediately.',context:'Play the tempting capture on d5. Watch what happens to your queen. Then you’ll rewind and improve on it.',h:'Move the queen from d1 to d5.',a:'The knight took your queen. Each side lost nine points of material, so the trade gained nothing. Rewind and make Black respond to a check first.',wrong:'In this comparison, capture on d5 first. You’ll get to try the stronger move next.',heading:'An even trade'},
 {k:3,name:'Win the queen',f,l:['g5f6','g7f6','d1d5'],q:'How can you take the queen and keep yours?',context:'Black would like to move the queen away. Remove its defender with a move that demands an immediate reply.',h:'Look for a capture that gives check on the square right beside the king.',follow:'Now collect the undefended queen.',a:'Bxf6+ removed the knight with check. The queen on d5 couldn’t take the bishop or block an adjacent check. After the king took the bishop, Qxd5 won the queen. You exchanged a bishop for a knight and won a queen on top. All five legal replies to the check leave d5 available.',wrong:'Taking the queen first allows the knight to recapture. What can you take with check instead?',heading:'You’re a queen ahead'},
 {k:5,name:'Play as Black',f:counterFen,l:['b4c3','b2c3','e8e4'],q:'Find the sequence that wins material for Black.',context:'Calculate both captures before moving. Black’s queen is also attacked, so the order matters.',h:'On c3, a capture with check removes the only defender of e4.',follow:'Which capture now wins material?',a:'Bxc3+ forced White to answer the check. After Kxc3, Qxe4 took the undefended queen. Even if the king retreats instead, Black can still take on e4. Check the order of your captures whenever two major pieces attack each other.',wrong:'After an immediate queen trade, the knight can take on e4. Calculate a checking capture first.',heading:'You kept your queen'}
 ];
}
function syncGuard(){
 const a=L[284],t=special285();
 a.goal=guardGoal;a.teach=t[2].a;a.note='Compare Qxd5 Nxd5 with Bxf6+ Kxf6 Qxd5. Ask why the queen cannot answer the check.';a.stretch='Test every king retreat after Bxf6+ and verify whether Qxd5 still works.';
 for(let [j,ex] of [[1,t[2]],[2,t[1]],[3,t[3]],[5,t[0]]]){
  a.cards[j]={...ex,l:ex.l||[],s:ex.l?full(decode(ex.f),line(decode(ex.f),ex.l)[1]):''}
 }
}
syncGuard();
function makeTask(k){
 let card=l.cards[k],t={...card,k,name:['Warm-up','Learn the idea','Practice','Challenge','Extra practice','Final check','Practice 1','Practice 2','Practice 3','Practice 4'][k]};
 const p=decode(t.f);
 if(id===1)t.targets=[p.k[2],p.k[0],all.find(z=>abs(p.b[z])===5)].map(sq),t.names=['White’s king','Black’s king','the queen'];
 if(id===30){
 t.mark=t.a.match(/on ([a-h][1-8])/i)?.[1];t.q='Which '+side(p.t).toLowerCase()+' piece is under attack and has no defender?';t.context='A loose piece has no friendly piece covering its square. Look for enemy attacks, then see who could take back.';t.a='The '+side(p.t).toLowerCase()+' '+t.a.replace(' attacked from',' is attacked from')+' No friendly piece protects that square.';
 }
 if(id===2&&/^([a-h][1-8]) is /.test(t.a)){let light=t.a.includes('is light');t.options=['Light','Dark'];t.answer=light?0:1;t.q='What color is the square under the knight on '+t.a.slice(0,2)+'?'}
 if(/Is castling legal/i.test(t.q))t.options=['Legal','Illegal'],t.answer=/^No/i.test(t.a)?1:0;
 if(t.q.startsWith('List every legal destination')){
  let origin=t.q.match(/on ([a-h][1-8])/)[1];
  t.many=[...new Set(moves(p).filter(m=>sq(m.a)===origin).map(m=>sq(m.z)))];t.origin=origin;
 }
 if(!t.example&&!t.accept&&!t.options&&!t.mark&&!t.targets&&!t.many&&(!t.l.length||/^(List |Which squares|Count material|How many|Give all|Show all|Which king steps|After .*?\. (List|Who|Which|Give|Count)|Is the game over|Record |Was the plan|Turn a sample|On move,|When should)/i.test(t.q)))t.reflect=true;
 if(t.options)t.reflect=false;
 if(t.example&&k===1)t.name='Worked line';
 if(t.reflect&&k===3)t.name='Explain why';
 if(t.example&&k===2)t.name='Take the other side';
 if(t.kpk)t.name=['Warm-up','Find a move','Practice','Challenge','Extra practice','Final check','Practice 1','Practice 2','Practice 3','Practice 4'][k];
 if(t.kpk||t.accept)t.reflect=false;
 if(t.kpk)t.l=[card.l[0]];
 
 if(t.many)t.context='Use the highlighted piece. Count every reachable square, including captures.';
 if(id===2)t.context='The other knight, if present, is not part of this question.';
 if(t.example&&k===5)t.name='Replay';
 if(t.mateIn&&k===5&&id>100){t.q='Find the finish again.';t.context='Mate in '+t.mateIn+' or fewer. Test a different defense after you solve it.'}
 if(t.mateIn&&id<=100)t.q=card.q;
 if(t.mateIn||t.collect)t.reflect=false;
 if(t.many||t.options||t.targets||t.mark)t.reflect=false;

 return t;
}
function nav(){
 document.body.classList.remove('open','full');document.body.classList.toggle('learning',solo);
 $('teachnav').classList.toggle('hide',solo);$('student').textContent=solo?'Teacher view':'Learn on your own';
 $('student').classList.toggle('on',!solo)
}
function openGuide(){solo=false;guide();window.scrollTo(0,0)}
function switchMode(){if(!solo)return startLesson(id||1,id===285?1:idx);solo=false;teacherVisit(id,1);nav()}
function visit(n,k=1,b=0){if(!solo)return teacherVisit(n,k,b);startLesson(n,k)}
function startLesson(n,k=1){
 solo=true;student=false;id=n;l=L[n-1];u=M[l.unit-1];nav();
 sequence=id===285?special285():[1,2,3,5].map(makeTask);
 if(!sequence.some(t=>t.k===k)){if(id===285)k=1;else sequence=[makeTask(k)]}
 $('inside').innerHTML='<div class="leadrow"><div class="eyebrow">Lesson '+pad(id)+' &nbsp; / &nbsp; '+u.name+'</div><div class="row"><a class="goCalc" href="'+calcURL+'">Advanced calculation ↗</a><button id="save" onclick="pin()">'+(bookmarks.includes(id)?'★ Saved':'☆ Save')+'</button></div></div><h1>'+l.name+'</h1><p class="objective">'+lessonTarget()+'</p><div id="trail"></div><div id="workbench"><div class="desk"><div class="boardwrap"><div id="board" class="board"></div><div id="overlay"></div></div><div class="under"><button onclick="flip=!flip;paint()">Flip board</button><button onclick="begin(stage)">Restart step</button><span id="moveText"></span></div></div><div class="lessonCard"><div id="ask"></div><div id="coachMsg" aria-live="polite"></div></div></div><div id="resources"></div>';
 begin(sequence.findIndex(t=>t.k===k));filter(true)
}
function begin(i){
 stage=i;task=sequence[i];idx=task.k;c=task;root=pos=decode(task.f);flip=pos.t===-1&&!task.targets&&!task.mark;sel=-1;moveList=[];branch=0;usedHelp=reviewing=solved=past=showModel=false;hintStep=0;feedback='';observed=[];remaining=task.l||[];task.br=task.savedBr||task.br;if(task.br)task.savedBr=task.br;
 markUrl(id===285&&idx===2?'285-trade':pad(id)+'-'+letters[idx]);paint();window.scrollTo(0,0)
}
function trail(){
 $('trail').innerHTML=sequence.map((s,i)=>bt('<i>'+(progress[id+'-'+s.k]?'✓':i+1)+'</i> '+s.name,'begin('+i+')',stage===i?'here':'')).join('');
 $('resources').innerHTML=(sequence.length===1?bt('← Main lesson','startLesson(id)'):'')+(id!==285?'<details><summary>More practice</summary><div class="row">'+[0,4,6,7,8,9].map(k=>bt(makeTask(k).name,'startLesson(id,'+k+')')).join('')+'</div></details>':'')+'<details><summary>Position and analysis</summary><p>'+ (task.start?'Moves leading here · '+task.start:'Starting position')+'</p><textarea readonly onclick="this.select()">'+task.f+'</textarea>'+ext(url(task.f),'Analyze the position on Lichess')+'</details>'
}
function touch(z){if(!solo)return freeTouch(z);if(solved||task.reflect||task.options)return;
 const s=sq(z);past=false;
 if(task.mark||task.targets||task.many){
  const target=task.mark||task.targets?.[observed.length];
  if(task.many?task.many.includes(s):s===target){
   if(!observed.includes(s))observed.push(s);
   if(observed.length===(task.targets?.length||task.many?.length||1))return finish();
   feedback='Yes, '+s+'. '+(task.many?(task.many.length-observed.length)+' more to find.':'Now find '+task.names[observed.length]+'.');
  }else{
   feedback=id===285?task.wrong:task.many?'You can’t move there from '+task.origin+'. Look for a blocker or a piece of your own.':task.mark?'Check whether the opponent attacks that piece and whether a friendly piece protects it.':'Find '+task.names[observed.length]+'. Use the letters below and numbers on the left.'
  }
  return paint()
 }
 let opts=legal.filter(m=>m.a===sel&&m.z===z);
 if(opts.length>1){pending=opts;$('prom').showModal();return}
 if(opts.length)return tryMove(opts[0]);
 if(sel===z){sel=-1;feedback=''}else if(legal.some(m=>m.a===z)){sel=z;feedback=''}else feedback=sel>=0?'That destination is illegal. Choose a marked square.':'Choose a '+side(pos.t).toLowerCase()+' piece that can move.';
 paint()
}
function promote(i){if(!solo)return freePromote(i);$('prom').close();tryMove(pending.find(m=>m.u===i))}
function pickAnswer(i){if(solved)return;if(i===task.answer)return finish();feedback='Try again. '+task.h;usedHelp=true;paint()}
function defenseName(ar){
 let [q,ms]=line(root,ar),z=root,labels=[];
 for(let i=0;i<ms.length;i++){if(i%2)labels.push(san(z,ms[i]));z=apply(z,ms[i])}
 return labels.join(' · ')||'Mate'
}
function testBranch(j){
 const path=task.br[j],allPaths=task.br;
 begin(stage);task.br=allPaths;remaining=path;
 feedback='Play the solution against '+defenseName(path)+'.';paint()
}
function resultText(){
 const same=moveList.map(coord).join()===task.l.join();
 if(!same&&task.mateIn)return 'Checkmate. The king on '+sq(pos.k[1+pos.t])+' is in check and there is no legal reply. You found a valid continuation.';
 if(!same&&task.collect)return 'You took the piece on '+task.collect+' after giving check. There is no immediate recapture or mate in reply.';
 if(id===29&&moveList.length===2)return task.a+' After your capture, '+side(-pos.t)+' took back on '+sq(moveList[1].z)+'.';
 return ''
}
function refutation(p,m,t,n){
 let q=apply(p,m),ms=moves(q);
 if(!ms.length&&!check(q))return 'That is stalemate. The king has no move and is not in check.';
 if(t.collect){
  if(n===2){
   if(sq(m.z)!==t.collect)return 'Look for the capture on '+t.collect+'.';
   let x=ms.find(y=>y.z===m.z||checkMateAfter(q,y));return x?'The reply '+san(q,x)+' spoils your capture.':'Check the target again.'
  }
  if(!check(q))return 'Your first move must give check.';
  if(m.a!==num(t.l[0].slice(0,2))&&m.z===num(t.collect))return 'Try a check that leaves the capture for your second move.';
  let reply=ms.find(x=>{let r=apply(q,x);return x.a===num(t.collect)||!moves(r).some(y=>sq(y.z)===t.collect&&!canTakeBack(r,y)&&safePayoff(p,apply(r,y)))});
  return reply?'After '+san(q,reply)+', you cannot safely collect the target on your next move.':'Try forcing a safe capture on the next move.'
 }
 let turns=t.mateIn-n/2;
 if(turns===1)return check(q)?'The king still has a defense — '+san(q,ms[0])+'.':'That does not give check.';
 for(let x of ms){let r=apply(q,x);if(!moves(r).some(y=>forceTree(r,y,turns-1)))return 'After '+san(q,x)+' you cannot force mate in the remaining '+(turns-1)+(turns===2?' move.':' moves.')}
 return 'Look for a shorter forced mate.'
}

function tryMove(m){
 let uci=coord(m),n=moveList.length,alt=task.br?.find(path=>path[n]===uci&&moveList.every((v,i)=>path[i]===coord(v)));
 if(alt&&remaining[n]!==uci)remaining=alt;
 if(task.accept&&n===0){
   if(!task.accept.includes(uci)){
    sel=-1;
    let why=task.kpk?(task.kpk==='win'?'allows a draw.':'loses against best play.'):'does not meet this exercise’s condition.';
    if(task.kpk&&m.u){let r=apply(pos,m);if(!moves(r).length&&!check(r))why='stalemates the king.';else if(canTakeBack(pos,m))why='allows the promoted piece to be captured.'}
    feedback=san(pos,m)+' '+why+' '+task.h;return paint()
   }
   remaining=[uci];
   if(id===29){let q=apply(pos,m);remaining.push(coord(moves(q).find(y=>y.z===m.z)))}
 }
 if(uci!==remaining[n]&&(task.collect||task.mateIn)){
  if(task.collect&&checkMateAfter(pos,m)){push(m);return finish('That gives immediate checkmate. You can also replay the position to practice winning the named piece.')}
  let tree=forcingAlternatives(pos,task,m,n);
  if(tree){let prefix=moveList.map(coord);task.br=tree.map(a=>prefix.concat(a));remaining=task.br[0]}
  else {sel=-1;feedback=san(pos,m)+' — '+refutation(pos,m,task,n);return paint()}
 }
 if(uci!==remaining[n]){
  let better=readMove(pos,remaining[n]),s=san(pos,m);sel=-1;
  if(/#$/.test(s)&&/#$/.test(san(pos,better))){push(m);return finish('Your move also gives checkmate. The king has no legal reply.')}
  let altMsg=task.wrong||('That move is legal. '+(m.a!==better.a?'The example uses the '+role[abs(pos.b[better.a])]+' on '+sq(better.a)+'.':pos.b[better.z]?'Look for a capture with this piece.':check(apply(pos,better))?'Look for a check with this piece.':'Try another square for this piece.')+' Other moves may work too.');
  if(id===285&&n===2)altMsg=task.follow;
  feedback=s+' — '+(task.example?'This line uses '+san(pos,better)+'. Your move is legal and may also work. Try the example to compare the result.':altMsg);return paint()
 }
 sel=-1;push(m);feedback='';
 if(moveList.length<remaining.length)push(readMove(pos,remaining[moveList.length]));
 if(moveList.length>=remaining.length)return finish(resultText());
 hintStep=0;paint()
}
function push(m){moveList.push(m);pos=apply(pos,m)}
function hint(){hintStep++;usedHelp=true;feedback='';paint()}
function reveal(){
 usedHelp=true;reviewing=true;sel=-1;
 if(task.mark||task.targets||task.many)observed=task.targets||task.many||[task.mark];
 if(!task.reflect&&!task.options&&!observed.length){let m=readMove(pos,remaining[moveList.length]);return tryMove(m)}
 finish()
}
function finish(note=''){
 solved=true;feedback=note;sel=-1;
 let key=id+'-'+idx;
 if(!progress[key]||!usedHelp)progress[key]=reviewing||task.reflect?'reviewed':usedHelp?'guided':'solved';
 persist();paint();filter()
}
function draw(msg){if(!solo)return freeDraw(msg);paint()}
function paint(){
 trail();
 const t=task,n=moveList.length,p=past?root:pos;
 legal=moves(p);
 const lookup=!!(t.mark||t.targets||t.many),playable=!lookup&&!t.reflect&&!t.options;
 let next=!solved&&playable?readMove(pos,remaining[n]):null;
 let mark=hintStep&&!solved?(t.targets?.[observed.length]||t.mark||t.many?.find(x=>!observed.includes(x))||(next?sq(next.a):'')):'';
 let arrows=past?t.arrows:solved?t.after||[]:hintStep>=2&&next?[[sq(next.a),sq(next.z)]]:t.arrows;
 if(!past&&solved&&n&&!t.after)arrows=[[sq(moveList.at(-1).a),sq(moveList.at(-1).z)]];
 let html='',last=past?null:moveList.at(-1);
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){
  const z=flip?r*16+7-f:(7-r)*16+f,x=p.b[z],s=sq(z),can=sel!==-1&&legal.some(m=>m.a===sel&&m.z===z);
  let cls='cell'+((f+r)%2?' d':'')+(sel===z?' focus':last&&(last.a===z||last.z===z)?' last':'')+(can?(x?' take':' dot'):'')+(observed.includes(s)?' found':mark===s&&hintStep>=2||s===t.target&&!solved||s===t.origin?' beacon':'');
  let glyph=x?String.fromCodePoint(9818+[0,5,4,3,2,1,0][abs(x)]):'';
  html+='<button data-square="'+s+'" aria-label="'+s+' '+(x?side(Math.sign(x))+' '+role[abs(x)]:'empty')+'" class="'+cls+'" onclick="touch('+z+')" '+(solved||t.reflect||t.options?'disabled':'')+'>'+(x?'<span class="piece '+(x>0?'light':'')+'" data-p="'+String.fromCodePoint(glyph.codePointAt(0)-6)+'">'+glyph+'</span>':'')+(f===0?'<span class="co rank">'+s[1]+'</span>':'')+(r===7?'<span class="co file">'+s[0]+'</span>':'')+'</button>';
 }
 $('board').innerHTML=html;
 $('overlay').innerHTML=arrowSvg(arrows);
 $('moveText').textContent=past?'Starting position':n?full(root,moveList):'';
 let action=t.reflect?'Think it through':lookup?'Find a square':t.options?'Choose an answer':side(root.t)+' to play';
 let q=n&&!solved?(t.follow||'What would you play next as '+side(pos.t)+'?'):t.q;
 let instructions=t.mark?'Tap the piece on the board.':t.targets?'Tap '+(t.names[observed.length]||'the highlighted squares')+'.':t.many?'Tap each destination once. '+observed.length+' of '+t.many.length+' found.':t.reflect?'Decide on your answer, then compare it with the explanation.':t.options?'Choose one answer below.':sel>=0?sq(sel)+' selected. Tap a marked square.':'Tap a '+side(pos.t).toLowerCase()+' piece, then its destination.';
 let hintText=hintStep>=2&&mark?(next?'Play the '+role[abs(pos.b[next.a])]+' from '+sq(next.a)+' to '+sq(next.z)+'.':'Look at the highlighted square on '+mark+'.'):n&&next?'Consider the '+role[abs(pos.b[next.a])]+' on '+sq(next.a)+'.':t.h;
 let status=solved?(reviewing||t.reflect||t.example?'Worked example':usedHelp?'Solved with help':'Well done'):action;
 let body='<div class="caps"><span>'+status+'</span>Step '+(stage+1)+' of '+sequence.length+'</div><h2>'+ (solved?(id===285?t.heading:'Explanation'):q)+'</h2>';
 if(!solved){
  if(n)body+='<p class="reply">You played <b>'+san(line(root,moveList.slice(0,n-2))[0],moveList[n-2])+'</b>. '+side(-pos.t)+' replied <b>'+san(line(root,moveList.slice(0,n-1))[0],moveList[n-1])+'</b>.</p>';
  else if(t.context)body+='<p>'+t.context+'</p>';
  body+='<div class="command">'+instructions+'</div>';
  if(t.options)body+='<div class="row options">'+t.options.map((opt,i)=>bt(opt,'pickAnswer('+i+')')).join('')+'</div>';
  if(t.reflect)body+='<textarea id="thought" placeholder="Your answer (optional)" aria-label="Your answer" oninput="task.answerText=this.value">'+safeTxt(t.answerText||'')+'</textarea>';
 }
 $('ask').innerHTML=body;
 let text='';
 if(solved){
  text+='<p>'+(feedback||t.a)+'</p>';
  if(t.kpk){let m=moveList[0];
     if(m){let first=san(root,m);text+='<div class="movesExample"><b>'+first+' '+(t.kpk==='win'?'wins':'draws')+'</b> · Verified pawn ending</div>';if(coord(m)===l.cards[idx].l[0]&&l.cards[idx].l.length>1)text+='<p>One continuation</p><div class="movesExample">'+t.s+'</div>'}
   }
   if(t.notes?.length)text+='<div class="takeaway"><b>Compare with Stockfish</b>'+t.notes.map(x=>'<p>'+x.text+'</p>').join('')+'</div>';
   if(t.br?.length>1){text+='<details><summary>Try another defense · '+t.br.length+' lines</summary><div class="row">'+t.br.map((ar,i)=>bt(defenseName(ar),'testBranch('+i+')','quiet')).join('')+'</div></details>'}
   if(t.reflect&&t.answerText)text+='<p><b>Your answer</b> &nbsp;'+safeTxt(t.answerText)+'</p>';
  if(n)text+='<div class="movesExample">'+full(root,moveList)+'</div>'+bt(past?'See the result':'Compare with start','past=!past;paint()','quiet');
  if((t.reflect||t.options)&&t.s)text+='<div class="movesExample">Example · '+t.s+'</div>';
  let lastStep=stage===sequence.length-1;
  if(lastStep&&sequence.length>1){
   const done=sequence.filter(s=>progress[id+'-'+s.k]).length;
   text+='<div class="takeaway"><b>'+(done===sequence.length?'Lesson complete':done+' of '+sequence.length+' steps reviewed')+'</b><p>'+(id===285?'When a target is protected, look for a way to remove its defender with check. Then calculate the recapture before you commit.':(t.a===l.teach?'Try this idea in your next game. Before committing, predict a reply that would change your plan.':l.teach))+'</p></div>';
  }
  text+='<div class="row bottom">'+(lastStep?sequence.length===1?bt('Back to lesson','startLesson(id)','strong'):!sequence.every(s=>progress[id+'-'+s.k])?bt('Finish remaining steps →','begin(sequence.findIndex(s=>!progress[id+"-"+s.k]))','strong'):id===285?'<a class="goCalc" href="'+calcURL+'">Advanced calculation →</a>':bt('Next lesson →','startLesson('+(id<320?id+1:1)+')','strong'):bt('Next step →','begin(stage+1)','strong'))+bt(t.reflect?'Review again':'Try again','begin(stage)')+'</div>';
 }else{
  if(feedback)text+='<p class="response">'+feedback+'</p>';
  if(hintStep)text+='<p class="cue">'+hintText+'</p>';
  text+='<div class="row bottom">'+(hintStep<2&&(!hintStep||mark)?bt(hintStep?'Highlight hint':'Hint','hint()'):'')+bt(t.reflect?'Compare answer':playable?'Show this move':'Show answer','reveal()',t.reflect?'strong':'quiet')+'</div>';
 }
 $('coachMsg').innerHTML=text;
}
function arrowSvg(lines=[]){
 const point=s=>{let z=num(s),x=z&7,y=7-(z>>4);return flip?[7.5-x,7.5-y]:[x+.5,y+.5]};
 return '<svg viewBox="0 0 8 8" aria-hidden="true">'+lines.map(([a,b])=>{
 const [x,y]=point(a),[u,v]=point(b),len=Math.hypot(u-x,v-y),ang=Math.atan2(v-y,u-x)*180/Math.PI;
 return '<g transform="translate('+x+' '+y+') rotate('+ang+')" fill="#bf5418" opacity=".92"><path stroke="#fff4dc" stroke-width=".027" d="M .25 -.063 H '+(len-.52)+' v -.11 L '+(len-.19)+' 0 l -.33 .173 v -.11 H .25 Z"/></g>'
 }).join('')+'</svg>'
}
function openHash(){
 let hit=location.hash.match(/^#(\d+)(?:-([A-J]))?$/i);
 if(location.hash==='#285-trade')return startLesson(285,2);
 if(location.hash==='#guide')return openGuide();
 if(location.hash==='#285-C')return startLesson(285);
 if(hit&&+hit[1]>0&&+hit[1]<=320)return startLesson(+hit[1],letters.indexOf((hit[2]||'B').toUpperCase()));
 startLesson(1);
}
window.onhashchange=openHash;openHash();
