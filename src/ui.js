const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 btn=(act,label,cls='btn',other='')=>`<button type="button" class="${cls}" data-act="${esc(act)}" ${other}>${label}</button>`,
 icon=(k,act,name,cls='icon',disabled=false)=>btn(act,ic(k,20),cls,`title="${esc(name)}" aria-label="${esc(name)}" ${disabled?'disabled':''}`),
 sel=(id,values,v,label)=>`<span class="sel"><select aria-label="${esc(label)}" id="${id}">${values.map(([key,s])=>`<option value="${esc(key)}" ${String(key)===String(v)?'selected':''}>${esc(s)}</option>`).join('')}</select>${ic('down',16)}</span>`,
 pct=(a,b)=>b?Math.round(100*a/b)+'%':'—',stat=(v,s)=>`<div class="stat"><strong>${esc(v)}</strong><small>${esc(s)}</small></div>`,
 fmtNum=n=>n.toLocaleString('en-US'),point=c=>`<i class="point ${c>0?'w':'b'}"></i>`,plural=(n,w)=>n+' '+w+(n===1?'':'s');
const tones={'Best':['#168557','#def4e6','★'],'Checkmate':['#098565','#d9f3e9','#'],'Excellent':['#217267','#e2f3ed','!'],'Good':['#3870a1','#e6effa','✓'],'Inaccuracy':['#a86805','#fff1d5','?!'],'Mistake':['#c75d17','#ffead7','?'],'Blunder':['#c53f40','#ffdfdf','??'],'Missed mate':['#a13d89','#fae6f5','×'],'Forced':['#586982','#e7edf3','□'],'Forced loss':['#786384','#f1ebf4','–'],'Analyzing':['#65746e','#eaf1ed','…']};
function chip(gr,mini=false){let [tone,tint,s]=tones[gr];return `<span title="${gr}" style="--tone:${tone};--tint:${tint}" class="${mini?'dot mini':'chip'}">${mini?s:'<span class="dot">'+s+'</span>'+gr}</span>`}
const main=$('main'),modal=$('modal'),header=$('header'),workerURL=(()=>{try{return URL.createObjectURL(new Blob([$('worker').textContent],{type:'text/javascript'}))}catch{return null}})();
let games=[],names=[],person='@white',demo=true,gameID=0,g,ps,at=0,view=1,flip=false,tab='coach',page='review',branch=null,tryIt=null,before=false,autoplay=null,toastTimer,engine=null,importer=null,queue=[],batch=false,busy=null,pending=null,profileSide=0,defaults=1,arrows=false,db=null,saveTimer,jobDone=0,jobTotal=0,filter={q:'',style:'',player:false,p:0},lastError='',progressTimer;
const levels=[{level:0,limit:3000,maxDepth:5},{level:1,limit:60000,maxDepth:8},{level:2,limit:460000,maxDepth:11}],levelNames=['Quick','Standard','Deep'];
function toast(s){let t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',3900)}
function dialog(title,html){modal.innerHTML=`<div class="between"><h2>${title}</h2>${icon('close','close','Close')}</div>${html}`;if(!modal.open)modal.showModal()}
function halt(){clearInterval(autoplay);autoplay=null}
function headerUI(){
 header.innerHTML=btn('page review',logo+'Tempo','wordmark','aria-label="Tempo home"')+
 '<nav class="nav">'+[['review','review','Game review'],['library','games','Games'],['profile','profile','Player profile']].map(([id,k,t])=>btn('page '+id,ic(k)+t,page===id?'active':'')).join('')+'</nav>'+
 `<div class="row">${icon('settings','settings','Analysis settings')+btn('import','PGN','btn')+btn('chess','Import Chess.com','btn primary')}</div>`
}
function render(){
 headerUI();if(page==='review')reviewUI();if(page==='library')libraryUI();if(page==='profile')profileUI()
}
function show(id){halt();page=id;branch=tryIt=null;before=false;render();scrollTo(0,0)}
function openGame(id,index,sideChoice){
 halt();gameID=id;g=games[id];g.r??=[];ps=replay(g);at=index??0;view=sideChoice||who(g,person)||1;flip=view<0;tab='coach';show('review');schedule();persist()
}
function reviewUI(){
 main.innerHTML=`<div class="between toolbar"><div class="row"><button class="headingselect" data-act="page library" title="Choose a game"><span class="cut">${esc(g.opening)}</span>${ic('down',18)}</button>${demo?'<span class="badge demo">Demo</span>':''}</div>
 <div class="row"><span class="sub">Perspective</span><label class="selectbox">${point(view)}<span class="cut">${esc(g.players[view])}</span>${ic('down',15)}<select id="view" aria-label="Player perspective">${[1,-1].map(c=>`<option value="${c}" ${view===c?'selected':''}>${side(c)} · ${esc(g.players[c])}</option>`).join('')}</select></label>${icon('download','export','Export analysis')}</div></div>
 <div class="workspace"><section class="boardarea" aria-label="Replay board" id="left"></section>
 <section class="right"><div class="card pane"><nav class="tabrow" id="tabs"></nav><div class="scroll" id="detail"></div><div id="foot" class="bottom"></div></div><div class="card chartbox" id="graph"></div></section></div>`;
 boardUI();tabsUI();detailUI();chartUI()
}
function tabsUI(){$('tabs').innerHTML=[['coach','coach','Coach'],['ask','line','Ask coach'],['moves','list','Moves'],['report','report','Game report']].map(([k,i,s])=>btn('tab '+k,ic(i)+s,k===tab?'active':'')).join('')}
function player(c){
 let h=g.h,rating=h[side(c)+'Elo'],r=g.result,score=r==='*'?'':r==='1/2-1/2'?'½':(r==='1-0')===(c===1)?'1':'0';
 return `<div class="player row"><span class="avatar ${c<0?'black':''}">${art[c*6]}</span><strong class="cut">${esc(g.players[c])}</strong>${rating&&rating!=='?'?'<small class="hideMid">'+esc(rating)+'</small>':''}${view===c?'<span class="badge green">'+g.styles[c]+'</span>':''}<span class="grow"></span><span class="score">${score}</span></div>`
}
function boardUI(){
 if(!$('left'))return;
 let q=ps[at+1],m=g.moves[at],r=g.r[at],v=r?r.actual.v*mover(g,at):null;
 if(before||tryIt){q=ps[at];m=g.moves[at-1];v=r&&!tryIt?r.best.v*mover(g,at):null}
 if(branch){q=ps[at];for(let k=0;k<branch.pos;k++)q=after(q,branch.line[k]);m=branch.line[branch.pos-1];v=null}
 let selected=tryIt?.sq,allowed=selected==null?[]:legal(q).filter(n=>from(n)===selected).map(to),check=inCheck(q),html='';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
 let i=(flip?y:7-y)*16+(flip?7-x:x),a=q.b[i],lit=m&&(i===from(m)||i===to(m)),marked=r&&m&&i===to(m)&&!tryIt&&!branch&&!before,
 gr=marked&&grade(r),mark=marked?`<span class="boardmark" style="--tone:${tones[gr][0]}">${tones[gr][2]}</span>`:'';
 let cont=`${x===0?'<span class="coord">'+(rank(i)+1)+'</span>':''}${y===7?'<span class="coord file">'+FILE[file(i)]+'</span>':''}${a?art[a]:''}${mark}`;
 let cl=`square ${(x+y)%2?'dark':''} ${lit?'lit':''} ${check&&i===king(q,q.c)?'checked':''} ${i===selected?'pick':''} ${allowed.includes(i)?'hint':''} ${a?'occupied':''}`;
 html+=tryIt?btn('square '+i,cont,cl,`aria-label="${sq(i)} ${a?side(sgn(a))+' '+piece(q,i):''}"`):`<div class="${cl}" title="${sq(i)} ${a?side(sgn(a))+' '+piece(q,i):''}">${cont}</div>`
 }
 if(arrows&&r&&!branch&&!tryIt&&r.best.line[0]!==g.moves[at]){
 let n=r.best.line[0],xy=t=>[(flip?7-file(t):file(t))+.5,(flip?rank(t):7-rank(t))+.5],a=xy(from(n)),b=xy(to(n));
 html+=`<svg class="overlay" viewBox="0 0 8 8"><defs><marker id="tip" markerWidth="3" markerHeight="3" refX="2.25" refY="1.5" orient="auto"><path fill="#065d4a" d="M0 0 3 1.5 0 3Z"/></marker></defs><path d="M${a.join(' ')} L${b.join(' ')}" stroke="#065d4a" stroke-width=".16" stroke-linecap="round" marker-end="url(#tip)" opacity=".85"/></svg>`
 }
 let first=branch?!branch.pos:at===-1,last=branch?branch.pos===branch.line.length:at===g.moves.length-1;
 let meter=v==null?50:max(4,min(96,50+46*Math.tanh(v/480)));
 $('left').innerHTML=player(flip?1:-1)+`<div class="boardrow"><div class="meter ${flip?'flip':''}" title="White evaluation · ${fmt(v)}"><i style="height:${meter}%"></i><span class="${(v<0)!==flip?'top':''} ${v<0?'inv':''}">${v==null?'':fmt(v)}</span></div><div class="board ${tryIt?'interactive':''}">${html}</div></div>`+player(flip?-1:1)+
 `<div class="controls">${icon('flip','flip','Flip board (F)','control')}<div class="pack">${icon('first','first','Go to start (Home)','control',first)+icon('prev','prev','Previous move (Left)','control',first)+icon(autoplay?'pause':'play','play',autoplay?'Pause':'Play moves (Space)','control play')+icon('next','next','Next move (Right)','control',last)+icon('last','last','Go to end (End)','control',last)}</div>${icon('eye','before',before?'Show position after the move':'Show position before the move (B)',before?'control play':'control',at<0||!!branch||!!tryIt)}</div>`+
 (before?`<div class="reviewflag">Before ${notation(g,at)}${btn('before','Show move','link')}</div>`:branch?`<div class="reviewflag">${branch.key==='trial'?'Your line':'Variation'} · ${branch.pos} of ${branch.line.length}${btn('back','Back to game','link')}</div>`:tryIt?`<div class="reviewflag">${side(q.c)} to play${btn('back','Show move','link')}</div>`:'')
}
const prevCapture=(g,i)=>g.sans[i-1]?.includes('x')?g.moves[i-1]:0;
const rich=s=>esc(s).replace(/(^|\s|\()((?:\d+\.(?:\.\.)?)?(?:[KQBNR]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QBNR])?|O-O(?:-O)?)[+#]?)(?=[.,\s)]|$)/g,'$1<b>$2</b>');
function variation(r,key,title){
 let line=lineInfo(ps[at],r.line);
 return `<div class="variation"><div class="between"><div class="eyebrow">${ic('line',16)}${title}</div><span class="eval">${scoreFor(r.v,ps[at].c)}</span></div><div class="varrow">${line.map((x,i)=>btn('line '+key+' '+(i+1),`${!i||x.c===1?'<small>'+x.n+'</small>':''}${x.s}`,branch?.key===key&&branch.pos===i+1?'chosen':'','title="Show on board"')).join('')}</div></div>`
}
function footUI(){
 if(!$('foot'))return;
 let r=g.r[at],count=g.r.filter(Boolean).length,here=busy?.id===gameID&&busy?.level===2;
 $('foot').innerHTML=tryIt?btn('back','Reveal analysis','link')+btn('hint','Give me a hint','link'):
 `<span class="row" style="gap:5px">${ic('bolt',15)}${r?'Depth '+r.depth+(r.level===2?' · Deep':r.level===0?' · Quick':''):count+' / '+g.moves.length+' moves'}</span>${btn('deep',here?'Deep · '+g.r.filter(q=>q?.level===2).length+' done':ic('search',15)+'Look deeper','link',here||at<0?'disabled':'')}${btn('retry',ic('retry',16)+'Retry','link',at<0?'disabled':'')}`
}
function detailUI(preserve=false){
 if(!$('detail'))return;
 let d=$('detail'),top=d.scrollTop,r=g.r[at],p=ps[at],m=g.moves[at];footUI();
 d.className='scroll '+(tab==='moves'?'movelist':'pad');
 if(tab==='ask'){chatUI();return}if(tab==='moves')d.innerHTML=movesUI();
 else if(tab==='report')d.innerHTML=reportUI();
 else if(at<0)d.innerHTML=`<div class="eyebrow">Starting position</div><h2 class="topic">${esc(g.opening)}</h2><p>${side(ps[0].c)} to move. Step through the game with the board controls or the left and right keys.</p><div class="gap">${btn('next','Review first move','btn primary')}</div>`;
 else if(tryIt)d.innerHTML=`<div class="eyebrow">Practice · ${g.ph[at]}</div><h2 class="topic">${side(p.c)} to move</h2><p>Select a piece and then a highlighted square. Find the strongest continuation from the position before move ${p.full}.</p><div class="panelnote">${esc(tryIt.msg||'Start with checks, captures and threats. What could the opponent play next?')}</div>${tryIt.extra||''}`;
 else{
 let x=coaching(p,m,r,prevCapture(g,at)),lesson=coachingPoint(p,m,r),inGame=gameReply(g,at,p,r);
 d.innerHTML=`<div class="movehead"><div class="row"><h1>${label(p)} ${g.sans[at]}</h1>${chip(x.gr)}</div><span class="sub">${g.ph[at]}</span></div>
 ${clockText(g,at)}<div class="engineRow"><small>${r?esc(r.engine||"Tempo search")+" · depth "+r.depth:"Analyzing move…"}</small>${btn("tab ask","Ask coach","chatStart")}</div><div class="motifs">${x.tags.slice(0,4).map(t=>'<span class="tag">'+t+'</span>').join('')}${r&&x.alt?`<span class="sub" style="margin-left:auto" title="Evaluation from White’s perspective">Best <b>${scoreFor(r.best.v,p.c)}</b> · Played <b>${scoreFor(r.actual.v,p.c)}</b></span>`:''}</div>
 <div class="copy"><h2 class="topic">${x.heading}</h2><p>${rich(x.body)}</p>
 ${x.action?'<p>'+rich(x.action)+'</p>':''}
 ${r?variation(r.actual,'actual',x.concern?'After the move':'Best continuation'):`<div class="panelnote">${busy?'Calculating replies locally…':'Analysis is paused.'}</div>`}
 ${x.alt&&x.concern?`<h2 class="topic">Try ${x.choice} instead</h2><p>${rich(x.better)}</p>${variation(r.best,'best','Preferred line')}`:''}
 ${r?`<div class="more"><p class="sub" style="margin:0">${rich(x.why)}</p></div>`:''}
 ${lesson||inGame?`<details class="more"><summary>Study this decision</summary>${lesson?'<p>'+rich(lesson)+'</p>':''}${inGame?'<p>'+rich(inGame)+'</p>'+btn('inspect '+(at+1),'Review '+notation(g,at+1),'link'):''}</details>`:''}
 ${x.alt&&!x.concern?`<details class="more" ${branch?.key==='best'?'open':''}><summary>Compare with ${x.choice}</summary><p>${rich(x.better)}</p>${variation(r.best,'best','Alternative')}</details>`:''}${largeMiss(r)?'<div class="timebox">'+focusedLesson(g,p.c,at)+'</div>':''}</div>`
 }
 d.scrollTop=preserve?top:0;
 if(tab==='moves'&&!preserve){let a=d.querySelector('.selected');if(a)d.scrollTop=a.offsetTop-d.offsetTop-d.clientHeight*.4}
}
function movesUI(){
 let out='';for(let i=0;i<g.moves.length;){
  if(i===0||g.ph[i]!==g.ph[i-1])out+='<div class="phase">'+g.ph[i]+'</div>';
  let num=moveNo(g,i);out+='<div class="mvrow"><small>'+num+'.</small>';
  for(let c of [1,-1]){
   if(i<g.moves.length&&mover(g,i)===c){
    let r=g.r[i];out+=btn('jump '+i,g.sans[i]+(timeInfo(g).ticks[i].spent!=null?'<span class="spent">'+timeLabel(timeInfo(g).ticks[i].spent)+'</span>':'')+(r?chip(grade(r),true)+'<small>'+scoreFor(r.actual.v,c)+'</small>':''),at===i?'selected':'');i++
   }else out+='<span></span>'
  }out+='</div>'
 }return out+'<div class="empty">'+g.result+'</div>'
}
function chartUI(){
 if(!$('graph'))return;
 let w=500,h=76,n=g.moves.length,x=i=>(i+.5)*w/n,y=i=>h/2-35*Math.tanh(((g.r[i]?.actual.v||0)*mover(g,i))/380),done=g.r.filter(Boolean).length;
 let path='',markers='';
 for(let i=0;i<n;i++){
  if(!g.r[i])continue;
  let a=x(i),b=y(i);path+=(!g.r[i-1]?'M':'L')+a+','+b+' ';
  if(lossOf(g.r[i])>=110)markers+=`<circle cx="${a}" cy="${b}" r="3.7" fill="${tones[grade(g.r[i])][0]}" stroke="white" stroke-width="1.3"/>`
 }
 let current=at>=0?x(at):0,ct=g.r[at];
 let ticks=[...new Set(Array.from({length:6},(_,i)=>Math.round(i*(moveNo(g,n-1)-g.number)/5)+g.number))];
 $('graph').innerHTML=`<div class="between"><h3>Evaluation</h3><span class="sub">${done===n?'White’s perspective':done+' of '+n+' moves reviewed'}</span></div><div class="chart" id="curve" aria-label="Click a position on the evaluation chart"><svg viewBox="0 0 500 76" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#379076" stop-opacity=".45"/><stop offset="1" stop-color="#379076" stop-opacity=".05"/></linearGradient></defs><rect width="500" height="76" rx="6" fill="#f2f5f1"/><path stroke="#bfcac2" stroke-dasharray="4 4" d="M0 38H500"/>${done===n?'<path d="'+path+'L500,'+y(n-1)+'V76H0V'+y(0)+'Z" fill="url(#area)"/>':''}<path d="${path}" stroke="#218468" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>${markers}<path d="M${current} 0V76" stroke="#193c30" stroke-width="1.6"/>${ct?`<circle cx="${current}" cy="${y(at)}" r="5" fill="#155d48" stroke="white" stroke-width="2"/>`:''}</svg><span class="chart-tip" id="tipbox"></span></div><div class="axis">${ticks.map(t=>'<span>'+t+'</span>').join('')}</div>`;
 let el=$('curve'),pick=e=>max(0,min(n-1,Math.floor((e.clientX-el.getBoundingClientRect().left)/el.clientWidth*n)));
 el.onclick=e=>{tab='coach';jump(pick(e))};
 el.onmousemove=e=>{let i=pick(e),t=$('tipbox'),r=g.r[i];t.style.display='block';t.style.left=max(16,min(84,x(i)/5))+'%';t.textContent=notation(g,i)+(r?' · '+scoreFor(r.actual.v,mover(g,i)):'')};
 el.onmouseleave=()=>{$('tipbox').style.display='none'}
}
