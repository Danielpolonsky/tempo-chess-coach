'use strict';
// 0x88 mailbox. Positive pieces play White. Moves fit in 19 bits.
const FILE='abcdefgh', NAME=['','pawn','knight','bishop','rook','queen','king'], SAN=' PNBRQK', VALUE=[0,100,320,335,510,935,20000],
 START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 B=[15,17,-15,-17], R=[16,1,-16,-1], K=[...B,...R], N=[14,18,31,33,-14,-18,-31,-33], D=[[],[],N,B,R,K,K],
 sq=i=>FILE[i&7]+(1+(i>>4)), ix=s=>FILE.indexOf(s[0])+16*(+s[1]-1),
 rank=i=>i>>4,file=i=>i&7,dist=(a,b)=>Math.max(Math.abs(rank(a)-rank(b)),Math.abs(file(a)-file(b))),
 side=c=>c===1?'White':'Black', abs=Math.abs,sgn=Math.sign, min=Math.min,max=Math.max,
 from=m=>m&127,to=m=>(m>>7)&127,prom=m=>(m>>14)&7,flagEP=1<<17,flagOO=1<<18,
 uci=m=>sq(from(m))+sq(to(m))+(prom(m)?SAN[prom(m)].toLowerCase():''),
 taken=(p,m)=>m&flagEP?-p.c:p.b[to(m)], king=(p,c)=>c===1?p.wk:p.bk,
 squares=Array.from({length:64},(_,i)=>i%8+16*(i>>3)), center=[51,52,67,68];
let seed=512349181;
function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0}
const Z=Int32Array.from({length:4096},rand), zpiece=(a,i)=>Z[(a+6)*128+i],zstate=(p)=>Z[1700+p.rights]^Z[1800+p.ep]^(p.c>0?0:Z[2000]);
function position(fen=START){
 let [pieces,turn,castle,ep,half='0',full='1']=fen.trim().split(/\s+/);
 let p={b:new Int8Array(128),wk:-1,bk:-1,c:turn==='w'?1:-1,ep:ep==='-'?-1:ix(ep||'--'),rights:0,half:+half,full:+full,h:0};
 function invalid(){throw Error('Invalid starting position (FEN)')}
 if(!/^[wb]$/.test(turn)||!/^(-|[KQkq]+)$/.test(castle)||!/^(-|[a-h][36])$/.test(ep)||!Number.isInteger(+half)||+half<0||!Number.isInteger(+full)||+full<1)invalid();
 'KQkq'.split('').forEach((ch,i)=>{if(castle.includes(ch))p.rights|=1<<i});
 let rows=pieces.split('/');if(rows.length!==8)invalid();
 rows.forEach((row,y)=>{let x=0;for(let ch of row){
  if(/[1-8]/.test(ch)){x+=+ch;continue}
  let a=SAN.indexOf(ch.toUpperCase())*(ch===ch.toUpperCase()?1:-1),i=x+16*(7-y);
  if(!/[pnbrqk]/i.test(ch)||x>=8||abs(a)===1&&(y===0||y===7))invalid();
  if(abs(a)===6){let k=a>0?'wk':'bk';if(p[k]>=0)invalid();p[k]=i}
  p.b[i]=a;p.h^=zpiece(a,i);x++;
 }if(x!==8)invalid()});
 if(min(p.wk,p.bk)<0||attacked(p,king(p,-p.c),p.c))invalid();
 if(p.ep>=0&&(p.b[p.ep]||p.b[p.ep-16*p.c]!==-p.c||rank(p.ep)!==(p.c===1?5:2)))invalid();
 p.h^=zstate(p);return p
}
function fen(p){
 let s='';for(let y=7;y>=0;y--){let n=0;for(let x=0;x<8;x++){
 let a=p.b[y*16+x];if(!a)n++;else{if(n)s+=n;n=0;s+=a<0?SAN[-a].toLowerCase():SAN[a]}}
 if(n)s+=n;if(y)s+='/'}
 let rights=Array.from('KQkq').filter((_,i)=>p.rights&(1<<i)).join('')||'-';
 return s+' '+(p.c>0?'w':'b')+' '+rights+' '+(p.ep<0?'-':sq(p.ep))+' '+p.half+' '+p.full
}
function attacked(p,t,c){
 let b=p.b;
 if(b[t-16*c-1]===c||b[t-16*c+1]===c)return true;
 for(let j=0;j<8;j++){
  if(b[t+N[j]]===2*c)return true;
  let d=K[j],i=t+d;
  if(b[i]===6*c)return true;
  for(;!(i&136);i+=d)if(b[i]){if(b[i]===5*c||b[i]===(j<4?3:4)*c)return true;break}
 }return false
}
const inCheck=p=>attacked(p,king(p,p.c),-p.c);
function targets(p,i){
 const a=p.b[i],v=abs(a),out=[];
 if(v===1){for(let j of [i+16*a+1,i+16*a-1])if(!(j&136))out.push(j)}
 else for(let d of D[v])for(let j=i+d;!(j&136);j+=d){out.push(j);if(p.b[j]||v===2||v===6)break}
 return out
}
function pseudo(p,caps=false){
 let b=p.b,c=p.c,out=[];
 for(let i=0;i<120;i++){
 if(i&8){i+=7;continue}
 let a=b[i]*c;if(a<=0)continue;
 if(a===1){
  let d=c*16,j=i+d;
  if(!b[j]){
   if(j<8||j>=112){for(let k=5;k>=2;k--)out.push(i|(j<<7)|(k<<14))}
   else if(!caps){out.push(i|(j<<7));if(rank(i)===(c>0?1:6)&&!b[j+d])out.push(i|((j+d)<<7))}
  }
  for(let h=-1;h<=1;h+=2){let t=j+h;if(t&136)continue;
   if(t===p.ep)out.push(i|(t<<7)|flagEP);
   else if(b[t]*c<0){
    if(t<8||t>=112){for(let k=5;k>=2;k--)out.push(i|(t<<7)|(k<<14))}
    else out.push(i|(t<<7))
   }
  }
 }else{
  let dirs=D[a];for(let u=0;u<dirs.length;u++){
   let d=dirs[u];for(let t=i+d;!(t&136);t+=d){
    let v=b[t]*c;if(v<0||(!v&&!caps))out.push(i|(t<<7));if(v||a===2||a===6)break
   }
  }
  if(!caps&&a===6&&p.rights&&i===(c>0?4:116)){
   let mask=c>0?1:4;
   if((p.rights&mask)&&b[i+3]===c*4&&!b[i+1]&&!b[i+2]&&!attacked(p,i,-c)&&!attacked(p,i+1,-c))out.push(i|((i+2)<<7)|flagOO);
   if((p.rights&(mask<<1))&&b[i-4]===c*4&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!attacked(p,i,-c)&&!attacked(p,i-1,-c))out.push(i|((i-2)<<7)|flagOO)
  }
 }
 }return out
}
const castleMask=new Uint8Array(128).fill(15);
for(let [i,v] of [[0,2],[4,3],[7,1],[112,8],[116,12],[119,4]])castleMask[i]^=v;
function make(p,m){
 const b=p.b,c=p.c,i=from(m),j=to(m),a=b[i],v=b[j],pr=prom(m);
 let undo=[p.rights,p.ep,p.half,p.h,v,a];
 p.h^=zstate(p)^zpiece(a,i);if(v)p.h^=zpiece(v,j);
 b[i]=0;b[j]=pr?pr*c:a;p.h^=zpiece(b[j],j);
 if(m&flagEP){b[j-16*c]=0;p.h^=zpiece(-c,j-16*c)}
 if(m&flagOO){let ri=j>i?i+3:i-4,rj=(i+j)/2;b[ri]=0;b[rj]=4*c;p.h^=zpiece(4*c,ri)^zpiece(4*c,rj)}
 if(a===6)p.wk=j;if(a===-6)p.bk=j;
 p.rights&=castleMask[i]&castleMask[j];p.ep=a===c&&abs(j-i)===32?(i+j)/2:-1;p.half=v||a===c?0:p.half+1;
 p.c=-c;if(c<0)p.full++;p.h^=zstate(p);return undo
}
function unmake(p,m,u){
 const b=p.b,c=-p.c,i=from(m),j=to(m);
 p.rights=u[0];p.ep=u[1];p.half=u[2];p.h=u[3];b[j]=u[4];b[i]=u[5];
 if(m&flagEP)b[j-16*c]=-c;
 if(m&flagOO){b[j>i?i+3:i-4]=4*c;b[(j+i)/2]=0}
 if(b[i]===6)p.wk=i;if(b[i]===-6)p.bk=i;
 p.c=c;if(c<0)p.full--
}
function legal(p){let out=[];for(let m of pseudo(p)){let u=make(p,m);if(!attacked(p,king(p,-p.c),p.c))out.push(m);unmake(p,m,u)}return out}
function after(p,m){let q={...p,b:p.b.slice()};make(q,m);return q}
function san(p,m,ls){
 const i=from(m),j=to(m),a=abs(p.b[i]),capture=taken(p,m);let s='';
 if(m&flagOO)s=j>i?'O-O':'O-O-O';
 else{
 if(a!==1){s=SAN[a];let same=(ls||legal(p)).filter(n=>n!==m&&to(n)===j&&p.b[from(n)]===p.b[i]);
 if(same.length)s+=!same.some(n=>file(from(n))===file(i))?FILE[file(i)]:!same.some(n=>rank(from(n))===rank(i))?1+rank(i):sq(i)}
 else if(capture)s=FILE[file(i)];
 if(capture)s+='x';s+=sq(j);if(prom(m))s+='='+SAN[prom(m)]
 }
 const u=make(p,m);if(inCheck(p))s+=legal(p).length?'+':'#';unmake(p,m,u);return s
}
function parseMove(p,str,ls=legal(p)){
 let s=str.trim().replace(/[+#?!‼⁇⁈⁉⩲⩱=]+$/g,'').replace(/0/g,'O').replace(/e\.?p\.?$/i,'').replace(/[–—]/g,'-').replace(/×/g,'x');
 if(/^[oO]-[oO](-[oO])?$/.test(s))return ls.find(m=>(m&flagOO)&&((to(m)>from(m))===(s.length===3)));
 let spec=s.match(/^([KQRBNP])?([a-h])?([1-8])?([x:-]?)([a-h][1-8])(?:=?([QRBNqrbn]))?$/);
 if(!spec)return;
 let [,a,x,y,cap,t,pr]=spec,res=ls.filter(m=>{
   let i=from(m);return to(m)===ix(t)&&(!a?!!(x&&y)||abs(p.b[i])===1:abs(p.b[i])===SAN.indexOf(a))&&
   (!x||FILE[file(i)]===x)&&(!y||rank(i)+1===+y)&&(!(cap==='x')||taken(p,m))&&prom(m)===(pr?SAN.indexOf(pr.toUpperCase()):0)
 });if(res.length===1)return res[0]
}
function insufficient(p){
 let n=0,b=0,colors=0;
 for(let i of squares){let a=abs(p.b[i]);if(a===1||a===4||a===5)return false;
 if(a===2)n++;if(a===3){b++;colors|=1<<((file(i)+rank(i))%2)}}
 return n+b<2||(!n&&colors!==3)
}
function label(p){return p.full+(p.c===1?'.':'...')}
function lineInfo(p,line){
 let a=[];for(let m of line){let ls=legal(p);if(!ls.includes(m))break;
 a.push({m,s:san(p,m,ls),n:label(p),c:p.c,cap:abs(taken(p,m)),pc:abs(p.b[from(m)])});p=after(p,m)}
 return a
}
function formatLine(a){return a.map((x,i)=>(!i||x.c===1?x.n:'')+x.s).join(' ')}
function repKey(p){
 if(p.ep<0||legal(p).some(m=>m&flagEP))return p.h;
 return p.h^Z[1800+p.ep]^Z[1799]
}

