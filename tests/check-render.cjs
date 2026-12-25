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
const doc={querySelector:element,getElementById:id=>element('#'+id),addEventListener:(name,fn)=>{const prev=listeners[name];listeners[name]=e=>{if(prev)prev(e);fn(e)}},title:''};
const loc={hash:'#lesson-1'};
const w={scrollTo(){},scrollY:0,addEventListener:(n,fn)=>{listeners[n]=fn}};
const ctx=vm.createContext({window:w,document:doc,location:loc,localStorage:{getItem:()=>storage,setItem:(k,v)=>{assert.equal(k,'ai-lab-progress-v1');storage=v}},setTimeout:()=>0,clearTimeout(){},console});
for(const file of ['course.js','deepen.js','tutorial.js','labs.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'../docs',file),'utf8'),ctx,{filename:file});
assert.ok(element('#view').innerHTML.includes('保留原笔记'));
assert.ok(element('#view').innerHTML.includes('旧版题库'));
for(let n=1;n<=30;n++){
 loc.hash='#lesson-'+n;listeners.hashchange();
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
loc.hash='#lesson-30';listeners.hashchange();assert.ok(element('#view').innerHTML.includes('data-practice="0" checked'));
assert.deepEqual(JSON.parse(storage).completed,[1]);assert.equal(JSON.parse(storage).notes[1],'保留原笔记');
loc.hash='#overview';listeners.hashchange();assert.ok(element('#view').innerHTML.includes('184 道测试题'));
console.log('PASS: all 30 lesson routes, 10 sections, quiz rendering/scoring, saved practice and legacy progress/notes.');
