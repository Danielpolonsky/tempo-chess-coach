const piece=(p,i)=>NAME[abs(p.b[i])],proper=s=>s[0].toUpperCase()+s.slice(1),
 joinWords=items=>items.length>1?items.slice(0,-1).join(', ')+' and '+items.at(-1):items[0]||'',
 describe=(p,i)=>piece(p,i)+' on '+sq(i),
 movesText=(p,ms)=>joinWords(ms.slice(0,3).map(m=>san(p,m,ms)));
function relations(p,c){
 let lines=[];
 for(let i of squares){
 let v=p.b[i]*c;if(v<3||v>5)continue;
 for(let d of D[v]){
  let t=i+d;while(!(t&136)&&!p.b[t])t+=d;
  if(t&136||p.b[t]*c>=0)continue;
  let j=t+d;while(!(j&136)&&!p.b[j])j+=d;
  if(j&136||p.b[j]*c>=0)continue;
  if(abs(p.b[j])===6||abs(p.b[j])===5&&abs(p.b[t])<5)lines.push({i,t,j})
 }
 }return lines
}
function canRetake(q,j,ls=legal(q)){return ls.some(n=>to(n)===j&&taken(q,n))}
function snapshot(p,m,prev=0){
 let q=after(p,m),i=from(m),j=to(m),c=p.c,a=abs(p.b[i]),s=san(p,m),v=piece(p,i),e=side(-c),us=side(c);
 let f=features(p,q,m,prev),ls=legal(q),tags=[],facts=[],details=[],theme='',title='';
 let targetsHere=f.hits.filter(t=>abs(q.b[t])>1||!attacked(q,t,-c)),lost=f.old.filter(t=>q.b[t]*c>1&&!f.tar.includes(t)&&attacked(q,t,-c)&&!attacked(q,t,c));
 let hang=ls.filter(n=>to(n)===j&&taken(q,n)).find(n=>!canRetake(after(q,n),j));
 let pin=relations(q,c).find(l=>!relations(p,c).some(o=>o.i===l.i&&o.j===l.j&&o.t===l.t));
 let opened=[];
 for(let t of squares){if(p.b[t]*c<3||p.b[t]*c>5||t===i||p.b[t]!==q.b[t])continue;
 let before=targets(p,t),now=targets(q,t);
 if(now.length>before.length&&now.includes(i)){
  let goal=now.find(x=>q.b[x]*c<=-2&&!before.includes(x));
  opened.push({t,goal,extra:now.length-before.length})
 }}
 let safeRet=f.escape&&a>1,freed=opened.find(x=>x.goal!=null)||opened.sort((x,y)=>y.extra-x.extra)[0],
 fork=targetsHere.filter(t=>abs(q.b[t])>1),checkers=f.check?squares.filter(t=>q.b[t]*c>0&&targets(q,t).includes(king(q,-c))):[];
 let weaknesses=f.tar.filter(t=>q.b[t]*c<0&&abs(q.b[t])!==6&&!attacked(q,t,-c)),attacker=ls.find(z=>to(z)===j&&taken(q,z)&&abs(q.b[from(z)])<a);
 if(f.checked)tags.push('Check evasion');
 if(f.check)tags.push(!ls.length?'Checkmate':checkers.length>1?'Double check':!checkers.includes(j)?'Discovered check':'Check');
 if(prom(m))tags.push('Promotion');
 if(m&flagOO)tags.push('Castling');
 if(pin)tags.push(abs(q.b[pin.j])===6?'Pin':'Relative pin');
 if(fork.length>=2||f.check&&fork.length&&checkers.includes(j))tags.push('Fork');
 if(f.recap)tags.push('Recapture');else if(f.cap)tags.push(m&flagEP?'En passant':'Capture');
 if(f.dev)tags.push('Development');
 if(f.push)tags.push('Passed pawn');
 if(safeRet||f.guards.length)tags.push('Defense');
 if(f.ring.length&&!f.check&&a!==6)tags.push('King pressure');
 if(f.cent.length||center.includes(j))tags.push('Center control');
 if(!tags.length)tags.push(a===1?'Pawn structure':a===6?'King activity':a===4?'Rook activity':'Maneuver');
 if(!ls.length&&f.check){
  title='Checkmate on '+sq(j);
  facts.push(`The ${describe(q,checkers[0])} checks the king on ${sq(king(q,-c))}. ${e} has no legal capture, interposition or escape.`);
  let helpers=squares.filter(t=>q.b[t]*c>0&&!checkers.includes(t)&&targets(q,t).some(x=>dist(x,king(q,-c))===1&&q.b[x]*c>=0));
  if(helpers.length){let t=helpers[0],xs=targets(q,t).filter(x=>dist(x,king(q,-c))===1&&q.b[x]*c>=0);details.push(`The ${describe(q,t)} covers ${joinWords(xs.map(sq))}, cutting off the king’s flight.`)}
 }else if(!ls.length){title='The king has no move';facts.push(`${e} has no legal moves and is not in check. The game ends in stalemate, regardless of material.`)}
 else if(m&flagOO){
  let rt=(i+j)/2;title='Castle '+(j>i?'kingside':'queenside');
  let shield=[-1,0,1].map(d=>j+d+16*c).filter(t=>q.b[t]===c);
  facts.push(`The king leaves ${sq(i)} for ${sq(j)} and the rook comes to ${sq(rt)} in one move.${shield.length?' The pawns on '+joinWords(shield.map(sq))+' form its cover.':''}`.replace('The pawns on '+sq(shield[0])+' form','The pawn on '+sq(shield[0])+' forms'));
  let lane=targets(q,rt).filter(t=>file(t)===file(rt)&&q.b[t]*c<=0);
  if(lane.length)details.push(`From ${sq(rt)} the rook reaches ${sq(lane.at(-1))} along the ${FILE[file(rt)]}-file.`)
 }else if(prom(m)){
  title='Promote on '+sq(j);facts.push(`The pawn becomes a ${piece(q,j)}${f.cap?' after taking the '+NAME[f.cap]:''}. Before any reply, the promotion itself adds about ${((VALUE[prom(m)]-100)/100).toFixed(1)} pawns of material.`)
 }else if(f.checked){
  let kind=a===6?'moves the king out of check':f.cap?'takes the '+NAME[f.cap]:'blocks the check';
  title=proper(kind);facts.push(`${s} ${kind} on ${sq(j)}. ${legal(p).length===1?'It is the only legal reply.':'There are '+legal(p).length+' legal ways to answer the check.'}`)
 }else if(f.cap){
  title=(f.recap?'Recapture':'Take the '+NAME[f.cap])+' on '+sq(j);
  facts.push(`The ${v} from ${sq(i)} ${f.recap?'recaptures':'takes'} the ${NAME[f.cap]} on ${sq(m&flagEP?j-16*c:j)}${m&flagEP?' en passant, landing on '+sq(j):''}.`);
  let counter=ls.filter(n=>to(n)===j&&taken(q,n));
  if(!f.check&&counter.length)facts.push(`${e} can take back with ${joinWords(counter.slice(0,3).map(n=>san(q,n,ls)))}.`);
  if(!counter.length&&!f.check)facts.push(e+' has no immediate recapture on '+sq(j)+'.')
 }else if(f.dev){
  title='Develop the '+v;
  facts.push(`The ${v} leaves its starting rank for ${sq(j)}${f.cent.length?', where it now controls '+joinWords(f.cent.map(sq)):''}.`);
  if(p.rights&(c===1?3:12)&&[1,2,5,6].includes(file(i))){
   let right=(file(i)>4?1:2)*(c>0?1:4);
   if(q.rights&right){let row=c===1?0:112,blocks=(file(i)>4?[5,6]:[1,2,3]).map(x=>x+row).filter(x=>q.b[x]);
    if(!blocks.length)details.push(`The path between king and ${file(i)>4?'kingside':'queenside'} rook is now clear. Check the king’s transit squares before castling.`)}
  }
 }else if(a===1){
  title=f.push?'Advance the passed pawn':center.includes(j)?'Occupy the center':'Change the pawn structure';
  facts.push(`The pawn on ${sq(j)} now attacks ${joinWords(f.tar.map(sq))} and no longer covers ${joinWords(f.old.map(sq))}.`);
  if(f.push){let n=c===1?7-rank(j):rank(j);details.push(`No enemy pawn ahead can stop it on this or either adjacent file. It is ${n} rank${n===1?'':'s'} from promotion.`)}
  else if(squares.some(t=>t!==j&&q.b[t]===c&&file(t)===file(j)))details.push('Two pawns now share the '+FILE[file(j)]+'-file. They cannot defend one another.')
  else if(!squares.some(t=>q.b[t]===c&&abs(file(t)-file(j))===1))details.push('The pawn on '+sq(j)+' is isolated. Another piece will have to protect it if it comes under attack.')
 }else{
  title=safeRet?'Save the '+v:f.check?'Give check on '+sq(j):'Reposition the '+v;
  let free=(b,t)=>targets(b,t).filter(x=>b.b[x]*c<=0).length;
  let b=free(p,i),d=free(q,j);
  facts.push(`The ${v} ${safeRet?'escapes an attack on '+sq(i):'moves from '+sq(i)} and lands on ${sq(j)}.`);
  if(a===4){
   let own=squares.some(t=>q.b[t]===c&&file(t)===file(j)),enemy=squares.some(t=>q.b[t]===-c&&file(t)===file(j));
   if(!own)details.push('The '+FILE[file(j)]+'-file is '+(enemy?'half-open. The rook can work against the opposing pawn.':'open, with no pawns blocking either rook along it.'))
  }
  if(a===6&&f.ph==='Endgame'){
   let near=squares.filter(t=>abs(q.b[t])===1).sort((x,y)=>dist(j,x)-dist(j,y))[0];
   if(near!=null)details.push(`The king is now ${dist(j,near)} square${dist(j,near)===1?'':'s'} from the pawn on ${sq(near)}, compared with ${dist(i,near)} before.`)
  }else if(abs(d-b)>=2&&!f.check&&!fork.length)details.push(`Counting open squares and captures along its paths, its reach changes from ${b} squares to ${d}.`)
 }
 if(f.check&&ls.length){
  let words=ls.length===1?`Only ${san(q,ls[0],ls)} answers the check.`:`${e} has ${ls.length} legal replies${ls.length<=3?' ('+movesText(q,ls)+')':''}.`;
  facts.push((checkers.length>1?'Two pieces give check. ':!checkers.includes(j)?'Moving off '+sq(i)+' uncovers check from the '+describe(q,checkers[0])+'. ':`The ${piece(q,j)} checks the king on ${sq(king(q,-c))}. `)+words)
 }
 if(pin)details.unshift(`The ${describe(q,pin.i)} pins the ${describe(q,pin.t)} to the ${describe(q,pin.j)}. ${abs(q.b[pin.j])===6?'Moving off that line would expose the king.':'Moving off the line would expose the queen.'}`);
 if(fork.length>1||fork.length&&f.check&&checkers.includes(j))details.unshift('From '+sq(j)+' the '+piece(q,j)+' attacks '+(f.check?'the king and ':'')+joinWords(fork.slice(0,3).map(t=>'the '+describe(q,t)))+' at once.');
 else if(f.hits.length)details.push(`The new target${f.hits.length===1?' is':'s are'} ${joinWords(f.hits.slice(0,3).map(t=>'the '+describe(q,t)))}.${weaknesses.length?' The '+describe(q,weaknesses[0])+' has no defender.':''}`);
 if(f.guards.length)details.push('It adds protection to the attacked '+describe(q,f.guards[0])+'.');
 if(freed&&!f.check&&(freed.goal!=null||freed.extra>1))details.push(freed.goal!=null?`Vacating ${sq(i)} opens a line from the ${describe(q,freed.t)} to the ${describe(q,freed.goal)}.`:`Leaving ${sq(i)} clears ${freed.extra} more square${freed.extra===1?'':'s'} along the lines of the ${describe(q,freed.t)}.`);
 if(f.ring.length&&!f.check&&a!==6)details.push('It also covers '+joinWords(f.ring.map(sq))+' beside the enemy king.');
 if(f.cent.length&&!f.dev&&a!==1)details.push('It gains control of '+joinWords(f.cent.map(sq))+' in the center.');
 if(!details.length&&!f.check){
  let adds=f.tar.filter(t=>!f.old.includes(t)&&q.b[t]*c>0&&abs(q.b[t])!==6);
  let fresh=f.tar.filter(t=>!f.old.includes(t)&&!q.b[t]);
  if(adds.length)details.push('From '+sq(j)+' it also protects '+joinWords(adds.slice(0,2).map(t=>'the '+describe(q,t)))+'.');
  else if(fresh.length&&a!==1)details.push('New squares within reach include '+joinWords(fresh.slice(0,3).map(sq))+'.')
 }
 let risk=lost.length?`Leaving ${sq(i)} removes the last defender of the ${describe(q,lost[0])}, which is under attack.`:
  hang?`After ${san(q,hang,ls)}, the ${piece(q,j)} on ${sq(j)} cannot be recaptured for material immediately.`.replace('the '+piece(q,j)+' on '+sq(j)+' cannot be recaptured for material immediately',us+' has no immediate recapture on '+sq(j)):
  attacker?`A cheaper piece can challenge the ${piece(q,j)} immediately with ${san(q,attacker,ls)}.`:'';
 return {tags,body:facts.join(' '),details,title,risk,f,q,ls,hang,attacker}
}
function balance(p,c){let sum=0;for(let i of squares)sum+=sgn(p.b[i])*VALUE[abs(p.b[i])];return sum*c}
function reasonLine(p,r,chosen){
 let c=p.c,line=lineInfo(p,r.line),reply=line[1],t=line.at(-1),start=line[0],us=side(c),them=side(-c);
 if(!reply)return t.s.endsWith('#')?'There is no reply.':'';
 let q=after(p,start.m),pieces=line.slice(1).filter(x=>x.cap),delta=0,b=p;
 for(let x of line)b=after(b,x.m);
 delta=balance(b,c)-balance(p,c);
 let d=abs(delta),gain=delta>0?us:them;
 if(t.s.endsWith('#')){
  let win=side(t.c),dest=sq(to(t.m)),checkers=squares.filter(x=>b.b[x]*t.c>0&&targets(b,x).includes(king(b,-t.c)));
  let txt=reply.s.endsWith('#')?`${them} can end the game immediately with ${reply.n}${reply.s}.`:
   `${win} can force mate with ${t.n}${t.s} at the end of this line.`;
  if(reply.cap&&to(reply.m)===to(start.m)&&line.length===3&&t.c===c&&legal(q).length===1){
   let z=after(q,reply.m),a=from(t.m),goal=to(t.m),orig=from(reply.m),origT=targets(q,orig);
   if(targets(q,a).includes(orig)&&targets(z,a).includes(goal)&&!targets(q,a).includes(goal))
    txt=`${reply.s} pulls the ${NAME[reply.pc]} off ${sq(orig)}, clearing the ${file(a)===file(goal)?FILE[file(a)]+'-file':rank(a)===rank(goal)?'rank':'diagonal'} for the ${NAME[t.pc]}. Now ${t.n}${t.s} ends the game.`;
   else if(origT.includes(goal))txt=`${reply.s} deflects the ${NAME[reply.pc]} from ${sq(orig)}, where it guarded ${dest}. That leaves ${t.n}${t.s}.`
  }
  let covered=squares.find(x=>b.b[x]*t.c>0&&!checkers.includes(x)&&targets(b,x).includes(to(t.m)));
  if(covered!=null&&dist(to(t.m),king(b,-t.c))===1)txt+=` The ${describe(b,covered)} protects ${dest}, so the king cannot take the ${piece(b,to(t.m))}.`;
  return txt
 }
 if(!legal(b).length||insufficient(b))return 'This continuation ends in a draw by '+(insufficient(b)?'insufficient material.':'stalemate.');
 let txt='';
 if(reply.cap){
  txt=`${them} can play ${reply.n}${reply.s}, taking the ${NAME[reply.cap]} on ${sq(reply.m&flagEP?to(reply.m)+c*16:to(reply.m))}${reply.s.endsWith('+')?' with check':''}.`;
  if(line[2]?.cap&&to(line[2].m)===to(reply.m))txt+=` ${us} can recapture with ${line[2].s}.`
 }else if(reply.s.endsWith('+'))txt=`${reply.n}${reply.s} forces ${us} to answer a check${line[2]?', here with '+line[2].s:''}.`;
 else {
  let z=after(q,reply.m),hit=targets(z,to(reply.m)).filter(x=>z.b[x]*c>0&&!targets(q,from(reply.m)).includes(x)).sort((x,y)=>abs(z.b[y])-abs(z.b[x]))[0];
  if(hit!=null)txt=`${them} can use ${reply.n}${reply.s} to attack the ${describe(z,hit)}.${line[2]?' One answer is '+line[2].s+'.':''}`;
  else if(line[2]){
   let next=line[2];txt=`After ${reply.n}${reply.s}, ${us} can ${next.cap?'take the '+NAME[next.cap]+' with ':next.s.endsWith('+')?'give check with ':'continue with '}${next.n}${next.s}.`
  }else txt=`The reply to examine first is ${reply.n}${reply.s}.`
 }
 if(d>=75)txt+=` At the end of this line, the material balance has shifted by about ${+(d/100).toFixed(1)} pawn${+(d/100).toFixed(1)===1?'':'s'} in ${gain}’s favor.`;
 else if(pieces.length&&line.length>2)txt+=' The sequence leaves the material balance roughly unchanged.';
 return txt
}
function coaching(p,m,r,prev=0){
 let x=snapshot(p,m,prev),gr=r?grade(r):'Analyzing',alt=r&&r.best.line[0]!==m,real=r?.actual,best=r?.best,loss=r?lossOf(r):0;
 let why='',better='',heading=x.title,action='',concern=alt&&(loss>=55||gr==='Missed mate'),choice='';
 if(r){
 let a=real.v,b=best.v,rep=real.line[1],j=to(m),s=san(p,m);
 let sac=rep&&to(rep)===j&&taken(x.q,rep)&&VALUE[abs(x.q.b[j])]-VALUE[x.f.cap]>140&&(!real.line[2]||to(real.line[2])!==j||VALUE[abs(x.q.b[from(rep)])]<VALUE[abs(x.q.b[j])]-VALUE[x.f.cap]-100);
 if(sac&&!concern&&a>0){x.tags.unshift('Sacrifice');heading='Offer the '+piece(x.q,j)+' on '+sq(j)}
 if(mateScore(a)&&a>0&&a!==MATE-1){x.details=[];x.tags=x.tags.filter(t=>t!=='Center control');if(sac&&x.ls.length===1&&x.f.check&&targets(x.q,j).includes(king(x.q,-p.c)))x.body=`The ${piece(x.q,j)} gives check on ${sq(j)}, within reach of the ${describe(x.q,from(rep))}. ${side(-p.c)} has just one legal reply, ${san(x.q,rep)}.`;}
 if(mateScore(a)&&a>0&&a!==MATE-1)heading=sac?'A '+piece(x.q,j)+' sacrifice forces mate':'Mate in '+Math.ceil((MATE-a)/2);
 if(gr==='Missed mate')heading='A forced mate was available';
 if(gr==='Blunder'&&mateScore(a)&&a<0)heading='This allows forced mate';
 else if(concern&&rep&&taken(x.q,rep)&&to(rep)===j&&x.hang)heading='The '+piece(x.q,j)+' is exposed';
 if(gr==='Forced')why='This is the only legal move, so there is no choice to grade.';
 else if(gr==='Forced loss')why='The search finds a forced mate against every defense. The alternative delays it.';
 else if(gr==='Checkmate')why='The check ends the game.';
 else if(mateScore(a)&&a>0)why=`${side(p.c)} can force mate in ${Math.ceil((MATE-a)/2)} moves, even against the longest defense found.`;
 else if(mateScore(a)&&a<0)why=`${side(-p.c)} now has a forced mate in ${Math.ceil((MATE+a)/2)} move${MATE+a===2?'':'s'}.`;
 else if(!alt)why=`No other legal move scored higher among ${r.choices} candidates at depth ${r.depth}.`;
 else if(gr==='Missed mate')why='The move misses a forced finish found by the search.';
 else if(!mateScore(b))why=`${s} scores ${((b-a)/100).toFixed(2)} pawn${loss===100?'':'s'} below ${san(p,best.line[0])} in this search.${loss<55?' The margin is small enough to change with deeper analysis.':b>=0&&a<-70?' This gives '+side(-p.c)+' the better position.':b>120&&a<60?' Much of the advantage disappears.':''}`;
 action=reasonLine(p,real,true);
 if(alt){
  let n=best.line[0],y=snapshot(p,n,prev);choice=san(p,n);
  better=y.body+' '+(y.details[0]||'');
  if(mateScore(best.v)||best.line[1]&&taken(y.q,best.line[1])||concern)better+=' '+reasonLine(p,best,false);
  if(rep&&concern&&(!legal(y.q).includes(rep)||taken(x.q,rep)!==taken(y.q,rep))&&!mateScore(b)){
   let reply=san(x.q,rep);
   if(!legal(y.q).includes(rep)){
    let path=targets(x.q,from(rep)).includes(to(n))&&targets(y.q,from(rep)).includes(to(n))&&y.q.b[from(rep)]===x.q.b[from(rep)]&&abs(x.q.b[from(rep)])>=3&&abs(x.q.b[from(rep)])<=5&&Math.abs(to(n)-from(rep))<Math.abs(to(rep)-from(rep))&&((file(to(n))-file(from(rep)))*(rank(to(rep))-rank(from(rep)))===(file(to(rep))-file(from(rep)))*(rank(to(n))-rank(from(rep))));
    better+=path?` The ${piece(y.q,to(n))} on ${sq(to(n))} blocks the ${piece(x.q,from(rep))}’s path to ${sq(to(rep))}, ruling out ${reply}.`:` The same reply, ${reply}, is no longer legal.`
   }
   else if(taken(x.q,rep)&&!taken(y.q,rep))better+=` The ${NAME[abs(taken(x.q,rep))]} is no longer on ${sq(to(rep))} for ${reply}.`
  }
 }
 }
 let body=x.body+' '+x.details.slice(0,2).join(' ');
 if(x.risk&&concern&&!body.includes(x.risk)&&!action.includes('cannot'))body+=' '+x.risk;
 return {gr,heading,tags:x.tags,body:body.trim(),why,action,better:better.trim(),choice,concern,alt}
}


function coachingPoint(p,m,r){
 if(!r)return '';
 let c=p.c,i=from(m),j=to(m),q=after(p,m),a=abs(p.b[i]),f=features(p,q,m),reply=r.actual.line[1],alt=r.best.line[0],v=r.actual.v,loss=lossOf(r),s=san(p,m);
 if(!reply)return '';
 let z=after(q,reply),n=san(q,reply),victim=abs(taken(q,reply)),next=r.actual.line[2],end=r.actual.line.reduce((b,n)=>after(b,n),p);
 if(mateScore(v)&&v>0){
  if(r.actual.line.length===3&&to(reply)===j&&taken(q,reply)&&legal(q).length===1)
   return `Before counting the material you give up on ${sq(j)}, picture the board after the forced capture. Which square does the ${piece(q,from(reply))} vacate, and which of your pieces can use that change?`;
  return `Work backward from ${sq(to(r.actual.line.at(-1)))}. Check each flight square around the king on ${sq(king(end,-c))} and find the piece that takes it away.`
 }
 if(mateScore(v)&&v<0){
  let final=r.actual.line.at(-1),help=squares.filter(t=>end.b[t]*c<0&&targets(end,t).includes(to(final)));
  return `Check your opponent’s forcing moves before chasing material. In the mating position, the ${describe(end,to(final))}${help.length?' has support from the '+describe(end,help[0]):' cannot be neutralized by a legal move'}.${alt!==m&&!mateScore(r.best.v)?' Rewind and test how '+san(p,alt)+' changes that attack.':''}`
 }
 if(grade(r)==='Missed mate')return `Start from the position before ${s}. List all checks and calculate every answer to ${san(p,alt)}. A forced finish takes priority over gaining material.`;
 if(loss>=55){
  let altQ=after(p,alt),diff=balance(r.best.line.reduce((b,n)=>after(b,n),p),c)-balance(end,c);
  let two=targets(z,to(reply)).filter(t=>z.b[t]*c>=2).sort((a,b)=>abs(z.b[b])-abs(z.b[a]));
  if(two.length>1&&two.some(t=>!targets(q,from(reply)).includes(t)))return `Watch the double attack after ${n}. The ${describe(z,to(reply))} attacks both the ${describe(z,two[0])} and the ${describe(z,two[1])}. Check whether a single reply can save both.`;
  if(victim&&to(reply)===j&&!canRetake(z,j))return `Count legal recaptures before putting the ${piece(q,j)} on ${sq(j)}. After ${n}, none of ${side(c)}’s pieces can take back there.${alt!==m?' Compare this with '+san(p,alt)+'.':''}`;
  if(victim&&q.b[to(reply)]&&attacked(altQ,to(reply),c)&&!attacked(q,to(reply),c)&&altQ.b[to(reply)]===q.b[to(reply)])
   return `Compare the defenders of ${sq(to(reply))}. After ${s} the ${describe(q,to(reply))} has no cover. ${san(p,alt)} keeps that square defended.`;
  if(diff>=90)return `Play both lines to the end and count the pieces again. The alternative leaves ${side(c)} about ${+(diff/100).toFixed(1)} pawn${+(diff/100).toFixed(1)===1?'':'s'} better off in material than the played line. Check for further captures before relying on that count.`;
  let pick=features(p,altQ,alt);
  if(pick.dev&&!f.dev&&from(alt)!==i)return `Compare which pieces are still on their starting rank. ${san(p,alt)} activates the ${piece(p,from(alt))} and leaves the ${piece(p,i)} on ${sq(i)} for now.`;
  if(pick.check&&!f.check)return `Compare the number of replies. After ${s}, ${side(-c)} has ${legal(q).length} legal moves. The check ${san(p,alt)} narrows that to ${legal(altQ).length}.`.replace('narrows that to','leaves');
  if(pick.guards.length)return `Check the ${describe(altQ,pick.guards[0])} before committing to ${s}. The alternative adds a defender on ${sq(to(alt))}.`;
  let newSquares=pick.tar.filter(x=>!attacked(q,x,c)&&altQ.b[x]*c<=0).sort((x,y)=>dist(x,king(p,-c))-dist(y,king(p,-c)));
  if(newSquares.length)return `Compare control of ${joinWords(newSquares.slice(0,2).map(sq))}. The ${describe(altQ,to(alt))} would cover ${newSquares.length>1?'those squares':'that square'}, while ${s} leaves ${newSquares.length>1?'them':'it'} outside ${side(c)}’s control.`;
 }
 if(f.dev&&f.hits.length)return `Developing with a threat can save a tempo. Here the ${describe(q,j)} attacks the ${describe(q,f.hits[0])}. Check how ${n} handles that threat before assuming you can collect the piece.`;
 if(f.dev){let left=squares.filter(t=>rank(t)===(c===1?0:7)&&[2,3].includes(q.b[t]*c));
 if(left.length)return `After ${s}, the ${describe(q,left[0])} is still on the back rank. When the opponent plays ${n}, check whether it can enter the game without leaving a target loose.`}
 if(m&flagOO)return `Castling changes two pieces at once. Before making the next pawn move in front of the king on ${sq(j)}, check which squares that pawn would stop guarding.`;
 if(f.push)return `Count the moves to promotion on ${FILE[file(j)]}${c>0?8:1}, then count how fast the king on ${sq(king(q,-c))} can reach the pawn’s path. Check for blocking pieces first.`;
 if(f.check)return `When calculating ${s}, list every legal answer. There ${legal(q).length===1?'is only one':'are '+legal(q).length}. Start by working out ${n} without moving the pieces.`;
 if(f.cap)return `After a capture, check for an intermediate threat before assuming a recapture. Here ${n} ${to(reply)===j&&victim?'takes back on '+sq(j):'is a different resource to calculate first'}.`;
 if(a===1&&center.includes(j))return `The advance claims space but cannot be undone. Watch ${joinWords(f.old.map(sq))}, the squares the pawn leaves behind, and whether ${n} starts a challenge to your center.`;
 if(f.guards.length)return `The ${describe(q,j)} now has a defensive job. Check the safety of the ${describe(q,f.guards[0])} before moving that defender again.`;
 if(next)return `Pause after ${n} and try to find ${san(z,next)} without moving a piece. Look at what the ${describe(z,to(reply))} changed before choosing your reply.`;
 return ''
}
function gameReply(z,i,p,r){
 if(!r||!z.moves[i+1]||!r.actual.line[1])return '';
 let m=z.moves[i+1],expected=r.actual.line[1],q=after(p,z.moves[i]),actual=z.sans[i+1],reply=san(q,expected);
 if(m===expected)return `In the game, ${side(q.c)} found the suggested reply, ${actual}.`;
 let score=z.r?.[i+1],note=`${side(q.c)} played ${actual} in the game. The search here expects ${reply}.`;
 if(score&&lossOf(score)>=55&&score.best.line[0]===expected)note+=` That gave ${side(p.c)} another chance. Examine ${notation(z,i+1)} to see why.`;
 return note
}
