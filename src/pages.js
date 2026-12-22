function styleReason(g,c){
 let t=g.stats[c],o=g.stats[-c],type=g.styles[c];
 return ({
 Attacking:`${side(c)} gave ${plural(t.check,'check')} and added pressure around the king or gave check on ${t.pressure} of ${t.n} turns. ${side(-c)} gave ${o.check} checks in return.`,
 Defending:`${side(c)} answered ${plural(t.evade,'check')}. On ${t.guard} of ${t.n} turns, ${side(c)} answered check, saved an attacked piece or reinforced a target. ${side(-c)} created king pressure on ${o.pressure} turns.`,
 Counterattacking:`${side(c)} combined defense and fresh king pressure on ${t.counter} turns, out of ${t.guard} defensive moves.`,
 Simplifying:`${side(c)} made ${plural(t.capture,'capture')} in ${t.n} moves, including ${plural(t.trade,'recapture')} on the square of the preceding capture.`,
 Endgame:`${t.end} of ${t.n} turns came with little non-pawn material left. There were ${t.pass} passed-pawn advances.`,
 Tactical:`${side(c)} gave ${plural(t.check,'check')} and attacked a new non-pawn target on ${t.hit} turns in ${t.n} moves.`,
 Positional:`${side(c)} occupied or added control of the four central squares on ${t.center} of ${t.n} turns, with only ${plural(t.check,'check')}.`,
 Balanced:`${side(c)} played ${t.n} moves, with ${t.pressure} turns applying king pressure and ${t.guard} defensive turns. No single theme dominates this sample.`,
 'No moves':side(c)+' did not move in this fragment.'
 })[type]
}
function reportUI(){
 let c=view,t=g.stats[c],list=g.moves.map((m,i)=>i).filter(i=>mover(g,i)===c&&g.r[i]),counts={},issues=list.filter(i=>lossOf(g.r[i])>=55||grade(g.r[i])==='Missed mate').sort((a,b)=>lossOf(g.r[b])-lossOf(g.r[a])).slice(0,5);
 list.forEach(i=>{let k=grade(g.r[i]);counts[k]=(counts[k]||0)+1});
 let evidence=g.styles[c]==='Defending'?t.def:t.app;
 return `<div class="report"><div class="between"><strong class="cut">${esc(g.players[c])} · ${side(c)}</strong><span class="badge green">${outcome(g,c)}</span></div>
 <div class="gap">${btn("askWorst","Ask about my biggest mistake","btn primary")}</div>${decisionReview(g,c)}${reportClock(g,c,gameID)}<h2 class="topic">${g.styles[c]}</h2><p>${styleReason(g,c)}</p>
 <div class="row wrapline">${evidence.slice(-5).map(i=>btn('inspect '+i,notation(g,i),'badge green')).join('')}</div>
 <div class="stats">${stat(t.capture,'Captures')+stat(t.check,'Checks')+stat(t.guard,'Defensive turns')}</div>
 <h3>Move quality · ${list.length} of ${t.n}</h3>
 <div class="row wrapline">${Object.entries(counts).map(([gr,n])=>`<span>${chip(gr)} <strong>${n}</strong></span>`).join('')}</div>
 <h3>Positions to revisit</h3>${issues.map(i=>btn('inspect '+i,notation(g,i)+chip(grade(g.r[i])),'pickrow')).join('')||'<small>No significant misses found in the reviewed moves.</small>'}
 <h3>${side(-c)} · ${g.styles[-c]}</h3><p>${styleReason(g,-c)}</p>
 <small>Style describes observed play, including forced replies. Change the perspective above to review the other player.</small></div>`
}
function personSelect(id,selected,ns=names){return sel(id,[...ns.map(o=>[o.k,o.s+' ('+o.n+')']),['@white','All White sides'],['@black','All Black sides']],selected,'Player to profile')}
function personName(){return names.find(o=>o.k===person)?.s||(person==='@white'?'All White sides':'All Black sides')}
function libraryUI(){
 let styles=[...new Set(games.flatMap(z=>Object.values(z.styles)))].sort();
 main.innerHTML=`<div class="between topline"><div><h1 class="pagehead">${demo?'Sample games':'Games'}</h1><small>${plural(games.length,'game')} in this collection</small></div><div class="row">${demo?'':btn('demo','View samples','btn')}${btn('export',ic('download')+'Export','btn')}</div></div>
 <div class="filters"><input type="search" aria-label="Search games" id="query" value="${esc(filter.q)}" placeholder="Search players, event or opening">${sel('style',[['','All styles'],...styles.map(t=>[t,t])],filter.style,'Game style')+sel('only',[['all','All games'],['player',personName()+' only']],filter.player?'player':'all','Game selection')}</div>
 <div id="results"></div>`;resultsUI()
}
function resultsUI(){
 let ids=games.map((_,i)=>i).filter(i=>{
 let z=games[i],c=who(z,person);
 return (!filter.player||c)&&(!filter.style||z.styles[c||1]===filter.style)&&normalize([z.players[1],z.players[-1],z.h.Event,z.h.Date,z.opening].join(' ')).includes(normalize(filter.q))});
 let n=Math.ceil(ids.length/25);filter.p=max(0,min(filter.p,n-1));
 $('results').innerHTML=`<div class="card gamegrid"><div class="gamelink eyebrow"><span>White · Black</span><span>Opening</span><span>Style</span><span>Result</span><span>Turns</span></div>
 ${ids.slice(filter.p*25,filter.p*25+25).map(i=>{
 let z=games[i],c=who(z,person)||1;
 return btn('game '+i,`<span><strong>${esc(z.players[1])} · ${esc(z.players[-1])}</strong><small>${esc([timeInfo(z).control,z.h.Event,z.h.Date].filter(v=>v&&v!=='?'&&!v.includes('??')).join(' · ')||'Game '+(i+1))}</small></span><span class="cut">${esc(z.opening)}</span><span><span class="tag">${z.styles[c]}</span><small>${side(c)}</small></span><span>${z.result}</span><span>${z.moves.length}<small>${z.r?.filter(Boolean).length||0} graded</small></span>`,'gamelink')
 }).join('')||'<div class="empty">No games match these filters.</div>'}</div>
 ${n>1?`<div class="pagebar">${icon('prev','pg -1','Previous games','icon',!filter.p)}Page ${filter.p+1} of ${n}${icon('next','pg 1','More games','icon',filter.p===n-1)}</div>`:''}`
}
function bar(s,n,d,unit=''){
 return `<div class="statline"><div class="between"><span>${esc(s)}</span><strong>${fmtNum(n)}${unit} · ${pct(n,d)}</strong></div><div class="track"><i style="width:${d?100*n/d:0}%"></i></div></div>`
}
function profileUI(){
 main.innerHTML=`<div class="between topline"><div><h1 class="pagehead">Player profile</h1><small>${demo?'Sample collection · ':''}Based on recorded moves</small></div><div class="row wrapline">${personSelect('person',person)+sel('pside',[[0,'Both colors'],[1,'As White'],[-1,'As Black']],profileSide,'Filter side')+icon('download','export','Export player profile')}</div></div><div id="data"></div>`;
 profileData()
}
function profileData(){
 if(!$('data'))return;
 let a=profile(games,person,profileSide),t=a.t,styles=Object.entries(a.styles).sort((x,y)=>y[1]-x[1]),opening=[...a.openings.values()].sort((x,y)=>y.n-x.n).slice(0,8),n=a.n;
 if(!n){$('data').innerHTML='<div class="card empty">No moves for this player and color. Select a different player or color above.</div>';return}
 let matches=games.filter(z=>who(z,person)&&(!profileSide||who(z,person)===profileSide)),ready=matches.every(z=>z.r?.filter(Boolean).length===z.moves.length);
 let note=a.n<10?'Small sample. Treat this as a description of these games.':'The style label describes the most frequent game pattern.';
 let priority=Object.entries(a.phase).filter(([,v])=>v.errors).sort((x,y)=>y[1].errors-x[1].errors)[0];
 let patterns=Object.entries(a.patterns).sort((x,y)=>y[1].n-x[1].n);
 let lessons={'Missed checkmate':'List every check first, then try the hardest block or escape.','Allowed checkmate':'Before committing, give the other side a free turn in your head and test every check.','Immediate capture on the landing square':'Count attackers and legal recaptures on the destination. Look for a pinned defender before trusting the count.','Responding to check':'Compare king moves, interpositions and captures of the checker.','Choice of capture':'Calculate one move beyond the last recapture. Check for a forcing move in the middle.','Opening decisions':'Compare the developing move with the direct threat and check which pieces are still asleep.','Endgame decisions':'Count pawn races and check opposition before every king move.','Other middlegame decisions':'Identify the opponent’s strongest reply before choosing a plan.'};
 let task=priority?`Start with the ${priority[0].toLowerCase()}. It accounts for ${priority[1].errors} of ${a.issues} large misses. Replay the examples below before reading the line.`:a.graded?'No large misses found yet in the evaluated sample. Try a deeper review of a close decision.':'Run the move review to find missed tactics and compare performance by phase.';
 let trend=t.pressure>t.guard?`You created king pressure more often than you played defensive moves. Before committing to a check, identify the defender that can block or trade your attacker.`:
 t.guard>t.pressure?`Defensive turns outnumbered moves creating king pressure. In each of these positions, look for a check or capture that also solves the threat.`:
 `Attacking and defensive turns are level in this sample. Compare the resulting position after a trade with the position after keeping the tension.`;
 $('data').innerHTML=`<div class="card summary"><div class="eyebrow">${esc(personName())} · Most frequent style</div><h2>${styles[0][0]} in ${styles[0][1]} of ${plural(n,'game')}</h2><div class="sub">${a.white} as White · ${a.black} as Black · ${fmtNum(t.n)} moves · ${note}</div>
 <div class="stats">${stat(fmtNum(n),'Games')+stat(a.w+' / '+a.d+' / '+a.l,'Wins / draws / losses')+stat(pct(a.w+.5*a.d,a.w+a.l+a.d),'Score in finished games')+stat(a.u,'Unfinished')}</div></div>
 ${coachingPlan(games.flatMap((z,id)=>{let c=who(z,person);return c&&(!profileSide||c===profileSide)?[{z,c,id}]:[]}))}<div class="twocol"><div class="stack"><section class="card pad"><h2 class="sectionhead">Style by game</h2>${styles.map(([s,v])=>bar(s,v,n)).join('')}
 <div class="panelnote">${trend}</div>
 <small>Style counts cover all matched games. Forced moves, short fragments and the opponents’ choices can affect these labels.</small></section>
 <section class="card pad"><h2 class="sectionhead">Playing habits</h2><small>Share of this player’s moves. A move may count in several categories.</small>
 ${[['Checks',t.check],['Captures',t.capture],['King pressure',t.pressure],['Defensive moves',t.guard],['Counterattacks',t.counter],['Central activity',t.center],['Passed-pawn advances',t.pass]].map(([s,v])=>bar(s,v,t.n)).join('')}
 <p>Castled in <b>${a.castles}</b> games and moved the queen by move six in <b>${a.early}</b>.</p><div class="gap">${btn('method',ic('info',16)+'How the coach scores play','link')}</div></section>
 <section class="card pad"><h2 class="sectionhead">Opening repertoire</h2><small>Games · wins / draws / losses. Select a row to review an example.</small>
 ${opening.map(o=>btn('game '+o.id,`<span class="cut">${point(o.c)}${esc(o.name)}</span><span style="white-space:nowrap">${o.n} <small>· ${o.w}/${o.d}/${o.l}</small></span>`,'pickrow')).join('')}</section></div>
 <div class="stack"><section class="card pad"><h2 class="sectionhead">Move quality</h2>
 <small>${fmtNum(a.graded)} of ${fmtNum(t.n)} player moves graded across ${a.reviewed} games. Rates below use only graded moves.</small>
 <div class="stats">${stat(pct((a.grades.Best||0)+(a.grades.Checkmate||0),a.graded),'Best or mate')+stat(a.issues,'Large misses')}</div>
 <progress max="${t.n}" value="${a.graded}"></progress><div class="gap">${batch?btn('stop',ic('pause')+'Pause batch','btn'):ready?'<span class="badge green">All moves reviewed</span>':btn('batch',ic('bolt')+'Review remaining games','btn primary')}</div>
 <div class="sub">${batch?'Grading both sides locally. Keep this tab open. Selecting another game pauses the batch.':'Each game gets a positional profile on import. Batch review adds quick search grades for both sides and may take a while. Open a game to search it more deeply.'}</div>
 ${Object.entries(a.grades).map(([k,n])=>`<div class="between gap">${chip(k)}<strong>${n} · ${pct(n,a.graded)}</strong></div>`).join('')}</section>
 <section class="card pad"><h2 class="sectionhead">Where moves go wrong</h2><small>Large misses by phase and decision type, including missed mates. Each rate uses that group’s graded moves.</small>
 ${[a.phase,a.groups].map(o=>Object.entries(o).map(([s,b])=>bar(s+' ('+b.n+')',b.errors,b.n)).join('')).join('<div class="more"></div>')}
 <div class="panelnote">${task}</div>
 ${patterns.length?`<h3 class="sectionhead">Practice priorities</h3><small>Grouped by what happens after a large miss. Select a theme to retry an example.</small>
 ${patterns.slice(0,3).map(([key,v])=>`<div class="gap">${btn('example '+v.id+' '+v.i,esc(key)+' <span class="badge">'+v.n+'</span>','pickrow')}<p class="sub">${lessons[key]}</p></div>`).join('')}
 <h3 class="sectionhead">Biggest swings</h3>`:''}
 ${a.samples.slice(0,8).map(v=>{let z=games[v.id],c=who(z,person);return btn('example '+v.id+' '+v.i,`<span class="cut">${notation(z,v.i)} <small>vs. ${esc(z.players[-c])}</small></span>${chip(v.gr)}`,'pickrow')}).join('')}</section></div></div>`
}
function method(){
 dialog('How Tempo works',`<p>Stockfish 19 Lite runs on this device. If it cannot start, Tempo uses its own classical engine. Demo grades and instant practice feedback can use Tempo search. Quick search is useful for screening a collection. Revisit critical moves at higher depth before relying on the grade.</p>
 <p>Scores use White’s perspective. +1.00 means about a pawn for White. M2 means White can mate in two moves. Move grades compare the played line with the highest-scoring line from the mover’s side using the same node budget. The two searches may reach different depths.</p>
 <p><b>Best</b> matches the top score. <b>Excellent</b> loses under 0.24 pawns and <b>Good</b> loses under 0.55. Larger drops are inaccuracies, mistakes or blunders. Large misses start at 1.10 pawns or a missed mate. The grade also accounts for how decisive the original position was, forced moves and mating lines.</p>
 <p><b>Estimates can change.</b> Quiet moves and sacrifices need deeper searches. Use Look deeper before drawing conclusions. No tablebases are connected.</p>
 <p><b>King pressure</b> counts checks or fresh control beside the king. <b>Defense</b> counts responses to check, moves out of attack by a piece and protection added to an attacked target. A counterattack does both. Central activity tracks occupation or new control of d4, e4, d5 and e5.</p>
 <p>Style uses the frequency of these patterns, the balance of checks, exchanges and endgame moves. Opening names use PGN tags or the longest matching line in a small built-in list. Only standard chess main lines are analyzed.</p>`)
}
