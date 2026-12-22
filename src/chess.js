let chessRequest;
function chessName(value){
 const match=value.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?chess\.com\/(?:member|players)\/|@)?([a-z0-9_-]{1,64})\/?(?:[?#].*)?$/i);
 if(!match)throw Error('Enter a username or a Chess.com member link.');
 return match[1].toLowerCase()
}
$('quickForm').onsubmit=e=>{e.preventDefault();chessUI($('quickName').value.trim())};
function chessUI(value=''){pending=null;
 halt();
 dialog('Import Chess.com games',`
 <p>Study recent games from any public profile. Tempo checks every move and builds a coaching report for both colors.</p>
 <form id="chessForm">
 <label>Username or profile link<input id="handle" autofocus placeholder="Hikaru or chess.com/member/Hikaru" required autocomplete="off" spellcheck="false"></label>
 <div class="row gap wrapline"><label>Recent games${sel('amount',[10,25,50,100,250,500,1000].map(n=>[n,n]),25,'Recent games')}</label>
 <label>Time control${sel('speed',[['all','All speeds'],['bullet','Bullet'],['blitz','Blitz'],['rapid','Rapid'],['daily','Daily']],'all','Time control')}</label></div>
 <label class="row gap"><input type="checkbox" id="ratedOnly"> Rated games only</label>
 <div id="chessStatus" class="message" role="status"></div>
 <div class="between gap">${btn('import','Import PGN instead','link')}<button class="btn primary" id="chessGo">Analyze player</button></div>
 </form><small>Completed standard games only. A successful import replaces the current collection in this browser. Close to cancel.</small>`);
 $('chessForm').onsubmit=e=>{e.preventDefault();importChess()};
 $('handle').value=value;$('handle').focus()
}
async function pubData(path,signal){
 const response=await fetch('https://api.chess.com/pub/player/'+path,{signal:AbortSignal.any([signal,AbortSignal.timeout(45000)]),credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error(({404:'Profile or archive unavailable. Check the username.',410:'This profile is unavailable.',429:'Chess.com is limiting requests. Try again in a few minutes.',403:'Chess.com declined this request. Try again later or import a PGN.'})[response.status]||'Chess.com is unavailable right now. Try again later.');
 return response.json()
}
async function collectChess(name,limit,speed,rated,signal,progress){
 const info=await pubData(name,signal);
 const key=chessName(info.username);
 const {archives}=await pubData(key+'/games/archives',signal);
 const months=[...new Set(archives.map(url=>url.match(/\/(\d{4}\/\d\d)\/?$/)?.[1]).filter(Boolean))].sort().reverse();
 let rows=[],seen=new Set(),warning='';
 for(const month of months){
  progress('Reading '+month+' · '+rows.length+' of '+limit+' games found…');
  let data;
  try{data=await pubData(key+'/games/'+month,signal)}
  catch(e){if(!rows.length||signal.aborted)throw e;warning='Archive interrupted. Showing available games.';break}
  for(const z of data.games.sort((a,b)=>b.end_time-a.end_time)){
   if(z.rules!=='chess'||!z.pgn||!z.end_time||rated&&!z.rated||speed!=='all'&&speed!==z.time_class)continue;
   const id=z.url||z.uuid||z.pgn;
   if(seen.has(id))continue;
   const color=['white','black'].find(c=>z[c]?.username?.toLowerCase()===key||info.player_id&&z[c]?.['@id']===info['@id']&&info['@id']);
   if(!color)continue;
   seen.add(id);
   const tag=color==='white'?'White':'Black';
   const pgn=(z.time_control&&!z.pgn.includes('[TimeControl ')&&/^[0-9+/]+$/.test(z.time_control)?'[TimeControl "'+z.time_control+'"]\n':'')+z.pgn.replace(new RegExp('^\\['+tag+' "[^"]*"\\]','m'),'['+tag+' "'+info.username+'"]');
   let tagged=pgn.trim();
   for(let side of ['White','Black']){
    const rating=z[side.toLowerCase()]?.rating;
    if(Number.isFinite(rating)&&!tagged.includes('['+side+'Elo '))tagged=tagged.replace(/\n\s*\n/,'\n['+side+'Elo "'+rating+'"]\n\n')
   }
   rows.push(tagged);
   if(rows.length===limit)break
  }
  if(rows.length===limit)break
 }
 if(!rows.length)throw Error('No completed standard games found for this player with these filters.');
 return {key,raw:rows.join('\n\n'),warning}
}
async function importChess(){
 chessRequest?.abort();
 const controller=chessRequest=new AbortController(),signal=controller.signal;
 const status=$('chessStatus'),go=$('chessGo');
 const progress=s=>status.textContent=s;
 function fail(s){if(signal.aborted)return;progress(s);go.disabled=false;importer?.terminate();importer=null}
 try{
  const name=chessName($('handle').value);
  go.disabled=true;progress('Looking up '+name+'…');
  const {raw,key,warning}=await collectChess(name,+$('amount').value,$('speed').value,$('ratedOnly').checked,signal,progress);
  if(signal.aborted)return;
  progress('Checking legal moves…');
  importer=analysisWorker();
  importer.onerror=()=>fail('Could not read games. Try a smaller collection.');
  importer.onmessage=({data:d})=>{
   if(signal.aborted||!modal.open)return;
   if(d.type==='count')return progress('Checking game '+d.n+' of '+d.total+'…');
   if(d.type==='error')return fail(d.error);
   const usable=d.games.filter(z=>who(z,key)&&z.result!=='*');
   if(!usable.length)return fail('No playable games found. Try another time control.');
   importer.terminate();importer=null;
   pending=usable;accept(key);
   if(page!=='profile')show('profile');
   startBatch();
   if(warning||d.errors.length)toast([warning,d.errors.length?d.errors.length+' unreadable games skipped.':''].join(' '))
  };
  importer.postMessage({cmd:'load',raw})
 }catch(e){fail(e.name==='TimeoutError'?'Chess.com timed out. Please retry.':e instanceof TypeError||e instanceof SyntaxError?'Could not reach Chess.com. Check your connection or import a PGN.':e.message)}
}
