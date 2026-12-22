onmessage=e=>{
 const {cmd,raw,game,seq,opt}=e.data;
 try{
  if(cmd==='load'){
   let input=splitGames(raw),games=[],errors=[];
   if(input.length>1000)throw Error('Found '+input.length+' games. Import up to 1,000 at a time.');
   if(!input.length)throw Error('Paste game notation or choose a PGN file first.');
   for(let i=0;i<input.length;i++){
    try{games.push(parseGame(input[i]))}catch(e){errors.push('Game '+(i+1)+' · '+e.message)}
    if(i%20===19)postMessage({type:'count',n:i+1,total:input.length})
   }
   postMessage({type:'loaded',games,errors});return
  }
  let ps=replay(game),hashes=ps.map(repKey);
  for(let i of seq){
   let r=search(ps[i],game.moves[i],opt,hashes.slice(0,i));
   r.level=opt.level;postMessage({type:'grade',i,r})
  }postMessage({type:'done'})
 }catch(e){postMessage({type:'error',error:e.message})}
}

