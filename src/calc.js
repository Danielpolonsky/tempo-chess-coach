// Calculation practice uses the complete history of an imported game and a private engine session.
let lab=null;
const calcThemes={
 loose:'Material left exposed',guard:'A defender moved away',counter:'Missed counterplay',trade:'Capture sequence',fork:'Double attack',pin:'Line pressure',force:'Forcing moves',check:'Escaping check',convert:'Converting an advantage',quiet:'Quiet improvements',passer:'Pawn races',rook:'Rook activity',develop:'Opening decisions',castle:'King safety',danger:'Defending a mating threat',mate:'Missed mating attack',save:'Defensive resources',ending:'Endgame decisions',low:'Clock pressure',fast:'Rushed decisions',long:'Long thinks',review:'Critical position'
};
const calcStudyList=[{"name":"The dangerous recapture","kind":"Defense","key":"danger","take":"Compare an immediate recapture with a king move. Which choice lets White bring the second rook in with check?","start":"1r2k1r1/pbppRp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3R2K1 b - - 0 20"},{"name":"A narrow escape","kind":"Counterplay","key":"save","take":"Test the checking rook sacrifice before grabbing the knight. Compare how many threats White can carry out with the king exposed.","start":"1r2k1r1/pbppnp1p/1bn2P2/7q/Q7/B1PB1N2/P4PPP/3RR1K1 b - - 2 19"},{"name":"Two hanging rooks","kind":"Move order","key":"trade","take":"The two rooks are tempting. The capture that checks forces White to spend a tempo before continuing the attack.","start":"rnb1k1nr/p2p1ppp/3B4/1pbN1N1P/4P1P1/3P1Q2/PqP5/R4KR1 b kq - 1 18"},{"name":"Contact in the center","kind":"Middlegame","key":"quiet","take":"Look for a move that interrupts the queen’s pressure. Attacking her buys time for another central break.","start":"4rk2/p1pq1r1p/1p1pp1p1/n7/P1PPQP1P/2PB2P1/6K1/R3R3 b - h3 0 23"},{"name":"Counterplay on the third rank","kind":"Endgame","key":"rook","take":"Compare defending the g-pawn with knight activity and rook attacks on the opposite wing.","start":"5k2/p1p4R/1pr3p1/n2p4/P2P1PP1/2PB4/6K1/8 b - - 0 31"},{"name":"The open king","kind":"Calculation","key":"force","take":"Count the checks on the seventh rank and look for a way to gain time before Black can use the attack on g2.","start":"1r2k1r1/pbppnp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3RR1K1 w - - 0 20"},{"name":"Checking distance","kind":"Rook ending","key":"passer","take":"Calculate the king route as carefully as the pawn race. Identify which checks the defending rook can give from behind.","start":"5k2/p1p4R/1p6/3p1pP1/P2P1P1K/5r2/8/8 w - - 2 37"},{"name":"Two targets","kind":"Conversion","key":"convert","take":"Compare protecting the passed pawn and switching to the distant pawns. Recalculate the race after each check.","start":"7k/p1R5/1p3KP1/3p4/P2P1r2/8/8/8 w - - 3 44"},{"name":"An exposed diagonal","kind":"King safety","key":"counter","take":"Watch for the black rook entering on the g-file. Look for a way to improve a piece while attacking the queen.","start":"1r2k2r/pbppnp1p/1bn2p2/4P2q/Q7/B1PB1N2/P4PPP/R3R1K1 w k - 0 18"},{"name":"King in the center","kind":"Escaping check","key":"check","take":"Locate the safest available king square, then calculate the checks your knights can use to gain time.","start":"rnb1k1nr/p2p1ppp/3B4/1p1NPN1P/6P1/3P1Q2/P1P5/q4Kb1 w kq - 0 20"},{"name":"Create a second front","kind":"Planning","key":"quiet","take":"Decide whether opening a flank is worth a pawn. Compare central counterplay and the time needed to activate your rooks.","start":"4rk2/p1pq1r1p/1p1pp1p1/n7/P1PPQP2/2PB2P1/6KP/R3R3 w - - 3 23"},{"name":"Checks or restraint","kind":"Endgame","key":"ending","take":"Calculate how your knight and rook can coordinate against the king before the g-pawn becomes dangerous.","start":"5k2/p1p4R/1pr3p1/3p2P1/P1nP1P2/2PB4/6K1/8 b - - 0 32"}];
function calcHint(k){
 return ({guard:'If you move a defender, what can be taken behind it?',loose:'Test every enemy capture after your candidate. Follow the exchanges to the end.',trade:'Compare the automatic recapture with a check, an intermediate capture and a retreat.',danger:'Calculate their strongest check. Can you take the attacker, block, or create a flight square?',check:'Compare king moves with every legal block and capture.',mate:'Find the check that leaves the fewest escapes. Calculate the longest defense.',convert:'Which enemy resource could spoil your advantage? Stop it before collecting material.',passer:'Compare the next pawn advance with a king move. Count the checks available to the defender.',ending:'Calculate the resulting pawn ending before trading. Check king entry squares and spare pawn moves.',fast:'Take the full move budget before choosing. Try to refute your favorite move.',low:'Find a safe fallback quickly. Spend your remaining budget checking forcing replies.',long:'Limit yourself to two candidates. Use the clock to decide when to commit.',save:'Look for an active defense before you yield ground. Check perpetual checks and drawing trades.',rook:'Compare cutting off their king, attacking from behind and giving a check.',develop:'Compare developing with an immediate central break. Test what happens if the opponent ignores your idea.',quiet:'Find their next threat. Compare a useful improving move with an immediate break.',castle:'Which files could open beside your king? Calculate the fastest attack on each wing.',pin:'Look behind the pinned piece. Test whether it can move with check.',fork:'Inspect safe squares that attack multiple targets. Calculate a countercheck.',force:'Calculate checks and captures for both sides before settling on a quiet move.'})[k]||'Compare two candidates. Try to refute each from the other side.'
}
function calcTopic(z,i,r,p,key){
 const m=z.moves[i],reply=r.actual.line[1],q=after(p,m),j=reply&&to(reply);
 if(key==='loose'&&reply&&from(m)!==to(m)&&p.b[j]*p.c>0&&targets(p,from(m)).includes(j)&&!attacked(q,j,p.c))return 'guard';
 if(['mate','danger','check','loose','trade','fork','pin','guard'].includes(key))return key;
 if(r.best.v>155&&r.actual.v<=70)return 'convert';
 if(r.best.v>=-100&&r.best.v<=10&&r.actual.v< -175)return 'save';
 if(z.ph[i]==='Endgame'&&key==='quiet')return 'ending';
 return key
}
function calcValue(v){
 let r=v.z.r[v.i],b=r.best.v,a=r.actual.v;
 if(b< -380||a>350&&!mateScore(b)||mateScore(b)&&b<0||mateScore(a)&&mateScore(b)&&sgn(a)===sgn(b))return 0;
 if(b===MATE-1||r.choices<3)return 0;
 let rich=(r.best.line.length>=7?1.45:r.best.line.length>=5?1:.62)*(r.choices>=15?1.3:1);
 return rich*(1+min(3,v.loss/110))*(r.level===2?1.3:1)*(v.z.ph[v.i]==='Opening'&&v.i<8?.6:1)
}
function calcPlanHTML(list,plan){
 const {level,chosen,graded}=plan;
 let html='<section class="card pad coaching"><div class="between wrapline"><h2 class="sectionhead">Calculation training</h2>'+btn('calcMenu','Advanced studies','btn')+'</div><p><b>'+esc(level.label)+'</b> · '+graded+' decisions reviewed</p><small>Play your own positions against Stockfish. Predict its replies without arrows or evaluations. Quick scans are checked again when you start. A single game is a review lead, not an established pattern.</small>';
 if(!chosen.length)html+='<p>No suitable missed decisions yet. Finish grading or import more games. Forced moves, immediate mates and already lost positions are filtered out.</p>';
 for(let {v,lesson,n,count,pool} of chosen){
  let {z,c,i,id,spent,left}=v,k=lesson.key;
  let label=count>1?'Repeated across '+count+' games':'One game · provisional';
  html+='<article class="task"><b>'+esc(lesson.title)+'</b> · '+plural(n,'position')+'<p>'+label+' · '+esc(z.ph[i])+' · '+esc(timeInfo(z).control)+'</p><small>'+esc(side(c)+' vs '+z.players[-c]+' · move '+moveNo(z,i))+(spent!=null?' · '+timeLabel(spent)+' spent':'')+(left!=null?' · '+timeLabel(left)+' left':'')+'</small><p>'+esc(lesson.tip)+'</p><div class="row wrapline">'+btn('calcPack '+k,'Train '+plural(pool.length,'position'),'btn primary')+btn('discuss '+id+' '+i,'Ask coach','btn')+btn('focus '+id+' '+i,'Review','link')+'</div></article>'
 }
 return html+'</section>'
}
function personalList(){
 return games.flatMap((z,id)=>{const c=who(z,person);return c&&(!profileSide||profileSide===c)?[{z,c,id}]:[]})
}
function calcClose(){
 clearInterval(lab?.timer);lab?.sf?.terminate();lab=null;modal.classList?.remove('labDialog')
}
function calcMenu(){
 halt();calcClose();modal.classList.add('labDialog');
 let list=personalList(),choices=trainingPlan(list,true).chosen;
 dialog('Advanced calculation','<p>Calculate your move and predict the toughest reply. Play three or four decisions against Stockfish, or finish sooner if the game ends. The engine tests your line, including alternatives.</p><h3>From your games</h3>'+
 (!demo&&choices.length?'<div class="labList">'+choices.map(t=>btn('calcPack '+t.lesson.key,'<b>'+esc(t.lesson.title)+'</b><small>'+plural(t.pool.length,'position')+' · '+plural(t.count,'game')+'</small>','labChoice')).join('')+'</div>':'<p>Import and grade your games to unlock training based on your mistakes.</p>')+
 '<h3>Independent studies</h3><small>These are separate from your profile. The opponent responds to the move you actually play.</small><div class="labList">'+calcStudyList.map((s,i)=>btn('calcStudy '+i,'<b>'+esc(s.name)+'</b><small>'+side(position(s.start).c)+' to play · '+esc(s.kind)+'</small>','labChoice')).join('')+'</div>');
 modal.scrollTop=0
}
function calcPack(key){
 const group=trainingPlan(personalList(),true).chosen.find(x=>x.lesson.key===key);
 if(!group)return calcMenu();
 calcStart(group.pool.map(v=>({...v,key,checkMiss:true})))
}
function calcGame(id,i){
 const z=games[id],r=z?.r?.[i];if(!z||!z.moves[i])return calcMenu();
 let p=replayTo(z,i),key=r?calcTopic(z,i,r,p,motif(z,i,r,p)):'review';
 calcStart([{z,id,i,key,c:p.c,...timeFlags(z,i)}])
}
function calcStudy(i){
 let s=calcStudyList[i];if(!s)return calcMenu();
 const p=position(s.start);
 calcStart([{z:{start:s.start,moves:[]},i:0,key:s.key,c:p.c,study:s,index:i}])
}
function labLine(p,entry,n=7){return formatLine(lineInfo(p,entry.line.slice(0,n)))}
function labName(p,m){return san(p,m,legal(p))}
function labPosition(d){if(d.fail&&d.reviewPly){let p=d.p;for(let m of d.fail.actual.line.slice(0,d.reviewPly))p=after(p,m);return p}return d.pending?after(d.p,d.pending):d.p}
function labGoal(d){
 if(d.turn)return 0;const sec=d.v.pace,clock=d.v.before;
 if(!sec||!clock)return 0;
 return max(1,Math.round(min(clock,sec*(d.v.key==='fast'?1.6:d.v.key==='low'?.7:1))))
}
function labTick(){
 const x=$('labClock');if(!x||!lab)return;
 const elapsed=lab.elapsed+(lab.playSince?(Date.now()-lab.playSince)/1000:0),target=labGoal(lab);
 x.textContent=Math.floor(elapsed)+'s thinking'+(target?' · '+target+'s first move target':'');
}
function labPause(d){if(d.playSince)d.elapsed+=(Date.now()-d.playSince)/1000;d.playSince=0}
function labFail(d){
 if(lab!==d)return;
 d.busy=false;d.error=true;labPause(d);d.msg='Stockfish could not finish this search. Retry to start a new engine session. Your imported game is unchanged.';labRender()
}
async function calcStart(pack,index=0){
 halt();calcClose();modal.classList.add('labDialog');
 const v=pack[index],{z,i,c,study}=v;
 const d=lab={pack,index,v,c,p:replayTo(z,i),hist:{start:z.start,moves:z.moves.slice(0,i)},sel:null,turn:0,match:0,pred:0,mistakes:0,elapsed:0,pending:0,busy:true,log:[],msg:'Checking the position with Stockfish…',target:study||eloOf(z,c)>=2000?4:3};
 labRender();modal.scrollTop=0;
 try{
  d.sf=fishSession();
  if(!study){
   const r=await d.sf.analyze(z,i,z.moves[i],2);if(lab!==d)return;
   d.original=r;z.r[i]=r;persist();
   if(v.checkMiss&&(r.best.line[0]===z.moves[i]||lossOf(r)<40||!calcValue({...v,loss:lossOf(r)})||(!['fast','long','low'].includes(v.key)&&calcTopic(z,i,r,d.p,motif(z,i,r,d.p))!==v.key))){
    d.skip=true;d.busy=false;d.msg='Deeper search changed the assessment. This position no longer supports the suggested weakness, so it won’t count against you.';if(page==='profile')profileData();labRender();return
   }
  }
  d.busy=false;d.msg='';d.playSince=Date.now();d.timer=setInterval(labTick,500);labRender()
 }catch{labFail(d)}
}
function labBoard(d){
 let p=labPosition(d),html='',ls=legal(p),last=d.reviewPly?d.fail.actual.line[d.reviewPly-1]:d.pending||d.last;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){
  let j=d.c>0?(7-r)*16+f:r*16+7-f,x=p.b[j],s=sq(j);
  const cls='labSq'+((r+f)%2?' shade':'')+(j===d.sel?' selected':last&&(from(last)===j||to(last)===j)?' recent':'')+(d.sel!=null&&ls.some(m=>from(m)===d.sel&&to(m)===j)?(x?' ring':' valid'):'');
  html+=btn('labSq '+j,(x?pieceArt(x):'')+(!f?'<em>'+s[1]+'</em>':'')+(r===7?'<i>'+s[0]+'</i>':''),cls,'aria-label="'+s+' '+(x?side(sgn(x))+' '+NAME[abs(x)]:'empty')+'" '+(d.busy||d.end||d.skip||d.error||d.fail?'disabled':''))
 }
 return '<div class="labBoard">'+html+'</div>'
}
function labRender(){
 let d=lab,{v}=d,{z,c,i,study}=v,done=d.end||d.skip||d.error,p=labPosition(d);
 const top=study?study.name:side(c)+' vs '+z.players[-c]+' · move '+moveNo(z,i);
 let prompt=d.end?d.end:d.error?'Engine paused':d.skip?'Position set aside':d.busy?'Stockfish is checking…':d.fail?'Your line has a problem':d.pending?'Predict '+side(-c)+'’s reply':side(c)+' to move';
 let note=d.pending?'Play the strongest reply for your opponent on the board. Stockfish will check both moves.':d.turn?'Find the continuation against the engine’s defense.':'Consider two candidates before you move. You’ll also play the response you expect.';
 let info='<div class="labMeta">'+(study?'Study '+(v.index+1):'Position '+(d.index+1)+' of '+d.pack.length)+' · '+d.turn+' of '+d.target+' decisions</div><h3>'+esc(prompt)+'</h3>';
 if(!done&&!d.fail&&!d.busy)info+='<p>'+note+'</p>';
 if(d.promo)info+='<div class="row wrapline">'+d.promo.map(m=>btn('labProm '+m,NAME[prom(m)])).join('')+'</div>';
 if(d.msg)info+='<div class="labNote" role="status">'+esc(d.msg)+'</div>';
 if(d.fail||d.end){
  info+='<p>'+plural(d.match,'sound decision')+' · '+plural(d.mistakes,'missed move')+' · '+d.pred+' correct predictions</p>';
  if(d.turnTimes?.length&&v.spent!=null)info+='<p>First decision took '+d.turnTimes[0]+'s here and '+timeLabel(v.spent)+' in the game.</p>';
  if(d.original){
   const root=replayTo(z,i),a=d.original;
   info+='<details open><summary>Original decision · '+esc(notation(z,i))+'</summary><p>'+esc(labLine(root,a.actual))+' ('+fmt(a.actual.v)+')</p><p>Engine alternative · '+esc(labLine(root,a.best))+' ('+fmt(a.best.v)+')</p><p>'+esc(reasonLine(root,a.actual,true))+'</p></details>'
  }
 }
 if(!d.busy&&!done&&!d.fail)info+='<div class="row wrapline">'+(d.pending?btn('labUndo','Change my move')+btn('labPass','Let engine reply','link'):btn('labHint','Hint','link'))+'</div>';
 if(d.fail){
  const n=d.reviewPly||0,seq=d.fail.actual.line;
  info+='<div class="labReplay"><b>Test your line</b><p>'+esc(formatLine(lineInfo(d.p,seq.slice(0,n)))||'Starting position')+'</p><div class="row wrapline">'+btn('labPrev','← Back','btn',n?'':'disabled')+btn('labForward','Step through →','btn',n<seq.length?'':'disabled')+'<small>'+n+' / '+seq.length+'</small></div></div>'
 }
 if(d.fail)info+='<div class="row wrapline">'+btn('labAgain','Retry decision','btn primary')+btn('labBest','Play engine line','btn')+'</div>';
 if(done){
  if(d.index+1<d.pack.length)info+=btn('labNext','Next position →','btn primary');
  else if(study)info+=btn('calcStudy '+((v.index+1)%calcStudyList.length),'Next study →','btn primary');
  if(d.skip&&!d.pack[d.index+1])info+=btn('calcMenu','Choose another exercise','btn primary');if(!d.skip)info+=btn('labRestart','Restart','btn')
 }
 info+='<div class="labHistory">'+d.log.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>';
 info+='<small>Stockfish 19 Lite · scores from the mover’s side. Limited searches can change. Predictions and your moves are checked separately.</small>';
 dialog(esc(top),'<div class="labGrid"><div>'+labBoard(d)+'<div class="between"><small id="labClock"></small>'+btn('calcMenu','All studies','link')+'</div></div><div class="labInfo">'+info+'</div></div>');labTick()
}
function labPick(j){
 const d=lab;if(!d||d.busy||d.end||d.error||d.skip||d.fail)return;
 let p=labPosition(d),ls=legal(p),ms=ls.filter(m=>from(m)===d.sel&&to(m)===j);d.promo=null;
 if(ms.length>1){d.promo=ms;return labRender()}
 if(ms.length)return labChoose(ms[0]);
 d.sel=d.sel!==j&&ls.some(m=>from(m)===j)?j:null;labRender()
}
function labChoose(m){
 const d=lab;d.sel=null;d.promo=null;
 if(d.pending)return labGrade(m);
 d.pending=m;labPause(d);d.msg='';
 if(!legal(labPosition(d)).length||insufficient(labPosition(d)))return labGrade();
 labRender()
}
function labSound(r,threshold){
 const a=r.actual.v,b=r.best.v;
 if(r.actual.line[0]===r.best.line[0])return true;
 if(mateScore(b)&&b>0)return mateScore(a)&&a>0;
 if(mateScore(a)&&a<0)return false;
 return lossOf(r)<=threshold
}
async function labGrade(predicted){
 const d=lab;if(!d||d.busy||!d.pending)return;
 const p=d.p,m=d.pending,q=after(p,m),count=d.hist.moves.length,limit=d.target===4?32:46;
 d.busy=true;d.msg='';d.sel=null;labRender();
 try{
  const r=await d.sf.analyze(d.hist,count,m,2);if(lab!==d)return;
  let a=null,reply=r.actual.line[1],desc='';
  if(legal(q).length&&!insufficient(q)){
   let hist={start:d.hist.start,moves:[...d.hist.moves,m]};
   a=await d.sf.analyze(hist,count+1,predicted||reply||legal(q)[0],2);if(lab!==d)return;
   reply=a.best.line[0];
   desc=predicted?(labSound(a,limit)?'Good forecast. ':'Stronger resistance available. ' )+'You expected '+labName(q,predicted)+' ('+fmt(a.actual.v)+'). ':'';
   desc+='Stockfish chose '+labName(q,reply)+' ('+fmt(a.best.v)+' for '+side(q.c)+').'
  }else reply=null;
  d.busy=false;d.pending=0;d.turnTimes??=[];if(d.turnTimes[d.turn]==null)d.turnTimes[d.turn]=Math.round(d.elapsed);
  if(predicted&&a&&labSound(a,limit))d.pred++;
  if(!labSound(r,limit)){
   d.mistakes++;d.fail=r;
   d.msg=labName(p,m)+' scores '+fmt(r.actual.v)+' versus '+fmt(r.best.v)+' for '+labName(p,r.best.line[0])+'. '+desc+' '+reasonLine(p,r.actual,true)+' Compare '+labLine(p,r.best)+'.';
   labRender();return
  }
  d.match++;
  labAdvance(d,m,reply,desc,r)
 }catch{labFail(d)}
}
function labAdvance(d,m,reply,msg,r){
 const p=d.p;d.turn++;d.hist.moves.push(m);d.p=after(p,m);d.last=m;
 if(reply){d.hist.moves.push(reply);d.last=reply;d.p=after(d.p,reply)}
 d.log.unshift(label(p)+labName(p,m)+' '+(reply?labName(after(p,m),reply):'')+' · '+fmt(r.actual.v));
 d.msg=msg;d.sel=null;d.fail=null;
 if(!legal(d.p).length)d.end=inCheck(d.p)?side(-d.p.c)+' wins by checkmate':'Stalemate';
 else if(insufficient(d.p))d.end='Draw by insufficient material';
 else if(replay(d.hist).filter(z=>repKey(z)===repKey(d.p)).length>=3)d.end='Threefold repetition available';
 else if(d.turn>=d.target)d.end='Line complete';
 if(d.end){
  if(!d.msg)d.msg=d.log[0];
  d.msg+=' '+calcHint(d.v.key);
  if(d.v.study)d.msg+=' '+d.v.study.take;
  else if(d.v.id!=null)try{localStorage.setItem('tempo.trained.'+repKey(replayTo(d.v.z,d.v.i)),String(Date.now()))}catch{}
  clearInterval(d.timer)
 }else{d.elapsed=0;d.playSince=Date.now()}
 labRender()
}
function labAction(a,b,c){
 if(a==='calcMenu')return calcMenu();
 if(a==='calcPack')return calcPack(b);
 if(a==='calcStudy')return calcStudy(+b);
 if(a==='calcGame')return calcGame(+b,+c);
 const d=lab;if(!d||d.busy)return;
 if(a==='labSq')return labPick(+b);
 if(a==='labProm'&&d.promo?.includes(+b))return labChoose(+b);
 if(a==='labHint')d.msg=calcHint(d.v.key);
 if(d.fail&&a==='labPrev')d.reviewPly=max(0,(d.reviewPly||0)-1);
 if(d.fail&&a==='labForward')d.reviewPly=min(d.fail.actual.line.length,(d.reviewPly||0)+1);
 if(a==='labPass'){d.promo=null;return labGrade()}
 if(a==='labUndo'||a==='labAgain'){d.reviewPly=0;d.promo=null;d.fail=null;d.msg='';d.pending=0;d.sel=null;d.playSince=Date.now()}
 if(a==='labNext'||a==='labRestart')return calcStart(d.pack,d.index+Number(a==='labNext'));
 if(a==='labBest'&&d.fail){const r=d.fail;d.reviewPly=0;return labAdvance(d,r.best.line[0],r.best.line[1],'Engine demonstration. Continue the line yourself.',{actual:r.best})}
 labRender()
}
