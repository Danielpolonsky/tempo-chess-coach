const conversations=new WeakMap();
let talkEngine=null,localAI=null,aiStatus='',answerBusy=false,dictating=null;
function thread(z){
 if(!conversations.has(z))conversations.set(z,{log:[],draft:'',point:-1,move:0});
 return conversations.get(z)
}
const picks=['Why this move?','What should I have thought about?','What was my biggest mistake?','Did I rush?','What should I practice?'];
function chatUI(){
 let a=thread(g),pos=at>=0?notation(g,at):'Start',s=$('detail');
 s.className='scroll conversation';
 s.innerHTML='<div class="chathead"><strong>Ask your coach</strong><small>'+esc(pos)+' · '+esc(side(view))+' perspective</small></div><div id="messages" role="log"></div>'+
 '<div class="chips">'+picks.map((x,i)=>btn('prompt '+i,x,'suggest')).join('')+'</div>'+
 '<form id="askForm"><input maxlength="600" id="question" autocomplete="off" aria-label="Question for coach" placeholder="Why not Nf3? What about move 12?"><button class="btn primary" id="sendQ">Ask</button></form>'+
 '<div class="speakrow">'+((window.SpeechRecognition||window.webkitSpeechRecognition)?btn('dictate','Dictate','link','id="mic" title="Your browser may send audio to its speech service"'):'')+btn('readback','Read aloud','link')+btn('ai','AI options','link')+btn('clearChat','Clear','link')+'</div>';
 let input=$('question');input.value=a.draft;input.oninput=()=>a.draft=input.value;
 $('askForm').onsubmit=e=>{e.preventDefault();askCoach(input.value)};renderMessages()
}
function renderMessages(){
 let out=$('messages');if(!out||tab!=='ask')return;
 let a=thread(g);
 out.innerHTML=(!a.log.length?'<p class="bubble">Ask me about the selected move, a different move number, or a candidate in chess notation. I’ll check the position and show you the reply to watch for.</p>':'')+
 a.log.map((m,j)=>'<article class="bubble '+(m.user?'mine':'')+'">'+(m.user?'':'<small>'+esc(m.by||'Coach')+'</small>')+'<div>'+rich(m.text)+'</div>'+
 (m.line?.length?'<div class="talkline">'+m.line.map((t,k)=>btn('talkline '+j+' '+(k+1),esc(t.n+t.s),'suggest')).join('')+'</div>':'')+
 (m.lesson?lessonLink(m.lesson):'')+(m.example&&!m.lesson?.advanced?btn('study '+m.example.join(' '),'Solve practice position','link'):'')+(m.i!=null?btn('locate '+m.i,'Show '+esc(notation(g,m.i)),'link')+' '+btn('study '+gameID+' '+m.i,'Retry','link'):'')+'</article>').join('');
 $('sendQ').disabled=answerBusy;out.scrollTop=out.scrollHeight
}
function voice(){
 if(dictating){dictating.stop();return}
 let Mic=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Mic)return;
 const rec=dictating=new Mic();rec.lang='en-US';rec.interimResults=false;let target=$('question');
 rec.onresult=e=>{if(target===$('question')){target.value=thread(g).draft=e.results[0][0].transcript;target.focus()}};
 rec.onend=()=>{dictating=null;if($('mic'))$('mic').textContent='Dictate'};
 rec.onerror=()=>toast('Dictation unavailable. Type your question here.');
 $('mic').textContent='Listening…';try{rec.start()}catch{rec.onend()}
}
function readback(){
 if(!window.speechSynthesis)return toast('Speech is unavailable in this browser.');
 if(speechSynthesis.speaking)return speechSynthesis.cancel();
 let last=thread(g).log.findLast(m=>!m.user);if(last)speechSynthesis.speak(new SpeechSynthesisUtterance(last.text))
}
function aiOptions(){
 dialog('Coach conversation','<p>Stockfish checks your moves on this device. The standard coach answers chess questions using patterns, legal moves and calculated lines. Turn on a local language model for more open-ended follow-ups.</p><p>Optional AI uses a built-in browser model if ready. Otherwise it downloads a roughly 1 GB model from Hugging Face via WebLLM and requires WebGPU. Generated explanations can be wrong. Check the engine line.</p><p>Dictation may send audio to your browser’s speech service. Chat history stays in this tab.</p><div class="gap">'+btn('enableAI',localAI?'Use standard coach':'Enable local AI','btn primary','id="enableAI"')+'</div><p role="status" id="aiStatus">'+esc(aiStatus)+'</p>')
}
async function enableAI(){
 if(localAI){localAI=null;aiStatus='Standard coach enabled.';aiOptions();return}
 const say=s=>{aiStatus=s;if($('aiStatus'))$('aiStatus').textContent=s};
 $('enableAI').disabled=true;
 try{
  say('Checking this browser…');
  if(window.LanguageModel&&await window.LanguageModel.availability().catch(()=>null)==='available'){
   localAI=async prompt=>{let a=await window.LanguageModel.create();try{return await a.prompt(prompt)}finally{a.destroy()}}
  }else{
   if(!navigator.gpu||!await navigator.gpu.requestAdapter())throw Error('WebGPU not available');
   let lib=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
   let ai=await lib.CreateMLCEngine('Qwen2.5-1.5B-Instruct-q4f16_1-MLC',{initProgressCallback:p=>say(p.text)});
   localAI=async prompt=>(await ai.chat.completions.create({messages:[{role:'user',content:prompt}],temperature:.25,max_tokens:240})).choices[0].message.content
  }
  say('Local AI ready for this tab.');if($('aiStatus'))aiOptions()
 }catch{say('Local AI could not start. Check WebGPU, storage and network access. Standard coaching remains available.');if($('enableAI'))$('enableAI').disabled=false}
}
function referencedTurn(z,c,idx,q){
 const explicit=q.match(/\b(?:move|turn|ply)\s*(?:number\s*)?#?(\d+)(\.{1,3})?|\b(\d+)(\.{1,3})(?=[a-hKQRBNO0]|\s|$)/i);
 const turns=z.moves.map((m,i)=>i).filter(i=>mover(z,i)===c);
 if(explicit){
  let no=+(explicit[1]||explicit[3]),dots=explicit[2]||explicit[4]||'';
  let sideWanted=dots==='...'||/\bblack\b/i.test(q)?-1:dots==='.'||/\bwhite\b/i.test(q)?1:c;
  return z.moves.findIndex((_,i)=>moveNo(z,i)===no&&mover(z,i)===sideWanted)
 }
 const graded=turns.filter(i=>z.r?.[i]&&z.r[i].choices!==1);
 if(/biggest|worst|turning point|where did|lose the game|went wrong|go wrong|first mistake|my blunder/i.test(q)){
  if(/first mistake/i.test(q))return graded.find(i=>largeMiss(z.r[i]))??-2;
  return graded.filter(i=>lossOf(z.r[i])>=30).sort((i,j)=>lossOf(z.r[j])-lossOf(z.r[i]))[0]??-2
 }
 if(/longest|most time/i.test(q))return turns.filter(i=>timeInfo(z).ticks[i].spent!=null).sort((i,j)=>timeInfo(z).ticks[j].spent-timeInfo(z).ticks[i].spent)[0]??-3;
 if(/\b(previous|last move before)\b/i.test(q))return idx-1;
 if(/\b(next move|next turn)\b/i.test(q))return idx+1;
 return Math.max(idx,0)
}
function moveToken(q){
 return q.match(/(?:^|[\s.(])((?:[a-h][1-8][-x]?[a-h][1-8][qrbn]?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?|[O0]-[O0](?:-[O0])?)[+#]?)(?=$|[\s!?.,)])/i)?.[1]
}
function parseCandidate(p,s){
 if(!s)return;
 return parseMove(p,s)||parseMove(p,s[0].toUpperCase()+s.slice(1))
}
function timeAnswer(z,i){
 const f=timeFlags(z,i);
 if(f.spent==null)return 'There is no reliable elapsed time for this turn. I won’t infer a time mistake from the move alone.';
 let start='At '+timeInfo(z).control+' you used '+timeLabel(f.spent)+(f.left!=null?' and had '+timeLabel(f.left)+' left':'')+'. ';
 return start+(f.fast?'That was fast with time in reserve.':f.low?'You were already short of time.':f.long?'This used '+pct(f.spent,f.before)+' of your remaining time.':'This does not trip a time warning.')+(f.pace?' A rough budget is '+timeLabel(f.pace)+' per move. Save a longer pause for a new check, capture or threat.':'')
}
async function askCoach(q){
 q=q.trim();if(!q||answerBusy)return;
 halt();const z=g,turn=at,c=view,a=thread(z),past=a.log.slice(-6);
 let where=a.anchor===turn&&a.point>=0&&!/selected|on the board|this move/i.test(q)?a.point:turn;
 let i=referencedTurn(z,c,where,q),token=moveToken(q);
 let words=q.match(/\b(king|queen|knight|bishop|rook|pawn)\s+(?:to|takes|on)\s+([a-h][1-8])\b/i);
 if(words)token=({king:'K',queen:'Q',knight:'N',bishop:'B',rook:'R',pawn:''})[words[1].toLowerCase()]+words[2].toLowerCase();
 if(!token&&/castle|castling/i.test(q))token=/long|queen.?side/i.test(q)?'O-O-O':'O-O';
 const msg={text:'Checking the position…',by:'Tempo'};
 a.log.push({user:true,text:q},msg);a.draft='';if($('question'))$('question').value='';answerBusy=true;renderMessages();
 try{
  if(i<0||i>=z.moves.length){msg.text=i===-2?'I haven’t found a significant loss in the graded moves for this side yet. Let the game review finish.':i===-3?'No timed turns are available for this side.':'That turn is outside this game. Try a move number with White or Black.';return}
  let p=replayTo(z,i),played=z.moves[i],target=parseCandidate(p,token);
  if(token&&!target&&!/move\s*\d+|\d+\./i.test(q)){
   let options=z.sans.map((s,j)=>s.replace(/[+#]/g,'').toLowerCase()===token.replace(/[+#]/g,'').toLowerCase()?j:-1).filter(j=>j>=0);
   if(options.length===1&&!/what if|instead|why not|could i/i.test(q)){i=options[0];p=replayTo(z,i);played=z.moves[i];target=played}
  }
  if(token&&!target){msg.text=token+' isn’t an unambiguous legal move before '+notation(z,i)+'. '+side(p.c)+' to move. Try a move like '+san(p,legal(p)[0])+' or give the starting and ending squares.';return}
  const follow=!token&&a.point===i&&a.move&&!/actual|played|original|my move/i.test(q);
  const m=target||follow&&a.move||played;
  const title=label(p)+san(p,m),v={z,c:p.c,i},level=skill([v]),clock=timeFlags(z,i);
  msg.i=i;msg.by=title+' · analyzing';renderMessages();
  let r=m===played&&z.r?.[i]?.engine&&z.r[i].level===2?z.r[i]:null;
  if(!r){
   try{
    talkEngine??=fishSession();r=await talkEngine.analyze(z,i,m,2)
   }catch{talkEngine?.terminate();talkEngine=null;r={...search(p,m,levels[1],z.moves.slice(0,i).map((_,j)=>repKey(replayTo(z,j)))),level:1}}
  }
  if(m===played&&(!z.r[i]||r.engine||!z.r[i].engine)){z.r[i]=r;if(z===g)persist(true)}
  a.move=m;a.point=i;a.anchor=turn;
  const x=coaching(p,m,r,prevCapture(z,i)),better=r.best.line[0],best=san(p,better),actual=san(p,m),afterMove=after(p,m),reply=r.actual.line[1],replyName=reply?san(afterMove,reply):'',key=motif(m===played?z:{...z,moves:z.moves.map((n,j)=>j===i?m:n)},i,r,p);
  const lesson=lessonFor(key,v,level),bestLine=lineInfo(p,r.best.line),mainLine=lineInfo(p,r.actual.line);
  const should=/should|think|thought|plan|idea|candidate|checklist|consider|look for|mind|process|improve/i.test(q),
   wantBest=/better|instead|best|should|alternative|recommend/i.test(q),
   time=/rush|time|clock|fast|slow|seconds|spent|hurry/i.test(q),
   train=/practice|train|lesson|exercise|weakness|drill|work on/i.test(q),
   followUp=/then|reply|respond|continuation|after that|next|follow up|punish|refut|opponent/i.test(q);
  let out=[],line=wantBest?r.best:r.actual;
  msg.by=title+' · '+(r.engine||'Tempo fallback')+' · depth '+r.depth;
  let cost=x.alt?'The search prefers '+best+' ('+scoreFor(r.best.v,p.c)+' vs '+scoreFor(r.actual.v,p.c)+', White’s perspective).':'This is the engine’s first choice.';
  let contrast=x.alt?x.better:coachingPoint(p,m,r);
  const intro=(m===played?title:'Instead of '+notation(z,i)+', '+title)+' · '+x.gr+'. ';
  if(time)out.push('For the move played, '+notation(z,i)+': '+timeAnswer(z,i));
  if(train){
   let list=games.flatMap((game,id)=>{let color=who(game,normalize(z.players[c]));return color?[{z:game,c:color,id}]:[]});
   let plan=trainingPlan(list.length?list:[{z,c,id:0}]),task=plan.chosen[0];
   if(task){
    const u=task.v;msg.lesson=task.lesson;
    out.push('Across '+plan.graded+' graded decisions, start with '+task.lesson.title.toLowerCase()+'. I found '+plural(task.n,'example')+' in '+plural(task.count,'game')+'. Retry '+notation(u.z,u.i)+' against '+u.z.players[-u.c]+' from your practice plan.');msg.example=[u.id,u.i]
   }else{msg.lesson=lesson;out.push('For this decision, focus on '+lesson.title.toLowerCase()+'.')}
  }else if(should){
   const threat=replyName?'After '+actual+', calculate '+replyName+' before committing. ':'';
   out.push('Before '+notation(z,i)+', ask yourself: '+(inCheck(p)?'Which legal reply also improves my position?':key==='danger'?'What checks can my opponent force?':key==='mate'?'Can I close every escape square?':'What changed on the last move?')+' '+threat+lesson.tip);
   out.push(intro+cost+' '+(contrast||x.body))
  }else if(followUp&&reply){
   out.push('After '+actual+', test '+replyName+'. '+(x.action||reasonLine(p,r.actual,true)||x.body));
   if(m===played&&z.sans[i+1])out.push('In the game '+side(-p.c)+' played '+z.sans[i+1]+(z.moves[i+1]===reply?', matching this line.':'. The engine tested a different reply.'));
   if(mainLine[2])out.push('The continuation for '+side(p.c)+' is '+mainLine[2].s+'. '+snapshot(after(afterMove,reply),mainLine[2].m).body)
  }else if(!time){
   out.push(intro+cost+' '+x.body);
   if(x.action||x.why)out.push([x.action,x.why].filter(Boolean).join(' '));
   if(x.alt&&contrast)out.push('Compare '+best+'. '+contrast);
   if(!x.alt&&/why|explain|more/i.test(q)&&contrast)out.push(contrast)
  }
  if(!train&&time&&replyName)out.push('Use the pause to test '+replyName+' after '+actual+'. '+cost);
  if(!train&&m===played&&!time&&(clock.low||clock.fast||clock.long)&&largeMiss(r))out.push(timeAnswer(z,i));
  if(!train&&/simpler|plain english|beginner|eli5/i.test(q))out=[actual+' moves the '+piece(p,from(m))+' from '+sq(from(m))+' to '+sq(to(m))+'. '+(replyName?'Watch for '+replyName+' in response. ':'')+cost,lesson.tip];
  if(!train&&/line|calculate|variation/i.test(q))out.push('Played candidate: '+formatLine(mainLine.slice(0,8))+(x.alt?'\nFirst choice: '+formatLine(bestLine.slice(0,8)):''));
  if(!time&&!train&&/material|ahead|winning|better here|who is better|evaluation|score/i.test(q)){
   let edge=balance(p,p.c);
   out.unshift('Before '+title+', '+side(p.c)+' had '+(edge===0?'equal material':Math.abs(edge/100).toFixed(1)+' pawns '+(edge>0?'more':'less')+' in material')+'. With best play the evaluation was '+scoreFor(r.best.v,p.c)+' from White’s perspective, compared with '+scoreFor(r.actual.v,p.c)+' after '+actual+'.')
  }
  if(!train&&/threat|attacked|hanging|unsafe|undefended|in danger/i.test(q)){
   const takes=legal(afterMove).filter(n=>taken(afterMove,n)).sort((n,b)=>VALUE[abs(taken(afterMove,b))]-VALUE[abs(taken(afterMove,n))]);
   out.unshift(takes.length?'After '+actual+', '+side(-p.c)+' has these legal captures: '+takes.slice(0,5).map(n=>san(afterMove,n)+' ('+NAME[abs(taken(afterMove,n))]+')').join(', ')+'. A capture is only a threat if the exchange works.':'After '+actual+', there is no immediate legal capture. Check for checks and quiet threats instead.')
  }
  msg.text=out.filter(Boolean).join('\n\n');if(!train)msg.line=lineInfo(p,line.line.slice(0,8));
  if(localAI){
   const facts=[title,side(p.c),level.label,fen(p),z.opening,formatLine(mainLine.slice(0,8)),formatLine(bestLine.slice(0,8)),timeAnswer(z,i),msg.text];
   try{
    let answer=await localAI('Act as a concise chess tutor. Use only the supplied game facts. Do not invent moves or player intentions. Explain the concrete reason in everyday language at the stated skill level. Address the latest question directly in under 100 words. If evidence is missing say so. Position, candidate line, best line and analysis: '+JSON.stringify(facts)+'\nRecent turns: '+past.map(t=>t.text.slice(0,350)).join('\n')+'\nQuestion: '+q);
    if(answer?.trim()){msg.text=answer.trim()+'\n\nEngine check · '+cost;msg.by+=' · local AI'}
   }catch{msg.by+=' · standard explanation'}
  }
 }catch(e){msg.text='I couldn’t evaluate this position. Select a move in the game and try again.'}
 finally{answerBusy=false;renderMessages();if(page==='review'&&z===g&&tab==='ask'){boardUI();chartUI();$('question')?.focus()}}
}
