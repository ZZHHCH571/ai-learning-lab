const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const saved={completed:[1],notes:{1:'保留原笔记'},scores:{1:75},last:2};
let storage=JSON.stringify(saved);
const elements=new Map(), listeners={};
function element(id){
 if(!elements.has(id)) elements.set(id,{innerHTML:'',textContent:'',value:({ '#temperature':'.7','#history':'32','#files':'48','#reply':'16'})[id]||'',style:{},classList:{toggle(){return false},remove(){},add(){}},setAttribute(){},addEventListener(){},querySelectorAll(){return [{style:{}},{style:{}},{style:{}}]}});
 return elements.get(id);
}
const doc={body:element("body"),querySelector:element,getElementById:id=>element('#'+id),addEventListener:(name,fn)=>{const prev=listeners[name];listeners[name]=e=>{if(prev)prev(e);fn(e)}},title:''};
const loc={hash:'#deep-1'};
const w={scrollTo(){},scrollY:0,addEventListener:(n,fn)=>{listeners[n]=fn}};
const ctx=vm.createContext({window:w,document:doc,location:loc,localStorage:{getItem:()=>storage,setItem:(k,v)=>{assert.equal(k,'ai-lab-progress-v1');storage=v}},setTimeout:()=>0,clearTimeout(){},console});
for(const file of ['course.js','deepen.js','tutorial.js','labs.js','easy.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'../docs',file),'utf8'),ctx,{filename:file});
assert.ok(element('#view').innerHTML.includes('保留原笔记'));
assert.ok(element('#view').innerHTML.includes('旧版题库'));
for(let n=1;n<=30;n++){
 loc.hash='#deep-'+n;listeners.hashchange();
 const html=element('#view').innerHTML;
 for(const id of ['goals','principles','experiment','advanced','diagram','case','practice','notes','quiz','sources']) assert.ok(html.includes('id="'+id+'"'),'lesson '+n+' missing '+id);
 assert.ok(html.includes(w.tutorials[n-1].lab)&&html.includes('id="lscreen"')&&html.includes("换个情境试试"));
 assert.equal((html.match(/data-practice=/g)||[]).length,4);
 assert.equal((element('#quiz-content').innerHTML.match(/class="quiz-question"/g)||[]).length,w.lessons[n-1].quiz.length);
 assert.ok(html.includes('复制提示词')&&html.includes('参考完成结果'));
}
listeners.change({target:{dataset:{practice:'0'},checked:true}});
assert.equal(element('#practice-count').textContent,'1 / 4');
assert.equal(JSON.parse(storage).practiceChecks[30][0],true);
for(const [i,q] of w.lessons[29].quiz.entries())listeners.change({target:{dataset:{question:String(i)},value:String(q.a)}});
listeners.click({target:{closest:()=>({id:'submit-quiz',dataset:{}})}});
assert.equal(JSON.parse(storage).scores[30],100);
assert.equal(JSON.parse(storage).scoreVersions[30],2);
assert.ok(element('#quiz-content').innerHTML.includes('100%'));
loc.hash='#deep-30';listeners.hashchange();assert.ok(element('#view').innerHTML.includes('data-practice="0" checked'));
assert.deepEqual(JSON.parse(storage).completed,[1]);assert.equal(JSON.parse(storage).notes[1],'保留原笔记');
loc.hash='#overview';listeners.hashchange();assert.ok(element('#view').innerHTML.includes('184 道测试题'));
console.log('PASS: all 30 lesson routes, 10 sections, quiz rendering/scoring, saved practice and legacy progress/notes.');
assert.equal(w.easyLessons.length,30);
for(let n=1;n<=30;n++){
 const c=w.easyLessons[n-1];
 assert.equal(c.examples.length,2);
 assert.ok(c.examples.every(x=>x.length===3&&x.every(Boolean)));
 assert.ok(c.prompt&&c.point);
 loc.hash='#lesson-'+n;listeners.hashchange();
 const page=element('#view').innerHTML;
 assert.ok(page.includes(c.title)&&page.includes(c.point)&&page.includes(c.examples[0][2])&&page.includes('#deep-'+n));
 assert.ok(!page.includes('随堂测试')&&!page.includes('undefined'));
 for(const i of [1,0]){
  listeners.click({target:{closest:()=>({dataset:{sample:String(i)}})}});
  assert.ok(element('#easy-example').innerHTML.includes(c.examples[i][2]));
 }
}
loc.hash='';listeners.hashchange();
assert.ok(element('#view').innerHTML.includes(w.easyLessons[29].title));
assert.equal(JSON.parse(storage).last,30);
assert.equal(JSON.parse(storage).notes[1],'保留原笔记');
listeners.change({target:{id:'choose-easy',value:'6',dataset:{}}});
assert.equal(loc.hash,'lesson-6');
console.log('PASS: 30 short lessons, 60 example choices, deep links, separate reading position and navigation');
