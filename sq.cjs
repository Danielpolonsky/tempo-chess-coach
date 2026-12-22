const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
let page=read('sqbase.html'), a=page.split('\n');
a[72]='const D='+read('reviewed.json')+', L=D.lessons'+a[72].split(', L=D.lessons')[1];
const head=a.slice(0,129).join('\n')
.replace('</style>',read('src/solo.css')+'</style>')
.replace('onclick="guide()"><span class="crest"', 'onclick="startLesson(1)"><span class="crest"')
.replace('Chess curriculum','Chess lessons')
.replace('onclick="guide()">Guide','onclick="openGuide()">Teacher guide')
.replace('onclick="project()">Student view','onclick="switchMode()">Teacher view')
.replace("function visit(","function teacherVisit(")
.replace("function touch(","function freeTouch(")
.replace("function promote(","function freePromote(")
.replace("function draw(","function freeDraw(")
.replace("function nav(","function teacherNav(")
.replace("function guide(){","function guide(){solo=false;")
.replace("['Plan','Exercises','Key','Homework']","['Plan','Exercises','Answers','Homework']")
.replace("Show B and key","Explain example B").replace("Show selected key","Explain this position").replace("bt('Key',","bt('Explain',")
.replace("pad(x.id)+'</span>'+x.name","pad(x.id)+'</span>'+x.name+(complete(x.id)?' ✓':'')")
.replace("function nextMove()","function nextMove()");
let out=head.replace(/\.takeaway:after/g,".take:after")+'\n'+read('src/verify.js').replace('KPK_BITS',read('kpk.txt'))+'\n'+read('src/solo.js')+'\n</script></body></html>';
for(let s of out.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s[1]);
fs.writeFileSync('dist/lessons.html',out);console.log('Square by Square',out.length);
