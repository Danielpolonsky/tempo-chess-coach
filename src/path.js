const courses={
 mate:['Finish a mating attack',[26,39,68,79],'List every check. Cross off the ones that leave a flight square.','Calculate every legal defense, including blocks and captures. Prove the mate against the longest defense.'],
 danger:['Keep the king alive',[22,37,271,275],'Find the check that ends the game. Give your king a flight square or take away the check.','Calculate the opponent’s mating net first. Compare a flight square, an exchange of attackers and a forcing counterthreat.'],
 check:['Find a safe reply to check',[21,24,273,276],'Try taking the checking piece, blocking the line or moving your king.','Which defense improves a piece with tempo? Include counterchecks, then calculate the strongest continuation.'],
 loose:['Spot an undefended piece',[30,43,278,285],'Point to everything they can take in one move. Name the defender before moving.','Track which defender is tied to a second task. Test whether your counterplay compensates for the loss.'],
 trade:['Calculate the full exchange',[28,29,154,284],'Count captures on the target square in order. What is left after the last one?','Interrupt the recapture sequence with every forcing move. Recalculate the resulting material and piece activity.'],
 fork:['See two targets',[41,44,50,240],'Find a square that attacks two pieces at once. Can the more valuable one escape with check?','Test the double attack against a forcing counterattack. Identify which target actually falls.'],
 pin:['Use a restricted defender',[19,54,205,277],'Look along every rook and bishop line. What is behind the first piece?','Calculate whether the pinned piece can move with tempo or whether the pin can be transferred to another target.'],
 force:['Check before committing',[26,27,239,300],'Find a check or capture before choosing a quiet move. What can they play next?','Compare the forcing move against the best quiet alternative. Locate the first move where the opponent regains the initiative.'],
 develop:['Get pieces into play',[151,153,158,160],'Which minor piece has not moved? Develop it toward the center without leaving a piece loose.','Count development tempi and test opening the center before either king is safe.'],
 castle:['Choose a safe king position',[16,155,170,268],'Can you castle legally? Check the path and the destination before choosing a side.','Compare castling with leaving the king in the center for one more tempo. Test the fastest pawn break.'],
 passer:['Calculate the pawn race',[81,86,94,281],'Count how many turns each pawn needs. Can the king reach the promotion square?','Calculate the race all the way to promotion. Include reserve tempi, checks and forcing exchanges.'],
 rook:['Activate the rook',[18,256,258,279],'Find an open file. Can your rook reach it safely?','Compare activity with passive defense. Test an entry square against the strongest check or file contest.'],
 ending:['Activate the king',[83,84,238,282],'Find a safe square closer to the action. Which pawn needs the king?','Calculate the trade into the pawn ending before accepting it. Check opposition and the reserve tempo.'],
 save:['Hold a difficult position',[25,85,279,316],'Name the threat and find a move that stops it without losing another piece.','Test a forcing resource against passive defense. Identify the exchange or blockade that changes the evaluation.'],
 convert:['Turn an edge into a win',[10,29,234,289],'When ahead, check what they can take before you chase another pawn.','Find the most active enemy piece. Compare trading it with restricting it, then verify the ending.'],
 quiet:['Find a useful quiet move',[30,153,251,312],'Find the least useful piece. Check its destination for danger before improving it.','Compare the worst-placed piece with the opponent’s strongest plan. Can one move improve yours and restrict theirs?'],
 fast:['Break the reflex move',[28,154,310,315],'Before clicking, name one reply that would hurt. Practice five turns with that pause.','Build a decision trigger. When the pawn structure or contact between pieces changes, stop and calculate one extra reply.'],
 low:['Protect the last seconds',[25,301,303,304],'Find one safe move as soon as your turn starts. Keep it ready while you look for a better one.','Compare the clock at the critical turn with the longest earlier investment. Decide which line deserved those seconds.'],
 long:['Spend time where it matters',[151,301,311,319],'Name two safe choices and choose one before half the available time is gone.','Write down the exact uncertainty that justified the long think. Recalculate with half the time and compare decisions.'],
 review:['Reconstruct the turning point',[27,311,314,317],'Play the position from the opponent’s side. Find the first dangerous reply.','Analyze both sides without an evaluation. Write one sentence explaining where the assessment changes.']
};
const openingTracks=[[/Italian|Giuoco/,161,162],[/Ruy Lopez|Spanish/,164,165],[/Sicilian/,171,172],[/Caro.Kann/,177,178],[/French/,175,176],[/Scotch/,166,166],[/London/,188,188],[/Queen.s Gambit/,181,183],[/King.s Indian/,194,194],[/English/,198,198],[/King.s Gambit/,170,170],[/Scandinavian/,179,179],[/Nimzo/,191,192],[/Slav/,186,187],[/Petro/,168,168]];
function eloOf(z,c){let n=Number(z.h[side(c)+'Elo']);return n>0&&n<5000?n:null}
function skill(list){
 let rates=list.map(v=>eloOf(v.z,v.c)).filter(Boolean).sort((a,b)=>a-b),rating=rates.length?rates[Math.floor(rates.length/2)]:null;
 let tier=rating==null?1:rating<700?0:rating<1300?1:rating<1850?2:3;
 return {tier,rating,label:rating?['Foundations','Developing','Club','Advanced'][tier]+' · '+rating+' median rating':'Unrated · based on positions'}
}
let insightCache=new WeakMap();
function motif(z,i,r,p){
 if(insightCache.has(r))return insightCache.get(r);
 let m=z.moves[i],b=r.best.line[0],reply=r.actual.line[1],q=after(p,m),y=after(p,b),f=features(p,y,b),hit=reply&&abs(taken(q,reply));
 let key=mateScore(r.best.v)&&r.best.v>0||grade(r)==='Missed mate'?'mate':r.actual.v<0&&mateScore(r.actual.v)?'danger':
 inCheck(p)?'check':hit>=2&&(!canRetake(after(q,reply),to(reply))||to(reply)!==to(m)&&!taken(p,m))?'loose':
 f.hits.filter(t=>abs(y.b[t])>1).length+Number(f.check)>=2?'fork':
 relations(y,p.c).some(l=>l.i===to(b))?'pin':
 b&flagOO?'castle':z.ph[i]==='Endgame'&&(f.push||prom(b)||abs(p.b[from(b)])===1)?'passer':
 taken(p,m)&&reply&&taken(q,reply)||taken(p,b)&&r.best.line[1]&&taken(y,r.best.line[1])?'trade':
 f.check||f.cap?'force':f.dev?'develop':abs(p.b[from(b)])===4?'rook':z.ph[i]==='Endgame'?'ending':
 r.best.v>140&&r.actual.v<=100?'convert':r.best.v< -70?'save':z.ph[i]==='Opening'?'develop':'quiet';
 insightCache.set(r,key);return key
}
function lessonFor(key,v,level){
 let [title,choices,easy,hard]=courses[key],n=choices[level.tier],z=v?.z;
 if(z&&key==='develop'&&level.tier>=2){
  let op=openingTracks.find(x=>x[0].test(z.opening));if(op)n=op[level.tier-1]
 }
 if(key==='low'&&z&&!timeInfo(z).inc&&n===303)n=311;
 let tip=level.tier>=2?hard:easy;
 if(level.tier===0)tip+=' Start with just your move and their reply.';
 if(v&&['fast','low','long'].includes(key)){
  const {before,spent,pace}=timeFlags(z,v.i);
  if(spent!=null&&pace>0&&before!=null)tip+=' Replay with '+timeLabel(Math.max(.5,Math.min(before,pace*(key==='fast'?1.5:1))))+' on a timer, then try again without a clock.'
 }
 if(level.tier===3&&z)return {key,advanced:true,id:v.id??games.indexOf(z),i:v.i,title:calcThemes[key],tip:calcHint(key)};
 return {key,n,title,tip}
}
function lessonLink(item){
 if(item.advanced)return '<p>'+esc(item.tip)+'</p>'+btn('calcGame '+item.id+' '+item.i,'Calculate against Stockfish','btn primary');
 const root='lessons.html#'+String(item.n).padStart(3,'0')+'-';
 return '<p>'+esc(item.tip)+'</p><div class="drillLinks"><a href="'+root+'B" target="_blank" rel="noopener">Start lesson '+item.n+' · '+esc(lessonNames[item.n-1])+'</a><a href="'+root+'D" target="_blank" rel="noopener">Challenge</a><a href="'+root+'F" target="_blank" rel="noopener">Final check</a></div>'
}
function focusedLesson(z,c,i,key){
 let v={z,c,i},lv=skill([v]);if(!key)key=motif(z,i,z.r[i],replayTo(z,i));
 if(lv.tier===3&&z.r?.[i]&&!['long','fast','low'].includes(key)){
 const theme=calcTopic(z,i,z.r[i],replayTo(z,i),key);return '<b>'+esc(calcThemes[theme])+'</b>'+lessonLink({advanced:true,id:games.indexOf(z),i,tip:calcHint(theme)})
 }
 let l=lessonFor(key,v,lv);return '<b>'+esc(l.title)+'</b>'+lessonLink(l)
}
function replayTo(z,i){let p=position(z.start);for(let j=0;j<i;j++)make(p,z.moves[j]);return p}
function trainingPlan(list,advanced=false){
 const level=skill(list),buckets=new Map(),threshold=[135,95,65,40][level.tier];let bestExample,graded=0;
 advanced=advanced||level.tier===3;
 function add(k,v,w){
  if(!buckets.has(k))buckets.set(k,{key:k,items:[],weight:0,ids:new Set()});
  let a=buckets.get(k);a.items.push(v);a.weight+=w+(a.ids.has(v.id)?0:1.5);a.ids.add(v.id)
 }
 for(let {z,c,id} of list){
  if(!z.r?.length)continue;
  let p;
  for(let i=0;i<z.moves.length;i++){
   let r=z.r[i];
   if(mover(z,i)===c&&r&&r.choices!==1&&grade(r)!=='Forced loss'){
    graded++;let loss=lossOf(r),v={z,c,id,i,loss,...timeFlags(z,i)};
    if(!bestExample||loss>bestExample.loss)bestExample=v;
    if((loss>=threshold||largeMiss(r))&&r.best.line[0]!==z.moves[i]){
     let k=insightCache.get(r)||motif(z,i,r,replayTo(z,i)),w=Math.min(4,loss/100)+1;
     if(advanced){
      w=calcValue(v);if(!w)continue;
      k=calcTopic(z,i,r,replayTo(z,i),k);
      if(v.fast||v.low||v.long)w*=1.15;
     }
     if(level.tier===0&&['danger','mate','loose','trade'].includes(k))w*=1.8;
     if(r.actual.v< -500&&r.best.v< -400)w*=.38;
     add(k,v,w);
     if(v.fast||v.low||v.long)add(v.fast?'fast':v.low?'low':'long',v,w*.65)
    }
   }

  }
 }
 let chosen=[],used=new Set(),timed=false;
 const rankGroup=a=>advanced?a.weight/Math.sqrt(a.items.length)*(1+Math.min(4,a.ids.size-1)*.5):a.weight;
 for(let a of [...buckets.values()].sort((a,b)=>rankGroup(b)-rankGroup(a))){
  if(advanced){
   const entries=[],seen=new Set();
   for(const v of a.items.sort((a,b)=>calcValue(b)-calcValue(a))){
    let signature=repKey(replayTo(v.z,v.i));if(seen.has(signature)||used.has(v.id+'-'+v.i))continue;
    seen.add(signature);
    try{v.trained=+localStorage.getItem('tempo.trained.'+signature)||0}catch{}
    entries.push(v);if(entries.length===48)break
   }
   entries.sort((a,b)=>(a.trained||0)-(b.trained||0));
   entries.length=Math.min(12,entries.length);let v=entries[0];if(!v)continue;
   if(['fast','low','long'].includes(a.key)&&a.ids.size===1)continue;
   let lesson={title:calcThemes[a.key],key:a.key,advanced:true,tip:calcHint(a.key),id:v.id,i:v.i};
   chosen.push({lesson,v,pool:entries,n:a.items.length,count:a.ids.size});used.add(v.id+'-'+v.i);
   if(chosen.length===4)break;
   continue
  }
  let clock=['fast','low','long'].includes(a.key);if(clock&&timed)continue;
  a.items.sort((a,b)=>b.loss-a.loss);
  let v=a.items.find(x=>!used.has(x.id+'-'+x.i));if(!v)continue;
  let lesson=lessonFor(a.key,v,level);if(chosen.some(x=>x.lesson.n===lesson.n))continue;
  chosen.push({lesson,v,n:a.items.length,count:a.ids.size});used.add(v.id+'-'+v.i);if(clock)timed=true;
  if(chosen.length===3)break
 }
 if(!advanced&&!chosen.length&&bestExample)chosen.push({lesson:lessonFor('review',bestExample,level),v:bestExample,n:1,count:1});
 return {level,chosen,graded,threshold}
}
function practiceHTML(list){
 let plan=trainingPlan(list),{level,chosen,graded,threshold}=plan;if(level.tier===3)return calcPlanHTML(list,plan);
 return '<section class="card pad coaching"><div class="between wrapline"><h2 class="sectionhead">Your practice plan</h2><a href="lessons.html" target="_blank" rel="noopener">All 320 lessons</a></div><p><b>'+level.label+'</b> · '+graded+' decisions reviewed</p><small>Ranked by repeated themes, game count and evaluation loss. We also check slips of '+(threshold/100).toFixed(2)+' pawns or more at this level. Grades can change after deeper searches.</small>'+
 (chosen.map(({lesson,v,n,count},i)=>{
  let {z,c,id,i:j,spent,left,fast,low,long}=v,r=z.r[j],tag=id+' '+j;
  let note=fast?'quick decision with time left':low?'low on time':long?'long think':'';
  return '<article class="task"><b>'+(i+1)+' · '+esc(lesson.title)+'</b> <small>'+plural(n,'position')+' in '+plural(count,'game')+'</small><p>'+esc(side(c)+' vs '+z.players[-c]+' · '+z.opening+' · move '+moveNo(z,j))+'</p><small>'+esc(timeInfo(z).control)+(spent!=null?' · '+timeLabel(spent)+' spent':'')+(left!=null?' · '+timeLabel(left)+' left':'')+(note?' · '+note:'')+' · '+grade(r)+'</small>'+lessonLink(lesson)+'<div class="row wrapline">'+btn('study '+tag,'Solve your position','btn primary')+btn('discuss '+tag,'Ask about this move','btn')+btn('focus '+tag,'Deep review','link')+'</div></article>'
 }).join('')||'<p>Review moves to build drills from the player’s own positions.</p>')+'</section>'
}
