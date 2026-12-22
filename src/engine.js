// Classical evaluation, iterative deepening, principal variation search and capture search.
const MATE=30000, MBOUND=29000, mateScore=v=>abs(v)>MBOUND,
 fmt=v=>v==null?'–':mateScore(v)?(v<0?'−':'')+'M'+Math.ceil((MATE-abs(v))/2):(v>0?'+':v<0?'−':'')+(abs(v)/100).toFixed(2),
 scoreFor=(v,c)=>fmt(v*c);
const PST=Array.from({length:7},()=>new Int16Array(128)),lateKing=new Int16Array(128);
for(let i of squares){
 let f=abs(file(i)-3.5),r=rank(i),d=f+abs(r-3.5);
 PST[1][i]=[0,1,5,11,18,32,64,0][r]+(f<1&&r>=3?20:f<1&&r===1?-10:f<2?6:0);
 PST[2][i]=Math.round(46-12*d-(r===0?9:0));
 PST[3][i]=Math.round(27-5*d-(r===0?14:0));
 PST[4][i]=(r===6?19:0)+(f<1?5:0);
 PST[5][i]=13-3*d;
 PST[6][i]=r?(-20*r-8+(f-1)*5):(f>1&&f<3?39:f>=3?7:-7);
 lateKing[i]=60-17*d
}
const wp=new Int8Array(10),bp=new Int8Array(10);
function evaluate(p){
 let b=p.b,score=0,phase=0,wb=0,bb=0,wn=0,bn=0,np=0,attW=0,attB=0,mid=0,end=0;
 wp.fill(9);bp.fill(-1);
 for(let i=0;i<120;i++){if(i&8){i+=7;continue}
  let a=b[i];if(!a)continue;
  let c=a>0?1:-1,v=a*c,r=c===1?i:i^112;
  if(v===6){mid+=c*PST[6][r];end+=c*lateKing[r];continue}
  score+=c*(VALUE[v]+PST[v][r]);
  if(v===1){
   np++;let x=(i&7)+1;
   if(c===1){if(wp[x]<9)score-=14;else wp[x]=i>>4}
   else{if(bp[x]>=0)score+=14;bp[x]=i>>4}
   if(b[i-16*c+1]===c||b[i-16*c-1]===c)score+=c*9;
   continue
  }
  if(v===3){if(c===1)wb++;else bb++}
  if(v===2){if(c===1)wn++;else bn++}
  phase+=v===5?4:v===4?2:1;
  let ds=D[v],mob=0,enemy=c>0?p.bk:p.wk,atk=0;
  for(let k=0;k<ds.length;k++){let d=ds[k];for(let j=i+d;!(j&136);j+=d){
   let t=b[j]*c;
   if(t<=0){mob++;if(t<0&&-t>v&&-t<6)score+=c*10}
   if(abs((j&7)-(enemy&7))<=1&&abs((j>>4)-(enemy>>4))<=1)atk+=v===5?4:v===4?3:2;
   if(t||v===2)break
  }}
  if(c===1)attW+=atk;else attB+=atk;
  score+=c*mob*(v<4?4:v===4?2:1);
  if(b[i+c*16+1]===-c||b[i+c*16-1]===-c)score-=c*(v>=4?45:30)
 }
 if(!np&&phase<=1)return 0;
 if(wb>1)score+=31;if(bb>1)score-=31;
 phase=min(24,phase);
 for(let x=1;x<=8;x++){
  let w=wp[x],h=bp[x];
  if(w<9){
   if(wp[x-1]===9&&wp[x+1]===9)score-=13;
   if(max(h,bp[x-1],bp[x+1])<w)score+=w*w*(phase<11?3:1)
  }
  if(h>=0){
   if(bp[x-1]<0&&bp[x+1]<0)score+=13;
   if(min(w,wp[x-1],wp[x+1])>h)score-=(7-h)*(7-h)*(phase<11?3:1)
  }
  if(w===9||h===-1)for(let i=x-1;i<120;i+=16){
   if(b[i]===4&&w===9)score+=h<0?22:12;
   if(b[i]===-4&&h<0)score-=w===9?22:12
  }
 }
 for(let d=-1;d<=1;d++){
  let i=p.wk+16+d,j=p.bk-16+d;
  if(!(i&136))mid+=b[i]===1?12:b[i+16]===1?2:-11;
  if(!(j&136))mid-=b[j]===-1?12:b[j-16]===-1?2:-11
 }
 mid+=min(220,attW*attW)-min(220,attB*attB);
 score+=((mid*phase+end*(24-phase))/24)|0;return p.c*score+9
}
const table=new Array(1<<18);
function search(p,played,options={},past=[]){
 const {maxDepth=6,limit=18000}=options;
 let nodes=0,aborted=false,ls=legal(p),best=0,info=null,killer=new Int32Array(96),hist=new Int32Array(16384),
 pv=Array.from({length:64},()=>[]),path=past.slice(),offset=path.length;
 function order(ms,tt,d){
  let vals=[];
  for(let x=0;x<ms.length;x++){
   let m=ms[x],cap=abs(taken(p,m)),v=m===tt?200000:prom(m)?80000+VALUE[prom(m)]:cap?50000+VALUE[cap]*16-abs(p.b[from(m)])*60:
   m===killer[d]?40000:hist[m&16383]+(m&flagOO?1000:0);
   let j=x;while(j&&vals[j-1]<v){ms[j]=ms[j-1];vals[j]=vals[j-1];j--}
   ms[j]=m;vals[j]=v
  }return ms
 }
 function draw(d){
  if(p.half>=100)return true;
  let count=0;for(let i=offset+d-2;i>=max(0,offset+d-p.half);i-=2)if(path[i]===p.h&&++count===2)return true;
  return false
 }
 function visit(depth,alpha,beta,d,extensions){
  nodes++;pv[d].length=0;
  if(nodes>limit&&info){aborted=true;return 0}
  let check=inCheck(p);
  if(draw(d))return check&&!legal(p).length?-MATE+d:0;
  if(d>30||depth<-8)return evaluate(p);
  if(check&&extensions>0&&depth>=0){depth++;extensions--}
  let qs=depth<=0,idx=p.h&262143,entry=table[idx],tt=entry&&entry.h===p.h?entry:null;
  if(!qs&&tt&&tt.depth>=depth&&beta===alpha+1&&abs(tt.v)<MBOUND&&p.half<90){
   if(tt.type===0||tt.type===1&&tt.v>=beta||tt.type===-1&&tt.v<=alpha)return tt.v
  }
  let base=alpha,score=-32000,bm=0,count=0;
  if(qs&&!check){
   score=evaluate(p);
   if(score>=beta)return score;
   if(score>alpha)alpha=score
  }
  path[offset+d]=p.h;
  const moves=order(pseudo(p,qs&&!check),tt?.m,d);
  for(let k=0;k<moves.length;k++){
   let m=moves[k],quiet=!taken(p,m)&&!prom(m);
   const u=make(p,m);
   if(attacked(p,king(p,-p.c),p.c)){unmake(p,m,u);continue}
   count++;
   let v;
   if(count===1||qs)v=-visit(depth-1,-beta,-alpha,d+1,extensions);
   else{
    let cut=quiet&&!check&&count>5&&depth>=3&&!inCheck(p)&&killer[d]!==m?1:0;
    v=-visit(depth-1-cut,-alpha-1,-alpha,d+1,extensions);
    if(cut&&v>alpha&&!aborted)v=-visit(depth-1,-alpha-1,-alpha,d+1,extensions);
    if(v>alpha&&v<beta&&!aborted)v=-visit(depth-1,-beta,-alpha,d+1,extensions)
   }
   unmake(p,m,u);if(aborted)return 0;
   if(v>score){score=v;bm=m}
   if(v>alpha){
    alpha=v;pv[d]=[m,...pv[d+1]];
    if(v>=beta){if(quiet&&!qs){killer[d]=m;hist[m&16383]+=depth*depth}break}
   }
  }
  if(!count){
   if(check)return -MATE+d;
   if(!qs)return 0;
   if(d===1||depth===0){ // distinguish a quiet position from stalemate
    let can=false;for(let m of pseudo(p)){let u=make(p,m);can=!attacked(p,king(p,-p.c),p.c);unmake(p,m,u);if(can)break}
    if(!can)return 0
   }
  }
  if(!qs)table[idx]={h:p.h,v:score,depth,type:score>=beta?1:score<=base?-1:0,m:bm};
  return score
 }
 if(!ls.includes(played))throw Error('Move is not legal here');
 path[offset]=p.h;
 for(let depth=1;depth<=maxDepth;depth++){
  let top=-32000,actual=null,chosen=null;
  let list=order(ls.slice(),best,0);list.splice(list.indexOf(played),1);list.unshift(played);
  for(let m of list){
   let u=make(p,m),v;
   if(insufficient(p)){pv[1]=[];v=0}
   else if(m===played)v=-visit(depth-1,-32000,32000,1,1);
   else{
    v=-visit(depth-1,-top-1,-top,1,1);
    if(v>top&&!aborted)v=-visit(depth-1,-32000,-top,1,1)
   }
   unmake(p,m,u);if(aborted)break;
   if(m===played)actual={v,line:[m,...pv[1]]};
   if(v>top){chosen={v,line:[m,...pv[1]]};top=v}
   if(top===MATE-1)break
  }
  if(aborted)break;
  best=chosen.line[0];info={best:chosen,actual,depth,nodes,choices:ls.length};
  if(top===MATE-1||mateScore(top)&&top>0&&MATE-top<=depth&&chosen.line.length>=MATE-top&&mateScore(actual.v))break
 }
 return info
}
function grade(r){
 let a=r.actual.v,b=r.best.v,loss=max(0,b-a);
 if(r.choices===1)return 'Forced';
 if(a===MATE-1)return 'Checkmate';
 if(r.best.line[0]===r.actual.line[0])return 'Best';
 if(mateScore(a)&&a>0)return 'Excellent';
 if(mateScore(b)&&b>0&&a<220)return 'Missed mate';
 if(mateScore(a)&&a<0&&!mateScore(b))return 'Blunder';
 if(mateScore(b)&&b<0)return 'Forced loss';
 if(mateScore(b)&&b>0)return 'Missed mate';
 let impact=100*(1/(1+Math.exp(-b/275))-1/(1+Math.exp(-a/275)));
 if(loss>=230&&(impact>=12||loss>=450))return 'Blunder';
 if(loss>=110&&(impact>=6||loss>=200))return 'Mistake';
 if(loss>=55)return 'Inaccuracy';
 if(loss>=24)return 'Good';
 return 'Excellent'
}
function lossOf(r){let a=r.actual.v,b=r.best.v;if(mateScore(a)&&mateScore(b)&&sgn(a)===sgn(b))return 0;
 return min(1000,max(0,b-a))}

