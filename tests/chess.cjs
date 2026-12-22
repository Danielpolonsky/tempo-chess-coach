const base=require('fs').readFileSync('tests/app.cjs','utf8').split('eval(script')[0];
async function tests(){
 assert.equal(chessName('https://www.chess.com/member/TeSt/?a=b'),'test');
 assert.throws(()=>chessName('https://example.com/member/test'));
 const row=(w,b,end_time)=>({white:{username:w},black:{username:b},rules:'chess',time_class:'rapid',rated:true,end_time,url:String(end_time),pgn:'[White "'+w+'"]\n[Black "'+b+'"]\n[Result "0-1"]\n1. f3 {[%clk 0:01:00]} e5 2. g4 Qh4# 0-1'});
 let a=row('Test','Other',1),b=row('Other','Test',2);
 let replies=[{username:'Test'},{archives:['x/2026/01','x/2026/02']},{games:[b,b,{...a,rated:false},{...a,time_class:'bullet'},{...a,rules:'960'}]},{games:[a]}];
 global.fetch=async()=>({ok:true,json:async()=>replies.shift()});
 $('handle').value='Test';$('speed').value='rapid';$('amount').value='25';$('ratedOnly').checked=true;modal.open=true;defaults=0;
 await importChess();
 assert.equal(person,'test',$('chessStatus').textContent);assert.equal(page,'profile');assert.equal(games.length,2);assert.equal(view,-1);assert.equal(profile(games,person).graded,4);
 let last=games;
 global.fetch=async()=>({ok:false,status:404});await importChess();assert.equal(last,games);assert.match($('chessStatus').textContent,/unavailable/);
 global.fetch=async(url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('Canceled'))));
 let request=importChess();events['modal:close']();await request;assert.equal(games,last);
 console.log('Chess profile, filtering, multi-month import, grading, error and cancellation passed')
}
eval(base+'\n eval(script+"\\n("+tests.toString()+")()")')
