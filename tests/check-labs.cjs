const assert=require('node:assert/strict');
global.window={};
const nodes={};
global.document={querySelector(k){return nodes[k]??={focus(){}}}};
require('../docs/tutorial.js');require('../docs/labs.js');
const {labs,init,markup,handle}=window.labKit;
assert.equal(labs.length,30);assert.equal(new Set(window.tutorials.map(c=>c.lab)).size,30);
function run(n,values,actions=[]){
 const l=labs[n-1],{v,s}=init(n);Object.assign(v,values);for(const a of actions)l.act(v,s,a);
 return l.draw(v,s);
}
let combinations=0;
for(let n=1;n<=30;n++){
 const lab=labs[n-1],initial=markup(n);
 assert.ok(lab.fields.length+lab.actions.length>0);
 assert.ok(window.tutorials[n-1].p1.length>40);
 let grid=[[]];
 for(const [i,f] of lab.fields.entries()){
  const variants=f.options?f.options.map((_,j)=>j):f.type==='range'?[f.min,f.initial,f.max]:f.type==='checkbox'?[true,false]:['',f.initial,'<img src=x onerror=1>'];
  grid=grid.flatMap(row=>variants.map(v=>[...row,v]));
  for(const v of variants)handle({type:f.type==='select'||f.type==='checkbox'?'change':'input',target:{dataset:{field:i},value:v,checked:v}});
 }
 for(const seq of grid){
  for(const a of [[],lab.actions.map((_,i)=>i),...(lab.actions.length?[[0,0,0,0]]:[])]){
   const out=run(n,seq,a);assert.ok(out.length>10&&!/undefined|NaN|<img/.test(out),n+' '+out);combinations++;
  }
 }
 lab.actions.forEach((_,i)=>handle({type:'click',target:{dataset:{lab:String(i)}}}));
 handle({type:'click',target:{dataset:{lab:'reset'}}});
 assert.equal(nodes['#interactive-lab'].innerHTML,initial.slice(initial.indexOf('>')+1,-6));
}
const pairs=[
[1,[1,0],[1],'花香 100'],[2,[2],[],'入口方向已丢失'],[3,[true,true,1],[],'66.7%'],[4,[true,true,true],[],'临窗长桌'],[5,[true,true,true,1],[],'东入口'],[6,['{"title":"A","minutes":"15"}'],[],'去掉数字'],[7,[true,true,true],[],'满足三个'],[8,[4],[0,0,0,0],'目标达成'],[9,[1,0],[],'误选'],[10,[true,true,true],[],'3 / 3'],[11,[true,1,1],[],'拒绝修改'],[12,[false],[0],'401'],[13,[0,true],[0],'四坡屋顶'],[14,['开放时间',1,true],[],'周一闭馆'],[15,[true,true,true],[],'1 个候选'],[16,[1,18],[],'暂缓'],[17,[],[0,1,0,2,3],'远端 B'],[18,[0],[0,0],'失败'],[19,[true,true,true],[],'重复失败'],[20,[1,true],[],'只读'],[21,[true,true,4],[],'复测通过'],[22,[true,true,true],[],'可交付'],[23,[2,3,4,false],[],'6 小时'],[24,[true],[0,0],'共 1 份'],[25,[1,0],[],'退回'],[26,[0,true],[],'A 暂停交付'],[27,['忘记',false,true],[],'匹配 2'],[28,[1,5],[],'超出 1K'],[29,[1,20],[],'0 次 / 时'],[30,[3],[0,0,0,0],'验收完成']];
for(const [n,v,a,expected] of pairs)assert.ok(run(n,v,a).includes(expected),'lesson '+n+' missing '+expected);
console.log('PASS:',combinations,'lab states, 30 worked outcomes, controls and resets');
