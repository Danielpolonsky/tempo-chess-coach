const base=require('fs').readFileSync('tests/app.cjs','utf8').split('eval(script')[0];
function checks(){
 const raw='[TimeControl "300+2"]\n[White "Learner"]\n[Black "Other"]\n1. e4 {[%clk 0:05:00]} e5 {[%clk 0:04:59.5]} 2. Nf3 {[%clk 0:04:55]} (2. Nc3 {[%clk 0:00:12]}) Nc6 {[%clk 0:04:52.5]} 3. Bb5 {[%clk 0:04:56.5]} a6 4. Ba4 {[%clk 0:03:32]} Nf6 {[%clk 0:00:18]} 5. O-O {[%emt 0:00:04.5]} Be7 {[%clk 0:00:17]} 6. Re1 {[%clk 0:02:00]} *';
 let z=parseGame(splitGames(raw)[0]);let t=z.time.ticks;
 assert.equal(t[2].spent,7);assert.equal(t[3].spent,9);assert.equal(t[4].spent,.5);
 assert.equal(t[7].spent,null);assert.equal(t[8].spent,4.5);assert.equal(t[9].spent,3);assert.equal(t[10].spent,null);
 assert(timeFlags(z,9).low);assert(timeFlags(z,4).fast);assert(timeFlags(z,6).long);
 assert.equal(readTime({...z,h:{TimeControl:'1/86400'}},[{clk:0}]).ticks[0].spent,null);
 assert.equal(secondsFromTag('0:60:03'),null);
 let y=parseGame(splitGames(annotated(z))[0]);assert.equal(y.time.ticks[3].spent,9);
 z.r=[];z.r[4]={best:{line:[parseMove(replayTo(z,4),"Bc4")],v:200},actual:{line:[z.moves[4]],v:-100},choices:12};
 const list=[{z,c:1,id:0}],a=clockReview(list);
 assert.equal(a.rush.length,1);assert.equal(a.timed,4);assert.equal(a.key,'Quick misses');
 const plan=coachingPlan(list);assert(plan.includes('lessons.html#'));assert(plan.includes('study 0 4'));assert(plan.includes('5 min + 2s'));
 assert(reportClock(z,1,0).includes('Deep review'));assert(clockText(z,4).includes('0.5s spent'));
 const lib=fs.readFileSync('dist/lessons.html','utf8'),d=JSON.parse(lib.split('const D=')[1].split('}, L=D.lessons')[0]+'}');
 assert.equal(d.lessons.length,320);
 for(let n of Object.values(courses).flatMap(x=>x[1])){let l=d.lessons[n-1];assert.equal(l.name,lessonNames[n-1]);for(let j of [2,3,5])assert(l.cards[j].q&&l.cards[j].f)}
 let ctx={};vm.createContext(ctx);vm.runInContext(lib.split('<script>')[1].split('</script>')[0],ctx);ctx.data=d.lessons;
 vm.runInContext('for (const l of data)for(const c of l.cards){let p=decode(c.f);if(!valid(p))throw Error(l.name);if(c.l?.length)line(p,c.l)}',ctx);
 console.log('Clocks, flags, PGN round trip, drill links and 3200 lesson boards checked')
}
eval(base+'\n eval(script+"\\n("+checks.toString()+")()")')

