const openings=[
 ["e4","King’s Pawn Game"],["d4","Queen’s Pawn Game"],["Nf3","Réti Opening"],["c4","English Opening"],["b3","Larsen’s Opening"],["f4","Bird’s Opening"],["Nc3","Van Geet Opening"],
 ["e4 e5","Open Game"],["e4 c5","Sicilian Defense"],["e4 e6","French Defense"],["e4 c6","Caro-Kann Defense"],["e4 d5","Scandinavian Defense"],["e4 d6","Pirc Defense"],["e4 g6","Modern Defense"],["e4 Nf6","Alekhine Defense"],
 ["e4 e5 f4","King’s Gambit"],["e4 e5 Nc3","Vienna Game"],["e4 e5 Bc4","Bishop’s Opening"],["e4 e5 Nf3 Nf6","Petrov Defense"],["e4 e5 Nf3 d6","Philidor Defense"],
 ["e4 e5 Nf3 Nc6 Bc4","Italian Game"],["e4 e5 Nf3 Nc6 Bc4 Nf6","Two Knights Defense"],["e4 e5 Nf3 Nc6 Bc4 Bc5","Giuoco Piano"],["e4 e5 Nf3 Nc6 Bb5","Ruy Lopez"],["e4 e5 Nf3 Nc6 d4","Scotch Game"],["e4 e5 Nf3 Nc6 Nc3 Nf6","Four Knights Game"],
 ["d4 d5","Closed Game"],["d4 d5 c4","Queen’s Gambit"],["d4 d5 c4 e6","Queen’s Gambit Declined"],["d4 d5 c4 dxc4","Queen’s Gambit Accepted"],["d4 d5 c4 c6","Slav Defense"],["d4 d5 Bf4","London System"],["d4 Nf6 Bf4","London System"],["d4 d5 Nf3 Nf6 Bf4","London System"],
 ["d4 Nf6","Indian Defense"],["d4 Nf6 c4 g6 Nc3 d5","Grünfeld Defense"],["d4 Nf6 c4 g6 Nc3 Bg7 e4 d6","King’s Indian Defense"],["d4 Nf6 c4 e6 Nc3 Bb4","Nimzo-Indian Defense"],["d4 f5","Dutch Defense"],["d4 Nf6 c4 c5","Benoni Defense"],
 ["e4 c5 c3","Alapin Sicilian"],["e4 c5 Nc3","Closed Sicilian"],["e4 c5 Nf3 d6 d4 cxd4 Nxd4","Open Sicilian"],["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6","Sicilian Najdorf"],["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6","Sicilian Dragon"]
].sort((a,b)=>b[0].length-a[0].length);
function identify(g){if(g.h.Opening&&g.h.Opening!=='?')return g.h.Opening;
 if(g.start!==START)return 'Custom position';
 let s=g.sans.slice(0,14).join(' ')+' ';return openings.find(([v])=>s.startsWith(v+' '))?.[1]||g.h.ECO||'Unclassified opening'}
function splitGames(raw){
 let marks=[],records=[],h={},moves=[],err='',depth=0;
 function flush(result){if(moves.length||err||Object.keys(h).length)records.push({marks,h,moves,result:result||h.Result||'*',err:err||(depth?'Unclosed variation':'')});marks=[];moves=[];h={};err='';depth=0}
 let tokens=raw.replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'').matchAll(/^\s*%[^\n]*|;[^\n]*|\{[^}]*\}?|\[\s*(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]|\(|\)|\$\d+|[^\s{}();$\[]+|[^\s]/gm);
 let last=0;
 for(let t of tokens){
  let s=t[0],gap=raw.slice(last,t.index);last=t.index+t[0].length;
  if(t[1]){if(moves.length||err||t[1]==='Event'&&h.Event)flush();h[t[1]]=t[2].replace(/\\(["\\])/g,'$1');continue}
  if(s.startsWith('{')){if(depth===0&&moves.length)for(const hit of s.matchAll(/\[%((?:clk|emt))\s+([0-9:.]+)\]/gi)){let mark=marks[moves.length-1]??={};mark[hit[1].toLowerCase()]=secondsFromTag(hit[2])}if(!s.endsWith('}'))err='Unclosed comment';continue}
  if(/^\s*[%$;]/.test(s))continue;
  if(s==='('){depth++;continue}if(s===')'){if(!depth)err='Unexpected variation end';else depth--;continue}if(depth)continue;
  if(/^1\.(?!\.)/.test(s)&&moves.length&&/\n\s*\n/.test(gap))flush();
  s=s.replace(/^\d+\.(?:\.\.)?/,'').replace(/^\.{2,}/,'').replace(/½-½/,'1/2-1/2');
  if(!s||/^(?:e\.?p\.?|[?!]+)$/i.test(s))continue;
  let end=s.match(/(1-0|0-1|1\/2-1\/2|\*)$/);
  if(end){s=s.slice(0,-end[0].length);if(s)moves.push(s);flush(end[0])}else moves.push(s)
 }flush();return records
}
const blank=()=>({n:0,check:0,evade:0,hit:0,guard:0,pressure:0,counter:0,castle:0,capture:0,trade:0,develop:0,earlyQ:0,end:0,center:0,pass:0,mate:0,app:[],def:[]});
function phase(p){
 let s=0;for(let i of squares){let v=abs(p.b[i]);s+=v===5?4:v===4?2:v===2||v===3?1:0}
 return s<=7?'Endgame':p.full<=10&&s>=17?'Opening':'Middlegame'
}
function passed(p,j,c){for(let i=j+16*c;!(i&136);i+=16*c)for(let x=i-1;x<=i+1;x++)if(p.b[x]===-c)return false;return true}
function features(p,q,m,prev=0){
 let i=from(m),j=to(m),c=p.c,a=abs(p.b[i]),cap=abs(taken(p,m)),checked=inCheck(p),check=inCheck(q),tar=targets(q,j),old=targets(p,i),ph=phase(p),k=king(p,-c);
 let hits=tar.filter(t=>q.b[t]*c<0&&abs(q.b[t])<6&&!old.includes(t)).sort((x,y)=>abs(q.b[y])-abs(q.b[x]));
 let guards=tar.filter(t=>q.b[t]*c>0&&abs(q.b[t])<6&&!old.includes(t)&&attacked(p,t,-c));
 let ring=tar.filter(t=>dist(t,k)<=1&&!old.includes(t)&&q.b[t]*c<=0);
 let escape=a>1&&a!==6&&attacked(p,i,-c)&&!attacked(q,j,-c);
 let dev=(a===2||a===3)&&rank(i)===(c>0?0:7)&&ph==='Opening'&&rank(j)!==rank(i);
 let push=a===1&&!prom(m)&&passed(q,j,c),recap=!!cap&&prev&&to(prev)===j;
 return {ph,checked,check,hits,guards,ring,escape,dev,push,recap,tar,old,cap,cent:tar.filter(t=>center.includes(t)&&!old.includes(t)),pressure:check||ring.length>0&&a!==6,guard:checked||guards.length>0||escape}
}
function tally(t,f,p,m,index,s){
 t.n++;t.check+=+f.check;t.evade+=+f.checked;t.capture+=+!!f.cap;t.trade+=+!!f.recap;
 t.hit+=+f.hits.some(i=>abs(p.b[i])>=2);t.guard+=+f.guard;
 t.pressure+=+f.pressure;t.counter+=+(f.pressure&&f.guard);
 if(f.pressure)t.app.push(index);if(f.guard)t.def.push(index);
 if(m&flagOO)t.castle=p.full;
 t.develop+=+f.dev;t.earlyQ+=+(abs(p.b[from(m)])===5&&p.full<=6);
 t.end+=+(f.ph==='Endgame');t.center+=+(center.includes(to(m))||f.cent.length>0);t.pass+=+f.push;t.mate+=+s.endsWith('#')
}
function style(t,o){
 if(!t.n)return 'No moves';
 if(t.end/t.n>.62&&t.n>2)return 'Endgame';
 if(t.counter>=2&&t.counter>=t.pressure*.5&&t.guard>=t.n*.28)return 'Counterattacking';
 if(t.mate||t.check>=2&&t.check>t.evade&&t.pressure/t.n>=.19||t.pressure>=3&&t.pressure/t.n>=.28&&t.pressure>o.pressure*1.3)return 'Attacking';
 if(o.mate&&t.n>=3||t.evade>=2&&t.evade>t.check||t.guard>=3&&t.guard/t.n>=.3&&o.pressure>t.pressure)return 'Defending';
 if(t.trade>=2&&t.capture/t.n>=.32)return 'Simplifying';
 if(t.hit+t.check>=t.n*.4&&t.n>=5)return 'Tactical';
 if(t.n>=6&&t.center/t.n>.22&&t.check/t.n<.12)return 'Positional';
 return 'Balanced'
}
function parseGame(rec){
 let {h,err}=rec;if(err)throw Error(err);
 if(!rec.moves.length)throw Error('No moves found');
 if(h.Variant&&!/^(standard|chess|normal|from position)$/i.test(h.Variant))throw Error('Only standard chess is supported');
 const g={h,start:h.FEN||START,result:rec.result,moves:[],sans:[],ph:[],stats:{1:blank(),'-1':blank()},styles:{},players:{1:h.White||'White','-1':h.Black||'Black'}};
 let p=position(g.start);g.first=p.c;g.number=p.full;
 for(let i=0;i<rec.moves.length;i++){
  let s=rec.moves[i],ls=legal(p),m=parseMove(p,s,ls);if(!m)throw Error(label(p)+' '+s+' is illegal or ambiguous');
  let q=after(p,m),f=features(p,q,m,g.sans[i-1]?.includes('x')?g.moves[i-1]:0),notation=san(p,m,ls);
  tally(g.stats[p.c],f,p,m,i,notation);
  g.ph.push(f.ph);g.moves.push(m);g.sans.push(notation);p=q
 }
 let result=g.sans.at(-1).endsWith('#')?(p.c===1?'0-1':'1-0'):!legal(p).length||insufficient(p)?'1/2-1/2':'';
 if(result&&g.result!=='*'&&result!==g.result)throw Error('Result conflicts with the final position');
 if(result)g.result=result;if(!['1-0','0-1','1/2-1/2','*'].includes(g.result))g.result='*';
 for(let c of [1,-1])g.styles[c]=style(g.stats[c],g.stats[-c]);
 g.time=readTime(g,rec.marks);g.opening=identify(g);return g
}
function replay(g){
 let p=position(g.start),ps=[p];for(let m of g.moves){p=after(p,m);ps.push(p)}return ps
}
const mover=(g,i)=>i%2?-g.first:g.first, moveNo=(g,i)=>g.number+Math.floor((i+(g.first===-1?1:0))/2),
 notation=(g,i)=>moveNo(g,i)+(mover(g,i)>0?'.':'...')+g.sans[i],
 normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' '),
 who=(g,person)=>person==='@white'?1:person==='@black'?-1:
  normalize(g.players[1])===person&&normalize(g.players[-1])!==person?1:normalize(g.players[-1])===person&&normalize(g.players[1])!==person?-1:0,
 outcome=(g,c)=>g.result==='*'?'Unfinished':g.result==='1/2-1/2'?'Draw':(g.result==='1-0')===(c===1)?'Win':'Loss';
function namesOf(games){
 let counts=new Map();
 for(let g of games)for(let v of [1,-1]){let s=g.players[v],k=normalize(s);
 if(['?','@white','@black',''].includes(k))continue;
 if(!counts.has(k))counts.set(k,{s,n:0,k});counts.get(k).n++}
 return [...counts.values()].sort((a,b)=>b.n-a.n||a.s.localeCompare(b.s))
}
function profile(games,person,filter=0){
 let a={n:0,w:0,l:0,d:0,u:0,white:0,black:0,t:blank(),styles:{},openings:new Map(),phase:{},groups:{},patterns:{},grades:{},samples:[],reviewed:0,graded:0,issues:0,early:0,castles:0,opportunity:0};
 function add(map,k,v){let b=map[k]??={n:0,errors:0,loss:0,top:0};b.n++;b.loss+=lossOf(v);if(lossOf(v)>=110||grade(v)==='Missed mate')b.errors++;if(v.best.line[0]===v.actual.line[0])b.top++}
 games.forEach((g,id)=>{
 let c=who(g,person);if(!c||filter&&filter!==c||!g.stats[c].n)return;
 let t=g.stats[c],res=outcome(g,c);a.n++;a[c===1?'white':'black']++;a[res[0].toLowerCase()]++;
 for(let k in t)if(typeof t[k]==='number')a.t[k]+=t[k];if(t.castle)a.castles++;if(t.earlyQ)a.early++;
 if(g.start===START)a.opportunity++;
 let sty=g.styles[c];a.styles[sty]=(a.styles[sty]||0)+1;
 let key=side(c)+' '+g.opening,b=a.openings.get(key)||{name:g.opening,c,n:0,w:0,l:0,d:0,u:0,id};a.openings.set(key,b);b.n++;b[res[0].toLowerCase()]++;
 if(g.r?.some((r,i)=>r&&mover(g,i)===c))a.reviewed++;
 (g.r||[]).forEach((r,i)=>{if(!r||mover(g,i)!==c)return;
  a.graded++;let gr=grade(r);a.grades[gr]=(a.grades[gr]||0)+1;
  if(lossOf(r)>=110||gr==='Missed mate'){a.issues++;
   let key=gr==='Missed mate'?'Missed checkmate':mateScore(r.actual.v)&&r.actual.v<0?'Allowed checkmate':
   r.actual.line[1]&&to(r.actual.line[1])===to(g.moves[i])?'Immediate capture on the landing square':
   i&&g.sans[i-1].includes('+')?'Responding to check':
   g.sans[i].includes('x')?'Choice of capture':
   g.ph[i]==='Opening'?'Opening decisions':g.ph[i]==='Endgame'?'Endgame decisions':'Other middlegame decisions';
   let bucket=a.patterns[key]??={n:0,id,i};bucket.n++;
   a.samples.push({id,i,gr,loss:lossOf(r),pattern:key})}
  add(a.phase,g.ph[i],r);let group=i&&/[+#]$/.test(g.sans[i-1])?'Facing check':g.sans[i].includes('x')?'Captures':/[+#]$/.test(g.sans[i])?'Checks':'Quiet moves';
  add(a.groups,group,r)
 })
 });a.samples.sort((x,y)=>y.loss-x.loss);return a
}
