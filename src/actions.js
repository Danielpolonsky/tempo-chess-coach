function persist(soon=false){
 if(!db||demo)return;
 clearTimeout(saveTimer);saveTimer=setTimeout(()=>{
 if(demo)return;
 try{
 let req=db.transaction('sessions','readwrite').objectStore('sessions').put({games,person,gameID,at,view},'last');
 req.onerror=()=>toast('Storage is full. Export the PGN before closing.')
 }catch{toast('Could not save locally. Export the PGN before closing.')}
 },soon?15:450)
}
function stopJobs(){
 engine?.terminate();engine=null;busy=null;batch=false;queue=[];clearTimeout(progressTimer);progressTimer=null
}
function schedule(deep=false){
 stopJobs();
 let seq=g.moves.map((m,i)=>i).filter(i=>!g.r[i]||g.r[i].level<defaults||(!demo&&!fishUnavailable&&!g.r[i].engine));
 if(at>=0&&deep){queue.push({id:gameID,level:2,seq:[at]});seq=seq.filter(i=>i!==at)}
 if(seq.length)queue.push({id:gameID,level:defaults,seq:seq.sort((i,j)=>abs(i-at)-abs(j-at))});
 if(queue.length)runNext();else footUI()
}
function startBatch(){
 stopJobs();
 games.forEach((z,id)=>{
 let c=who(z,person);if(!c||profileSide&&c!==profileSide)return;
 let seq=z.moves.map((m,i)=>i).filter(i=>!z.r?.[i]);if(seq.length)queue.push({id,level:0,seq})
 });batch=true;jobTotal=queue.length;jobDone=0;runNext();profileData()
}
function runNext(){
 if(!queue.length){
 let finished=batch;stopJobs();if(finished)toast('Batch review complete.');profileData();footUI();persist(true);if(page==='library')resultsUI();return
 }
 busy=queue.shift();let {id,level,seq}=busy,z=games[id];z.r??=[];
 if(!engine)engine=grader();
 engine.onmessage=e=>{
 let msg=e.data;if(msg.type==='error'){stopJobs();toast('Analysis stopped. '+msg.error);return}
 if(msg.type==='grade'){
  if(!z.r[msg.i]||z.r[msg.i].level<=msg.r.level)z.r[msg.i]=msg.r;
  if(page==='review'&&id===gameID){
   if(tab!=='ask'&&(msg.i===at||tab!=='coach'))detailUI(msg.i!==at);
   else footUI();
   if(msg.i===at)boardUI();chartUI()
  }
  if(!batch&&msg.i%8===0)persist(true)
 }
 if(msg.type==='done'){
  if(batch){jobDone++;if(jobDone%10===0)persist(true)}
  if(!progressTimer)progressTimer=setTimeout(()=>{progressTimer=null;profileData();if(page==='library')resultsUI()},550);
  runNext()
 }
 };
 engine.onerror=e=>{stopJobs();toast('Local search failed. '+(e.message||'Open the downloaded file in a full browser.'));footUI()};
 engine.postMessage({cmd:'analyze',game:{start:z.start,moves:z.moves},opt:levels[level],seq});footUI()
}
function jump(i,auto=false){
 if(!auto)halt();at=max(-1,min(g.moves.length-1,i));before=false;branch=tryIt=null;tabsUI();boardUI();detailUI();chartUI();persist()
}
function step(k,auto=false){
 if(!auto)halt();
 if(branch){branch.pos=max(0,min(branch.line.length,branch.pos+k));boardUI();detailUI(true)}
 else jump(at+k,auto)
}
function play(){
 if(autoplay){halt();boardUI();return}
 if(branch&&branch.pos===branch.line.length)branch.pos=0;
 else if(!branch&&at===g.moves.length-1)jump(-1);
 autoplay=setInterval(()=>{step(1,true);if(branch?branch.pos===branch.line.length:at===g.moves.length-1){halt();boardUI()}},1150);boardUI()
}
function retry(){
 if(at<0)return;
 halt();tab='coach';before=false;branch=null;tryIt={sq:null,msg:''};tabsUI();boardUI();detailUI();
 if(!g.r[at]||g.r[at].level<2)schedule(true)
}
function square(i){
 if(!tryIt)return;let p=ps[at];
 if(p.b[i]*p.c>0)tryIt.sq=tryIt.sq===i?null:i;
 else if(tryIt.sq!=null){
 let options=legal(p).filter(m=>from(m)===tryIt.sq&&to(m)===i);
 if(!options.length)tryIt.sq=null;
 else if(options.length>1){dialog('Promote to',`<div class="pack choices gap">${options.map(m=>btn('attempt '+m,art[prom(m)*p.c],'','aria-label="'+NAME[prom(m)]+'"')).join('')}</div>`);return}
 else{attempt(options[0]);return}
 }
 boardUI()
}
function attempt(m){
 if(modal.open)modal.close();
 let r=g.r[at],p=ps[at];if(!r){toast('Waiting for the search. Try again in a moment.');return}
 let won=m===r.best.line[0],a=snapshot(p,m,prevCapture(g,at));
 tryIt.sq=null;
 let f=san(p,m);
 tryIt.msg=won?f+' matches the best line at depth '+r.depth+'. '+(reasonLine(p,r.best,false)||a.body):f+' is legal. Tempo prefers another move at this depth. '+(a.risk||a.body);
 if(!won){
   let trial=m===g.moves[at]?r:search(p,m,{limit:24000,maxDepth:6},ps.slice(0,at).map(repKey)),note=coaching(p,m,trial,prevCapture(g,at));
   tryIt.trial=trial.actual;tryIt.msg=f+' · '+note.gr+' in a depth '+trial.depth+' check. '+note.body+' '+note.action;
   tryIt.extra=`<div class="gap">${variation(trial.actual,'trial','Your line')}</div>`+btn('hint','Show a hint','btn')
 }else tryIt.extra=btn('solution','Review solution','btn primary');
 boardUI();detailUI();toast(won?'Found it. '+f:'Reviewed '+f+'. You can try another move.')
}
function settings(){
 dialog('Analysis settings',`<p>Stockfish 19 Lite searches the position and separately checks the played move when needed. The listed budget applies per search. Tempo search is the fallback if Stockfish cannot load. Deeper scores are kept when you choose a faster mode.</p>
 ${levels.map((l,i)=>`<label class="option"><input name="mode" type="radio" value="${i}" ${defaults===i?'checked':''}><span>${levelNames[i]}<small>${fmtNum([2000,20000,200000][i])} nodes per move · up to depth ${[9,14,20][i]}</small></span></label>`).join('')}
 <label class="option"><input type="checkbox" id="arrows" ${arrows?'checked':''}><span>Show alternative arrows<small>Trace the suggested move on the game board.</small></span></label>
 <div class="gap">${btn('license','Stockfish source & GPLv3 license','link')}</div><p class="sub">Use the arrow keys to move, Space to play, F to flip, B for the position before the move and R to retry. Your latest imported collection is stored in this browser when available.</p>
 <div class="between">${btn('method',ic('info',16)+'Scoring guide','link')+btn('apply','Apply settings','btn primary')}</div>`)
}
function importUI(){
 halt();pending=null;
 dialog('Import games',`<div class="gap">${btn('chess','Import from Chess.com','btn primary')}</div><p>Choose one or more PGN files, or paste the moves of up to 1,000 standard games. Analysis runs in your browser.</p>
 <label class="drop" id="drop" for="files">${ic('upload',27)}<strong>Drop PGN files or browse</strong><small id="fileLabel">.pgn and .txt accepted</small></label><input id="files" type="file" accept=".pgn,.txt" multiple hidden>
 <label>Game notation<textarea id="raw" rows="6" placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 …" spellcheck="false"></textarea></label><div class="message" role="alert" id="err"></div>
 <div class="between gap">${btn('sampleText','Insert sample','link')+btn('read','Read games','btn primary','id="read"')}</div>
 <small>Only the main line is reviewed. Clock readings are kept. Side variations are skipped. FEN tags and unfinished games are supported.</small>`);
 let dz=$('drop');dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('over');loadFiles(e.dataTransfer.files)};
 $('files').onchange=e=>loadFiles(e.target.files)
}
async function loadFiles(fs){
 if(!fs.length)return;
 let read=$('read');read.disabled=true;
 try{
 let texts=await Promise.all(Array.from(fs).map(async f=>{let b=await f.arrayBuffer();let s=new TextDecoder().decode(b);if(s.includes('\uFFFD'))s=new TextDecoder('windows-1252').decode(b);return s}));
 if(!$('raw'))return;$('raw').value=texts.join('\n\n');$('fileLabel').textContent=fs.length===1?fs[0].name:fs.length+' files ready'
 }catch{$('err').textContent='Could not read this file. Paste the moves instead.'}finally{read.disabled=false}
}
function importRaw(){
 let raw=$('raw').value;if(!raw.trim()){$('err').textContent='Add a file or paste some moves first.';return}
 $('read').disabled=true;$('err').textContent='Checking legal moves…';importer?.terminate();importer=analysisWorker();
 function fail(s){if($('err')){$('err').textContent=s;$('read').disabled=false}importer?.terminate();importer=null}
 importer.onerror=e=>fail(e.message||'Open this app in a full browser to import games.');
 importer.onmessage=e=>{
 let {type,games:gs,errors,error,n,total}=e.data;if(type==='error')return fail(error);
 if(type==='count'){$('err').textContent=`Checking ${n} of ${total} games…`;return}
 if(!gs.length)return fail(errors.slice(0,5).join(' · '));
 importer.terminate();importer=null;pending=gs;let ns=namesOf(gs);
 dialog('Choose a player',`<p>Ready to analyze <b>${plural(gs.length,'game')}</b>. Named players are matched on either side of the board. For unnamed games, choose which color to profile.</p>
 <label>Player for the profile${personSelect('target',ns[0]?.k||'@white',ns)}</label>
 ${errors.length?`<details class="message" open><summary>${errors.length} games will be skipped</summary>${errors.slice(0,25).map(s=>'<p>'+esc(s)+'</p>').join('')}</details>`:''}
 <p class="sub">${demo?'Your sample games will be replaced.':'This replaces the current collection in this browser. Export first if you want to keep its annotations.'} Repeated games are counted as submitted.</p>
 <div class="between">${btn('import','Back','link')+btn('accept',gs.length===1?'Analyze game':'Build profile','btn primary')}</div>`)
 };importer.postMessage({cmd:'load',raw})
}
function accept(chessPlayer){
 stopJobs();let k=chessPlayer||$('target').value;games=pending;pending=null;names=namesOf(games);person=k;demo=false;profileSide=0;filter={q:'',p:0,player:false,style:''};modal.close();
 let which=games.findIndex(z=>who(z,k));openGame(max(0,which),0);
 if(games.length>1)show('profile');persist(true)
}
function saveFile(name,data,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function annotated(z){
 let h={Event:'?',Site:'?',Date:'????.??.??',Round:'?',White:z.players[1],Black:z.players[-1],...z.h,Result:z.result,Annotator:'Tempo'};
 let lines=Object.entries(h).map(([k,v])=>'['+k+' "'+String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/[\n\r]/g,' ')+'"]');
 let p=position(z.start),s='';
 for(let i=0;i<z.moves.length;i++){
  let m=z.moves[i],r=z.r?.[i],x=coaching(p,m,r,prevCapture(z,i));
  let note=(r?grade(r)+' · '+scoreFor(r.actual.v,p.c)+' · depth '+r.depth:'Position only')+'. '+[x.body,x.why,x.action,x.better].filter(Boolean).join(' ');
  if(r)note+=' Search line '+formatLine(lineInfo(p,r.actual.line))+'. '+coachingPoint(p,m,r)+' '+gameReply(z,i,p,r);
  let tick=timeInfo(z).ticks[i];for(const [tag,n] of [['clk',tick.left],['emt',tick.spent]])if(n!=null)note+=' [%'+tag+' '+Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+(n%60).toFixed(2).padStart(5,'0')+']';s+=label(p)+z.sans[i]+' {'+note.replace(/[{}]/g,'')+'} ';
  if(x.alt)s+='('+formatLine(lineInfo(p,r.best.line))+') ';
  p=after(p,m)
 }
 return lines.join('\n')+'\n\n'+s+z.result+'\n'
}
function exportData(){
 let a=profile(games,person,profileSide),count=g.r.filter(Boolean).length;
 dialog('Export analysis',`<p>Save a copy of your results. Move annotations include the current search depth and a legal alternative when available.</p>
 ${btn('pgn',ic('download')+'Current game · Annotated PGN','btn full')}<small>${count} of ${g.moves.length} moves graded. Other moves receive positional notes.</small>
 <div class="gap">${btn('csv',ic('download')+'Collection · Move CSV','btn full')+btn('report',ic('download')+'Player profile · JSON','btn full')}</div>
 <small>${esc(personName())} · ${a.n} matched games · ${fmtNum(a.graded)} graded player moves</small>`)
}
function csv(){
 let out=['Game,White,Black,Result,Opening,Turn,Side,Move,Phase,Style,Grade,PlayedWhiteScore,BestWhiteScore,BestMove,Line,Depth,Notes'];
 const cell=s=>{let v=String(s);if(/^\s*[=+\-@\t\r]/.test(v)&&!/^[-+]\d+(\.\d+)?$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 games.forEach((z,id)=>{
 let p=position(z.start);z.moves.forEach((m,i)=>{
 let r=z.r?.[i],c=p.c,x=r?coaching(p,m,r,prevCapture(z,i)):null;
 out.push([id+1,z.players[1],z.players[-1],z.result,z.opening,label(p),side(c),z.sans[i],z.ph[i],z.styles[c],r?grade(r):'Pending',r?scoreFor(r.actual.v,c):'',r?scoreFor(r.best.v,c):'',r?san(p,r.best.line[0]):'',r?formatLine(lineInfo(p,r.best.line)):'',r?.depth||'',x?[x.body,x.action,x.why,x.better].join(' '):''].map(cell).join(','));
 make(p,m)
 })
 });
 saveFile('Tempo-moves.csv','\uFEFF'+out.join('\r\n'),'text/csv')
}
function doAction(act){
 let [a,b,c]=act.split(' ');
 if(/^(calc|lab)/.test(a))return labAction(a,b,c);
 switch(a){
 case 'page':show(b);if(b==='review'&&!batch&&!busy&&g.r.filter(Boolean).length<g.moves.length)schedule();break;
 case 'game':openGame(+b);break;
 case 'askWorst':doAction('tab ask');askCoach(picks[2]);break;
 case 'discuss':openGame(+b,+c,mover(games[+b],+c));doAction('tab ask');askCoach(picks[1]);break;
 case 'prompt':askCoach(picks[+b]);break;
 case 'dictate':voice();break;
 case 'readback':readback();break;
 case 'ai':aiOptions();break;
 case 'enableAI':enableAI();break;
 case 'clearChat':if(!answerBusy){conversations.delete(g);chatUI()}break;
 case 'locate':jump(+b);break;
 case 'talkline':{let t=thread(g).log[+b];if(t?.line){halt();at=t.i;before=false;branch={key:'chat',pos:+c,line:t.line.map(y=>y.m)};boardUI();chartUI();footUI()}break}
 case 'license':dialog('Stockfish 19 Lite','<p>Stockfish.js 19.0.2 by Nathan Rugg and Chess.com, based on Stockfish by T. Romstad, M. Costalba, J. Kiiski, G. Linscott and contributors. Network by Chris Bao.</p><p><a target="_blank" rel="noopener" href="https://github.com/nmrugg/stockfish.js">Engine source and build instructions</a> · <a href="https://www.npmjs.com/package/stockfish/v/19.0.2" target="_blank" rel="noopener">Original package</a></p><pre style="white-space:pre-wrap">'+esc(SF_LICENSE)+'</pre>');break;
 case 'focus':openGame(+b,+c,mover(games[+b],+c));schedule(true);break;
 case 'study':openGame(+b,+c,mover(games[+b],+c));retry();if(g.r[at]){let level=skill([{z:g,c:view}]);let lesson=lessonFor(motif(g,at,g.r[at],ps[at]),{z:g,c:view,i:at},level);tryIt.msg=lesson.title+' · '+lesson.tip;detailUI()}break;
 case 'deepgame':deepGame();break;
 case 'example':openGame(+b,+c);retry();break;
 case 'pg':filter.p+=+b;resultsUI();scrollTo(0,0);break;
 case 'tab':tab=b;tryIt=null;before=false;branch=null;halt();tabsUI();boardUI();detailUI();break;
 case 'jump':case 'inspect':tab='coach';jump(+b);break;
 case 'line':{halt();before=false;let trial=b==='trial'?tryIt?.trial:null;if(!trial&&!g.r[at]?.[b])break;tryIt=null;branch={key:b,pos:+c,line:(trial||g.r[at][b]).line};boardUI();detailUI(true);break}
 case 'back':jump(at);break;
 case 'flip':flip=!flip;boardUI();break;
 case 'before':if(at>=0&&!branch&&!tryIt){halt();before=!before;boardUI()}break;
 case 'prev':step(-1);break;
 case 'next':step(1);break;
 case 'first':step(-1e6);break;
 case 'last':step(1e6);break;
 case 'play':play();break;
 case 'retry':retry();break;
 case 'hint':if(tryIt&&g.r[at]){let p=ps[at],m=g.r[at].best.line[0];tryIt.msg='Look at the '+describe(p,from(m))+'. '+(san(p,m).match(/[+#]/)?'Can it give check?':taken(p,m)?'Find a capture.':'Consider a quiet move.');detailUI()}break;
 case 'square':square(+b);break;
 case 'attempt':attempt(+b);break;
 case 'solution':doAction('line best 1');break;
 case 'close':modal.close();break;
 case 'settings':halt();settings();break;
 case 'method':method();break;
 case 'apply':defaults=+modal.querySelector('[name=mode]:checked').value;arrows=$('arrows').checked;modal.close();if(!batch)schedule();render();break;
 case 'deep':if(at>=0){branch=null;schedule(true);boardUI();detailUI(true)}break;
 case 'chess':chessUI();break;
 case 'import':chessRequest?.abort();importer?.terminate();importer=null;importUI();break;
 case 'sampleText':$('raw').value=SAMPLE;break;
 case 'read':importRaw();break;
 case 'accept':accept();break;
 case 'batch':startBatch();break;
 case 'stop':stopJobs();persist(true);profileData();break;
 case 'demo':samples();break;
 case 'export':halt();exportData();break;
 case 'pgn':saveFile('Tempo-review.pgn',annotated(g),'application/x-chess-pgn');modal.close();break;
 case 'csv':modal.close();toast('Preparing your move table…');setTimeout(()=>{csv();toast('Move table ready.')},40);break;
 case 'report':{let a=profile(games,person,profileSide);saveFile('Tempo-profile.json',JSON.stringify({player:personName(),color:profileSide?side(profileSide):'Both',...a,openings:[...a.openings.values()]},null,2),'application/json');modal.close();break}
 }
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(el&&!el.disabled)doAction(el.dataset.act)});
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('textarea,input,select')||page!=='review'||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key===' '&&e.target.closest('button'))return;
 let a={ArrowLeft:'prev',ArrowRight:'next',Home:'first',End:'last',' ':'play',f:'flip',b:'before',r:'retry',Escape:'back'}[e.key];if(a){e.preventDefault();doAction(a)}
});
document.addEventListener('change',e=>{
 let v=e.target.value;
 switch(e.target.id){
 case 'view':view=+v;flip=view<0;persist();reviewUI();break;
 case 'person':if(batch)stopJobs();person=v;profileSide=0;profileUI();persist();break;
 case 'pside':if(batch)stopJobs();profileSide=+v;profileData();break;
 case 'style':filter.style=v;filter.p=0;resultsUI();break;
 case 'only':filter.player=v==='player';filter.p=0;resultsUI();break
 }
});
document.addEventListener('input',e=>{if(e.target.id==='query'){filter.q=e.target.value;filter.p=0;resultsUI()}});
modal.addEventListener('close',()=>{calcClose();chessRequest?.abort();importer?.terminate();importer=null;modal.innerHTML=''});
function samples(){
 demo=true;names=[];filter={q:'',p:0,player:false,style:''};profileSide=0;
 games=splitGames(SAMPLE).map(parseGame);names=namesOf(games);person='morgan';games[0].r=DEMO_RESULTS;openGame(0,30,1)
}
function startup(){
 samples();
 try{
  let req=indexedDB.open('tempo-coach-1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('sessions');
  req.onsuccess=()=>{
   db=req.result;let read=db.transaction('sessions').objectStore('sessions').get('last');
   read.onsuccess=()=>{let last=read.result;if(!last||!demo||modal.open&&!modal.classList.contains('labDialog')||page!=='review')return;
    games=last.games;demo=false;names=namesOf(games);person=last.person;openGame(last.gameID,last.at,last.view);toast('Restored your last collection from this browser.');if(modal.open&&!lab)calcMenu()
   }
  }
 }catch{}
}
startup()
if(typeof location!=='undefined'&&location.hash==='#calculation')calcMenu()

// Cooperative execution for browsers without Worker support.
function analysisWorker(){
 try{if(workerURL)return new Worker(workerURL)}catch{}
 let closed=false;
 const handle={terminate(){closed=true},postMessage(task){
  const send=obj=>{if(!closed)handle.onmessage({data:obj})};
  function deferred(fn){setTimeout(()=>{if(!closed)try{fn()}catch(e){send({type:'error',error:e.message})}},0)}
  if(task.cmd==='load'){
   deferred(()=>{
    const records=splitGames(task.raw),games=[],errors=[];let index=0;
    if(!records.length||records.length>1000)throw Error('Enter between 1 and 1,000 games.');
    function readNext(){
     for(let b=0;b<8&&index<records.length;b++,index++){
      try{games.push(parseGame(records[index]))}catch(e){errors.push('Game '+(index+1)+' · '+e.message)}
     }
     send({type:'count',n:index,total:records.length});if(index<records.length)deferred(readNext);else send({type:'loaded',games,errors})
    }readNext()
   })
  }else{
   let ps=replay(task.game),hashes=ps.map(repKey),k=0;
   function next(){
    let i=task.seq[k++],r=search(ps[i],task.game.moves[i],task.opt,hashes.slice(0,i));r.level=task.opt.level;send({type:'grade',i,r});
    if(k<task.seq.length)deferred(next);else send({type:'done'})
   }deferred(next)
  }
 }};
 return handle
}
