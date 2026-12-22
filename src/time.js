// Clock readings belong to the mover, after the move and its increment.
function secondsFromTag(v){
 if(!v||!/^(?:\d+:)?\d{1,2}:\d{1,2}(?:\.\d+)?$/.test(v))return null;
 const nums=v.split(':').map(Number);
 if(nums.slice(1).some(x=>x>=60))return null;
 const n=nums.reduce((a,b)=>a*60+b,0);
 return Number.isFinite(n)?n:null
}
function readTime(g,marks=[]){
 let m=/^(\d+)(?:\+(\d+))?$/.exec(g.h.TimeControl||'');
 let base=m?+m[1]:0,inc=m?+m[2]||0:0;
 if(base>86400||inc>3600)base=inc=0;
 const control=base?(base%60?base+'s':base/60+' min')+(inc?' + '+inc+'s':''):g.h.TimeControl?.includes('/')?'Daily / staged':'Unspecified';
 const ticks=g.moves.map((_,i)=>{
  let left=marks[i]?.clk??null,spent=marks[i]?.emt??null;
  let before=i>=2?marks[i-2]?.clk??null:g.start===START&&g.number===1&&base?base:null;
  if(base&&left!=null&&before!=null&&spent==null){
   let diff=before+inc-left;
   // Opening clocks may not have started or received an increment yet.
   if(diff>=-0.15&&!(i<2&&inc&&left===base))spent=Math.max(0,Math.round(diff*100)/100)
  }
  return {left,spent,before}
 });
 return {base,inc,control,ticks}
}
function timeInfo(z){return z.time??=readTime(z)}
function timeLabel(t){return t==null?'—':t>=60?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):(+t.toFixed(1))+'s'}
function timeFlags(z,i){
 let {ticks,base,inc}=timeInfo(z),{before,spent,left}=ticks[i];
 let pace=base/40+inc,low=base>0&&before!=null&&before<=Math.max(3,base*.10,inc*3);
 let fast=!!base&&before!=null&&before>Math.max(base*.3,inc*5)&&spent!=null&&spent<=Math.min(3,pace*.22)&&i>=4;
 let long=!!base&&spent!=null&&before>0&&spent>=Math.max(pace*2.5,before*.16);
 return {low,fast,long,before,spent,left,pace}
}
