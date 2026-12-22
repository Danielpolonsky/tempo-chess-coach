function largeMiss(r){return r&&r.choices!==1&&(lossOf(r)>=110||grade(r)==='Missed mate')}
function theme(z,i,r){
 return grade(r)==='Missed mate'?'Missed checkmate':mateScore(r.actual.v)&&r.actual.v<0?'Allowed checkmate':
 r.actual.line[1]&&to(r.actual.line[1])===to(z.moves[i])?'Immediate capture on the landing square':
 i&&z.sans[i-1].includes('+')?'Responding to check':z.sans[i].includes('x')?'Choice of capture':
 z.ph[i]==='Opening'?'Opening decisions':z.ph[i]==='Endgame'?'Endgame decisions':'Other middlegame decisions'
}
function clockText(z,i){
 let {control,base,inc}=timeInfo(z),{before,spent,left,low,long,fast,pace}=timeFlags(z,i),r=z.r?.[i];
 let reason='',miss=largeMiss(r);
 if(fast&&miss)reason='A quick decision with time in reserve. Try taking '+timeLabel(Math.min(before*.12,pace))+' here. Which forcing reply would you check first?';
 else if(low)reason='Low on time before this move. Find a safe fallback first.'+(inc?' Aim to use under '+inc+'s on routine replies.':' Avoid a long calculation unless the position demands it.');
 else if(long)reason='This took '+pct(spent,before)+' of the remaining clock. '+(miss?'Did you compare a second candidate or keep calculating the same line?':'Identify the threat that justified the extra time.');
 else if(miss&&spent!=null)reason='Reconstruct the decision. What did you expect in reply? Compare that with the continuation below.';
 if(!reason&&left==null&&spent==null)return '';
 return '<div class="tempoNote"><b>'+esc(control)+'</b> · '+(spent!=null?timeLabel(spent)+' spent':'Time spent unknown')+(left!=null?' · '+timeLabel(left)+' left':'')+(reason?'<p>'+reason+'</p>':'')+'</div>'
}
function clockReview(list){
 let rows=new Map(),total=0,timed=0,slow=[],rush=[],low=[],early=[],patterns=new Map(),groups=new Map(),timeouts=0;
 const add=(map,label)=>{if(!map.has(label))map.set(label,{n:0,bad:0,best:0,games:0,timed:0,seconds:0,low:0,lowBad:0,fast:0,fastBad:0});return map.get(label)};
 for(const {z,c,id} of list){
  let t=timeInfo(z),row=add(rows,t.control);row.games++;
  if(outcome(z,c)==='Loss'&&/timed out|won on time|lost on time/i.test(z.h.Termination||''))timeouts++;
  for(let i=0;i<z.moves.length;i++){
   if(mover(z,i)!==c)continue;
   let f=timeFlags(z,i),r=z.r?.[i],v={id,i,z,c,...f};total++;
   if(f.spent!=null){row.timed++;timed++;row.seconds+=f.spent;if(f.long)slow.push(v)}
   if(t.base&&moveNo(z,i)===10&&z.start===START&&f.left!=null&&f.left<t.base*2/3)early.push(v);
   if(!r||r.choices===1||grade(r)==='Forced loss')continue;
   let bad=largeMiss(r),best=r.best.line[0]===r.actual.line[0];
   let kind=i&&z.sans[i-1].includes('+')?'Facing check':z.sans[i].includes('x')?'Captures':z.sans[i].includes('+')?'Checks':'Quiet moves';
   for(let b of [row,add(groups,z.ph[i]),add(groups,kind)]){
    b.n++;if(bad)b.bad++;if(best)b.best++;
   }
   if(f.fast){row.fast++;if(bad){row.fastBad++;rush.push(v)}}
   if(f.low){row.low++;if(bad){row.lowBad++;low.push(v)}}
   if(bad){let key=theme(z,i,r);if(!patterns.has(key))patterns.set(key,[]);patterns.get(key).push({...v,loss:lossOf(r)})}
  }
 }
 const sorted=[...patterns].sort((a,b)=>b[1].length-a[1].length);
 for(let [,arr] of sorted)arr.sort((a,b)=>b.loss-a.loss);
 slow.sort((a,b)=>b.spent/b.before-a.spent/a.before);
 let key=rush.length?'Quick misses':early.length?'Early time investment':low.length||timeouts?list.every(({z})=>timeInfo(z).inc>0)?'Clock pressure':'Reserve management':slow.length?'Long thinks':null;
 return {rows,total,timed,slow,rush,low,early,patterns:sorted,groups,timeouts,key}
}
function jumpEvidence(v,deep=false){
 let {id,i,z,c}=v;
 return btn((deep?'focus ':'study ')+id+' '+i,'<b>'+esc(notation(z,i))+'</b> · '+esc(z.players[-c])+(v.spent!=null?' · '+timeLabel(v.spent):'')+(deep?' · Analyze':' · Retry'),'evidence')
}
function reportClock(z,c,id){
 const a=clockReview([{z,c,id}]),t=timeInfo(z);
 let items=[...a.rush,...a.low,...a.slow,...a.early].filter((v,j,all)=>all.findIndex(y=>y.i===v.i)===j).slice(0,3);
 return '<section class="timebox"><h3>Clock review · '+esc(t.control)+'</h3>'+(a.timed?
 '<p>'+a.timed+' of '+a.total+' turns timed. '+a.rush.length+' quick misses with time in reserve. '+a.low.length+' large misses under pressure.</p>'+items.map(v=>jumpEvidence(v,true)).join('')+(a.key?focusedLesson(z,c,items[0]?.i??0,a.key==='Quick misses'?'fast':a.key==='Long thinks'||a.key==='Early time investment'?'long':'low'):''):
 '<p>No reliable move durations in this game. Clock advice is unavailable.</p>')+
 '<div class="gap">'+btn('deepgame','Deep review · all '+side(c)+' moves','btn primary')+'</div></section>'
}
function coachingPlan(matches){
 let a=clockReview(matches),all=[...a.groups].filter(([,v])=>v.n>=5),good=all.filter(([,v])=>v.best>0&&v.bad/v.n<.2).sort(([,x],[,y])=>(y.best-y.bad)/(y.n+6)-(x.best-x.bad)/(x.n+6))[0];
 let weak=all.filter(([,v])=>v.bad).sort(([,x],[,y])=>y.bad/(y.n+6)-x.bad/(x.n+6))[0];
 const evidence=(bucket,ok)=>bucket?'<h3>'+esc(bucket[0])+'</h3><p>'+bucket[1].best+' first choices and '+bucket[1].bad+' large misses in '+bucket[1].n+' decisions ('+pct(bucket[1].bad,bucket[1].n)+' missed).</p>':'<p>'+(ok?'Waiting for a clear strength across at least five decisions.':'No recurring weak area established in the graded moves yet.')+'</p>';
 const rows=[...a.rows].map(([label,b])=>'<div class="controlrow"><b>'+esc(label)+' · '+plural(b.games,'game')+'</b><span>'+(b.timed?timeLabel(b.seconds/b.timed)+' avg':'No durations')+'</span><span>'+(b.n?b.bad+'/'+b.n+' large misses':'Awaiting grades')+'</span><span>'+(b.fast?b.fastBad+'/'+b.fast+' quick':'— quick')+'</span><span>'+(b.low?b.lowBad+'/'+b.low+' low on time':'— low on time')+'</span></div>').join('');
 return '<section class="card pad coaching"><div class="between wrapline"><h2 class="sectionhead">Coach’s assessment</h2><small>'+(batch?'Updating as games finish':'Based on graded decisions')+'</small></div><div class="duo"><div><b class="eyebrow">Strength to build on</b>'+evidence(good,true)+'</div><div><b class="eyebrow">Area to review</b>'+evidence(weak,false)+'</div></div><small>Compared within this sample. Forced moves and forced losses are excluded. Quick grades can change after deeper search.</small>'+
 '<h3>Time control breakdown</h3>'+rows+'<p>'+a.timed+' of '+a.total+' moves timed · '+a.timeouts+' recorded losses on time.'+(a.early.length?' In '+a.early.length+' games less than two thirds of the original clock remained after move 10.':'')+'</p>'+
 '<details><summary>How to read these numbers</summary><p>Fractions count large misses among graded decisions in each group. A large miss costs at least 1.1 pawns by the local search or misses mate. We estimate time from consecutive same-color readings plus the increment, or use recorded elapsed time. Missing intervals stay unknown. Online lag and premoves can affect readings.</p><p>A typical move budget is the starting time divided by 40 plus increment. Quick means at most 22% of that budget (up to 3s), with over 30% of the clock and five increments left, after move two. Low means starting the turn with at most 10% of the initial clock, three increments or three seconds, whichever is largest. Long thinks take at least 2.5 budgets and 16% of the remaining clock. These are review prompts, not evidence of what the player thought.</p></details></section>'+
 practiceHTML(matches)
}
function deepGame(){
 stopJobs();let seq=g.moves.map((_,i)=>i).filter(i=>mover(g,i)===view&&g.r[i]?.level!==2);
 if(!seq.length)return toast('All moves for this side have a deep review.');
 seq.sort((i,j)=>(g.r[j]?lossOf(g.r[j]):0)-(g.r[i]?lossOf(g.r[i]):0));
 queue.push({id:gameID,level:2,seq});runNext();toast('Deep review started. Stay on this game while it runs.')
}
function decisionReview(z,c){
 let turns=z.moves.map((m,i)=>i).filter(i=>mover(z,i)===c&&z.r?.[i]&&z.r[i].choices!==1&&grade(z.r[i])!=='Forced loss');
 let misses=turns.filter(i=>largeMiss(z.r[i])).sort((a,b)=>lossOf(z.r[b])-lossOf(z.r[a]));
 let found=turns.filter(i=>z.r[i].best.line[0]===z.moves[i]&&z.r[i].choices>1);
 let out='<section class="timebox"><h3>Decision review</h3>';
 if(!turns.length)return out+'<p>Waiting for graded choices. Forced moves are excluded.</p></section>';
 let best=found.find(i=>z.sans[i].includes('+')||z.sans[i].includes('#')||z.sans[i-1]?.includes('+'))??found[0];
 if(best!=null)out+='<p><b>Keep doing this</b> · '+found.length+' of '+turns.length+' choices matched the first engine line. '+btn('inspect '+best,esc(notation(z,best)),'link')+' is one example. Explain which reply it handles before reading the line.</p>';
 if(!misses.length)return out+'<p>No large misses among the decisions graded so far.</p></section>';
 let i=misses[0],r=z.r[i],pos=ps[i],ref=r.actual.line[1],name=theme(z,i,r);
 let reply=ref?san(ps[i+1],ref,legal(ps[i+1])):'';
 out+='<p><b>Revisit '+esc(notation(z,i))+'</b> · '+esc(name)+'</p>'+clockText(z,i);
 out+='<p>Compare with <b>'+esc(san(pos,r.best.line[0],legal(pos)))+'</b>. '+(ref?(ref===z.moves[i+1]?'The opponent found ':'The engine suggests ')+esc(reply)+'. What changes after that reply?':'Which threat does the alternative address?')+'</p>';
 return out+'<div class="row wrapline">'+btn('study '+gameID+' '+i,'Retry position','btn')+btn('focus '+gameID+' '+i,'Analyze deeply','btn primary')+'</div>'+focusedLesson(z,c,i)+'</section>'
}
