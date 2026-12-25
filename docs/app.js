(() => {
"use strict";
const lessons=window.lessons, modules=window.modules, $=(s)=>document.querySelector(s), view=$("#view");
const storeKey="ai-lab-progress-v1";
let state={completed:[],notes:{},scores:{},last:1,practiceChecks:{},scoreVersions:{}};
try{const s=JSON.parse(localStorage.getItem(storeKey));if(s&&Array.isArray(s.completed))state={...state,...s,completed:s.completed.filter(x=>Number.isInteger(x)&&x>=1&&x<=30),notes:s.notes||{},scores:s.scores||{},practiceChecks:s.practiceChecks||{},scoreVersions:s.scoreVersions||{}}}catch{}
let collapsed=new Set(), route="overview", query="", quizAnswers={}, quizSubmitted=false, toastTimer;
const esc=(x)=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const pad=n=>String(n).padStart(2,"0");
const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast("本浏览器无法保存进度；当前页面仍可学习。")}};
function toast(t){const box=$("#toast");box.textContent=t;box.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove("show"),2400)}
function moduleFor(i){return modules.find(m=>i>=m.range[0]&&i<=m.range[1])}
function goto(r){ const h=r==="overview"?"overview":typeof r==="number"?"deep-"+r:r; if(location.hash.slice(1)===h){render()}else location.hash=h;closeSidebar()}
function closeSidebar(){ $("#sidebar").classList.remove("open");$("#backdrop").classList.remove("show");$("#menu-toggle").setAttribute("aria-expanded","false") }
function toggleSidebar(){const open=$("#sidebar").classList.toggle("open");$("#backdrop").classList.toggle("show",open);$("#menu-toggle").setAttribute("aria-expanded",String(open))}
function updateProgress(){const n=new Set(state.completed).size;$("#side-count").textContent=n+"/30";$("#side-progress").style.width=(n/30*100)+"%"}
function renderNav(){
  const q=query.trim().toLowerCase();
  $(".nav-overview").classList.toggle("active",route==="overview");
  $("#course-nav").innerHTML=modules.map((m,i)=>{
    const rows=[];for(let n=m.range[0];n<=m.range[1];n++){const l=lessons[n-1];if(q&&!([l.title,l.english,l.summary,window.tutorials[n-1].title,window.tutorials[n-1].lab,...l.terms.flat()].join(" ").toLowerCase().includes(q)))continue;rows.push('<button class="lesson-nav '+(route===n?'active':'')+'" data-route="'+n+'" '+(route===n?'aria-current="page"':'')+'><span class="num">'+pad(n)+'</span><span>'+esc(l.title)+'</span><span class="nav-done">'+(state.completed.includes(n)?'✓':'')+'</span></button>')}
    if(!rows.length)return "";
    const hide=collapsed.has(i)&&!q;return '<section class="module-group"><button class="module-toggle" data-module="'+i+'" aria-expanded="'+!hide+'"><span class="module-icon">'+pad(i+1)+'</span>'+esc(m.title)+'<span class="chev">'+(hide?'＋':'−')+'</span></button>'+(hide?'':'<div class="lesson-nav-items">'+rows.join('')+'</div>')+'</section>'
  }).join("")||'<div class="empty">未找到匹配的课程</div>';updateProgress()
}
function nextLesson(){const l=Number(state.last);if(l>=1&&l<=30&&!state.completed.includes(l))return l;return lessons.findIndex((_,i)=>!state.completed.includes(i+1))+1||1}
function overview(){
 const next=nextLesson(), all=state.completed.length===30;
 const scoreValues=Object.keys(state.scores).filter(n=>state.scoreVersions[n]===2).map(n=>state.scores[n]).filter(Number.isFinite);
 const avg=scoreValues.length?Math.round(scoreValues.reduce((a,b)=>a+b,0)/scoreValues.length)+"%":"—";
 return '<div class="content"><section class="hero"><div><div class="eyebrow">中文 AI 进阶课程</div><h1>从会用 AI，到真正理解 AI</h1><p>30 节图文课 · 30 个交互实验 · '+lessons.reduce((t,l)=>t+l.quiz.length,0)+' 道测试题。从猜下一个词开始，亲手调整采样温度、检索资料、排查错误，最后交付一个自己的项目。</p><button class="button" data-route="'+next+'">'+(all?'复习课程':state.completed.length?'继续学习 · 第 '+pad(next)+' 课':next===1?'从第一课开始':'继续学习 · 第 '+pad(next)+' 课')+'</button></div><div class="hero-visual" aria-hidden="true"><div class="orbit"><div class="orbit-ring"></div><div class="orbit-ring r2"></div><div class="orbit-ring r3"></div><div class="orbit-core">AI</div><div class="orbit-label">LLM</div><div class="orbit-label">Agent</div><div class="orbit-label">Skills</div><div class="orbit-label">MCP</div></div></div></section>'+
 '<div class="trial-links"><strong>直接试一个实验</strong>'+[[1,'预测下一个词'],[14,'检索书院笔记'],[17,'模拟 Git 提交'],[29,'看书院动线']].map(([n,t])=>'<button class="text-button" data-try="'+n+'">'+t+' ↗</button>').join('')+'</div>'+
 '<div class="metrics"><div class="metric"><div class="metric-icon">▤</div><div><strong>30</strong><span>系统课程</span></div></div><div class="metric"><div class="metric-icon">✓</div><div><strong>'+state.completed.length+'/30</strong><span>已完成课程</span></div></div><div class="metric"><div class="metric-icon">%</div><div><strong>'+avg+'</strong><span>新版测验平均分</span></div></div></div>'+
 '<div class="section-head"><div><h2>四阶段学习路径</h2><p>建议按顺序学习，也可以搜索感兴趣的术语。</p></div></div><div class="module-grid">'+modules.map((m,i)=>{
 const count=state.completed.filter(n=>n>=m.range[0]&&n<=m.range[1]).length,total=m.range[1]-m.range[0]+1;
 const rows=Array.from({length:total},(_,j)=>m.range[0]+j).map(n=>'<button class="preview-row" data-route="'+n+'"><span>'+pad(n)+'　'+esc(lessons[n-1].title)+'</span><span class="subtle">'+(state.completed.includes(n)?"已完成":lessons[n-1].minutes+" 分钟")+'</span></button>').join("");
 return '<section class="module-card"><div class="module-head"><div class="module-symbol">'+['◎','⌘','{ }','↳'][i]+'</div><div><h3>'+esc(m.title)+'</h3><p>'+esc(m.desc)+'</p></div></div><div class="module-meta"><span>第 '+pad(m.range[0])+'—'+pad(m.range[1])+' 课</span><span>'+count+'/'+total+' 完成</span></div><div class="module-progress"><div style="width:'+count/total*100+'%"></div></div><div class="course-preview">'+rows+'</div></section>'
 }).join("")+'</div></div>'
}
function simulation(n){
 if(n===1)return '<section class="panel" id="extra-lab"><h2>拓展实验 · 五个候选词的概率</h2><p class="panel-sub">假设模型要补全一句话：“这座文化书院给人一种 ____ 的感觉。”拖动温度参数，观察概率变化。</p><div class="range-row"><label for="temperature">Temperature 温度</label><output id="temp-label">0.7</output></div><input class="range" id="temperature" type="range" min="0" max="2" step="0.1" value="0.7"><div class="sim-grid" id="temp-bars"></div><div class="sim-desc" id="temp-desc"></div><p class="panel-sub" style="margin-top:10px">教学模拟：候选分数为假设值，使用 Softmax 转换，不是真实模型概率。低温也不能保证事实准确。</p></section>';
 if(n===2)return '<section class="panel" id="extra-lab"><h2>拓展实验 · 128K 上下文预算</h2><p class="panel-sub">假设一个模型的总窗口为 128K Token。调整三类信息量，观察何时需要筛选资料或摘要。</p><div class="range-row"><label for="history">历史对话</label><output id="history-out">32K</output></div><input class="range" id="history" type="range" min="0" max="100" step="1" value="32"><div class="range-row"><label for="files">文件与工具结果</label><output id="files-out">48K</output></div><input class="range" id="files" type="range" min="0" max="100" step="1" value="48"><div class="range-row"><label for="reply">预留输出</label><output id="reply-out">16K</output></div><input class="range" id="reply" type="range" min="1" max="64" step="1" value="16"><div class="budget" id="budget"><span></span><span></span><span></span></div><div class="legend"><span><i style="background:#7788e8"></i>历史对话</span><span><i style="background:#4ca68e"></i>文件与工具</span><span><i style="background:#e3b66b"></i>预留输出</span></div><div class="sim-desc" id="budget-desc" style="margin-top:13px"></div><p class="panel-sub" style="margin-top:10px">简化模拟：系统指令等开销未单列，真实容量与输出限制因模型和应用实现而异。</p></section>';
 return "";
}
function diagramMarkup(l,n){
 if(n===2)return '<div class="context-map"><div class="context-buckets">'+['本轮指令','历史对话','资料与工具结果'].map(x=>'<div class="context-source">'+x+'</div>').join('')+'</div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node">构造上下文<span>筛选、排序、必要时摘要</span></div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node">模型计算</div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node final-node">输出与摘要</div></div><div class="memory-compare"><div><strong>模型参数</strong><span>学到的能力 · 训练更新</span></div><div><strong>当前上下文</strong><span>工作台 · 本轮可用信息</span></div><div><strong>产品记忆</strong><span>档案柜 · 按需提供信息</span></div></div>';
 return '<div class="diagram">'+l.flow.map((x,i)=>'<div class="diagram-item"><strong>'+pad(i+1)+'</strong>'+esc(x)+'</div>').join("")+'</div>'
}
function richDiagram(steps){return '<div class="deep-flow" aria-label="原理流程">'+steps.map((step,i)=>'<div class="deep-flow-node"><span class="flow-index">'+pad(i+1)+'</span><div><strong>'+esc(step[0])+'</strong><p>'+esc(step[1])+'</p></div></div>'+(i<steps.length-1?'<div class="flow-arrow" aria-hidden="true">↓</div>':'')).join('')+'</div>'}
function compareMarkup(a){return '<div class="table-wrap"><table class="terms-table compare-table"><thead><tr><th scope="col">'+esc(a[0])+'</th><th scope="col">'+esc(a[1])+'</th></tr></thead><tbody>'+a.slice(2).map(row=>{const [left,...right]=row.split("｜");return '<tr><td>'+esc(left)+'</td><td>'+esc(right.join("｜"))+'</td></tr>'}).join('')+'</tbody></table></div>'}
function practiceMarkup(d,n){const checks=Array.isArray(state.practiceChecks[n])?state.practiceChecks[n]:[];return '<h3>分步实操</h3><div class="practice-head"><span>完成一步，勾选一步</span><strong id="practice-count">'+d.steps.filter((_,i)=>checks[i]).length+' / '+d.steps.length+'</strong></div><div class="practice-steps">'+d.steps.map((step,i)=>'<label class="practice-step"><input type="checkbox" data-practice="'+i+'" '+(checks[i]?'checked':'')+'><span><strong>步骤 '+pad(i+1)+'</strong><span>'+esc(step)+'</span></span></label>').join('')+'</div><div class="prompt-head"><h3>可复制的实验提示词</h3><button class="button secondary small" id="copy-practice">复制提示词</button></div><pre class="prompt-code">'+esc(d.prompt)+'</pre><details class="expected"><summary>查看参考完成结果</summary><p>'+esc(d.expected)+'</p></details>'}
function prose(value){return value.split('\n').map(t=>'<p>'+esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')+'</p>').join('')}
function lesson(n){
 const l=lessons[n-1],d=l.deep,m=moduleFor(n),done=state.completed.includes(n),c=window.tutorials[n-1];
 const side=[["principles","开篇讲解"],["experiment","交互实验"],["advanced","深入原理"],["diagram","图解与对比"],["case","实际案例"],["practice","分步实操"],["notes","学习笔记"],["quiz","随堂测试"],["sources","延伸阅读"]];
 const links=side.map(([id,t])=>'<button class="aside-link" data-scroll="'+id+'">'+t+'</button>').join('');
 return '<div class="content reading"><div class="lesson-columns"><div class="article">'+
 '<header class="lesson-heading" id="goals"><div class="edition"><span>COURSE '+pad(n)+'　·　'+esc(m.title)+'</span><span>第 '+n+' / 30 课</span></div><div class="rail"><i style="width:'+n/30*100+'%"></i></div><h1>'+esc(c.title)+'</h1><div class="byline">'+esc(l.english)+'　·　约 '+l.minutes+' 分钟'+(done?'　✓ 已完成':'')+'</div><p class="opening">'+esc(c.intro)+'</p><details class="goals"><summary>这节课你会学到什么</summary><ul class="learning-list">'+d.goals.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul></details><nav class="inline-contents" aria-label="本课目录">'+links+'</nav></header>'+
 '<section class="chapter" id="principles"><h2><span>01.</span> '+esc(c.q1)+'</h2>'+prose(c.p1)+prose(c.p2)+'<h2><span>02.</span> '+esc(c.q2)+'</h2>'+prose(c.p3)+'</section>'+
 '<section class="lab-section" id="experiment"><div class="labtitle">交互实验　/　本地演示</div><h2>'+esc(c.lab)+'</h2><p>'+esc(c.predict)+'</p>'+window.labKit.markup(n)+'<div class="explain"><strong>怎么看这个结果？</strong>'+prose(c.explain)+'</div></section>'+
 '<section class="chapter transfer"><h2><span>03.</span> 换个情境试试</h2>'+prose(c.transfer)+'<details><summary>想好后，展开参考思路</summary>'+prose(c.answer)+'</details></section>'+
 (n<=2?'<details class="extra"><summary>'+ (n===1?'再试一次，用五个候选词观察温度':'再试一次，分配一个更大的上下文窗口')+'</summary>'+simulation(n)+'</details>':'')+
 '<section class="chapter" id="advanced"><h2><span>04.</span> 深入理解 '+esc(l.title)+'</h2>'+d.deep.map(s=>'<div class="further"><h3>'+esc(s[0])+'</h3>'+prose(s[1])+'</div>').join('')+'<details class="concepts"><summary>回顾本课的基础概念</summary>'+l.sections.map(s=>'<h3>'+esc(s[0])+'</h3>'+prose(s[1])).join('')+'</details></section>'+
 '<section class="panel" id="diagram"><h2>原理图解</h2>'+richDiagram(d.visual)+(n===2?diagramMarkup(l,n):'')+'<h3 class="section-label">关键概念对比</h3>'+compareMarkup(d.compare)+'</section>'+
 '<section class="panel example" id="case"><h2>实际案例</h2><h3>'+esc(l.example[0])+'</h3><p>'+esc(l.example[1])+'</p><div class="worked-case"><h3>'+esc(d.worked[0])+'</h3>'+d.worked[1].map((w,i)=>'<div class="case-step"><span class="case-index">'+pad(i+1)+'</span><div><strong>'+esc(w[0])+'</strong><p>'+esc(w[1])+'</p></div></div>').join('')+'</div></section>'+
 '<section class="panel practice" id="practice"><h2>动手练习</h2><p>'+esc(l.practice[0])+'</p><div class="goal"><strong>完成标准</strong><br>'+esc(l.practice[1])+'</div>'+practiceMarkup(d,n)+'</section>'+
 '<section class="panel" id="notes"><h2>术语与学习笔记</h2><h3>记住这三个关键点</h3><ul class="learning-list recap">'+d.recall.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><table class="terms-table"><thead><tr><th>英文术语</th><th>中文释义</th></tr></thead><tbody>'+l.terms.map(t=>'<tr><td>'+esc(t[0])+'</td><td>'+esc(t[1])+'</td></tr>').join("")+'</tbody></table><div class="toolbar"><button class="button secondary small" id="copy-notes">复制本课笔记</button><button class="button secondary small" id="download-notes">导出 Markdown</button></div><label for="personal-note" style="display:block;font-size:15px;font-weight:650;margin-top:20px">我的理解与问题</label><textarea id="personal-note" class="note-area" placeholder="用自己的话解释本课，记录实验结果和待解决的问题…">'+esc(state.notes[n]||"")+'</textarea><div class="toolbar"><button class="button small" id="save-note">保存我的笔记</button><span class="panel-sub" style="align-self:center">只保存在此设备的浏览器中</span></div></section>'+
 '<section class="panel" id="quiz"><h2>随堂测试</h2><p class="panel-sub">理解概念比背诵英文更重要。'+(Number.isFinite(state.scores[n])?'上次成绩'+(state.scoreVersions[n]===2?'':'（旧版题库）')+'：'+state.scores[n]+'%。':'')+'</p><div id="quiz-content"></div></section>'+
 '<section class="panel" id="sources"><h2>延伸阅读</h2><p class="panel-sub">官方文档、原始论文或标准，建议结合本课知识继续阅读；规范和产品实现会随版本变化。</p><ul class="source-list">'+d.sources.map(s=>'<li><a href="'+esc(s[1])+'" target="_blank" rel="noopener noreferrer">'+esc(s[0])+' <span aria-hidden="true">↗</span></a></li>').join('')+'</ul></section>'+
 '<div class="lesson-bottom">'+(n>1?'<button class="button secondary" data-route="'+(n-1)+'">上一课</button>':'<button class="button secondary" data-route="overview">课程总览</button>')+'<button class="button '+(done?'secondary':'success')+'" data-complete="'+n+'">'+(done?'✓ 已完成 · 取消标记':'标记本课完成')+'</button>'+(n<30?'<button class="button" data-route="'+(n+1)+'">下一课</button>':'<button class="button" data-route="overview">返回总览</button>')+'</div></div>'+
 '<aside class="aside-card"><h3>本课目录</h3>'+side.map(s=>'<button class="aside-link" data-scroll="'+s[0]+'">'+esc(s[1])+'</button>').join("")+'<button class="button '+(done?'secondary':'success')+'" data-complete="'+n+'">'+(done?'✓ 已完成':'标记本课完成')+'</button><small>建议先完成练习与测试，再进入下一课。</small></aside></div></div>'
}
function renderQuiz(){
 if(typeof route!=="number")return;
 const l=lessons[route-1],n=l.quiz.length;let score=0;
 l.quiz.forEach((q,i)=>{if(quizAnswers[i]===q.a)score++});
 $("#quiz-content").innerHTML=l.quiz.map((q,i)=>'<div class="quiz-question"><h3>'+pad(i+1)+'. '+esc(q.q)+'</h3>'+q.o.map((o,j)=>'<label class="choice '+(quizSubmitted?(j===q.a?'correct':quizAnswers[i]===j?'wrong':''):'')+'"><input type="radio" name="q'+i+'" value="'+j+'" data-question="'+i+'" '+(quizAnswers[i]===j?'checked':'')+' '+(quizSubmitted?'disabled':'')+'><span>'+String.fromCharCode(65+j)+'. '+esc(o)+'</span></label>').join("")+(quizSubmitted?'<div class="feedback">'+(quizAnswers[i]===q.a?'✓ 回答正确。':'正确答案：'+String.fromCharCode(65+q.a)+'。')+esc(q.e)+'</div>':'')+'</div>').join("")+(quizSubmitted?'<div class="quiz-result" role="status"><div><span>本次成绩</span><br><strong>'+Math.round(score/n*100)+'%</strong></div><div>'+score+' / '+n+' 正确<br><span>'+(score===n?'全部正确！':'复习答错的知识点')+'</span></div></div><button class="button secondary" id="retry-quiz">重新测试</button>':'<div class="toolbar"><button id="submit-quiz" class="button" '+(Object.keys(quizAnswers).length!==n?'disabled':'')+'>提交并查看成绩</button><span class="panel-sub" id="answer-count" style="align-self:center">'+Object.keys(quizAnswers).length+'/'+n+' 已答</span></div>')
}
function renderTemp(){const v=Number($("#temperature").value);$("#temp-label").value=v.toFixed(1);const words=["温暖","宁静","梦幻","神秘","荒诞"],logits=[3,2.5,1.7,1,.2],weights=logits.map(x=>Math.exp((x-3)/Math.max(v,.05))),total=weights.reduce((a,b)=>a+b,0);$("#temp-bars").innerHTML=words.map((w,i)=>{const p=weights[i]/total*100;return '<div class="sim-row"><span>'+w+'</span><div class="sim-track"><div class="sim-fill" style="width:'+p+'%"></div></div><span style="text-align:right;font-variant-numeric:tabular-nums">'+p.toFixed(1)+'%</span></div>'}).join("");$("#temp-desc").textContent=v<.4?"概率更集中，最高分候选更容易被选择。":v<1?"分布较集中，也保留一定的多样性。":"分布更平坦，低分候选获得更多机会。"}
function renderBudget(){const vals=["history","files","reply"].map(x=>{const a=Number($("#"+x).value);$("#"+x+"-out").value=a+"K";return a}),sum=vals.reduce((a,b)=>a+b,0),scale=Math.max(sum,128);$("#budget").querySelectorAll("span").forEach((x,i)=>x.style.width=vals[i]/scale*100+"%");$("#budget-desc").innerHTML="使用预算 <strong>"+sum+"K / 128K</strong>。 "+(sum>128?'<span class="warning">超出 '+(sum-128)+'K。可筛选文件、摘要历史或减少输出预留。</span>':"剩余 "+(128-sum)+"K。注意保留真实系统指令等开销。")}
function noteText(n){
 const l=lessons[n-1],d=l.deep,c=window.tutorials[n-1];
 const bullets=a=>a.map(x=>"- "+x).join("\n");
 const pairs=a=>a.map(s=>"- **"+s[0]+"**："+s[1]).join("\n");
 return "# AI 学习笔记 "+pad(n)+"： "+l.title+"\n\n"+[c.title,c.intro,"## "+c.q1,c.p1,c.p2,"## "+c.q2,c.p3,"## 交互实验 · "+c.lab,c.predict,c.explain,"## 换个情境试试",c.transfer,c.answer].join("\n\n")+"\n\n"+l.summary+"\n\n## 学习目标\n"+bullets(d.goals)+"\n\n## 基础知识\n"+pairs(l.sections)+"\n\n## 深入技术原理\n"+pairs(d.deep)+"\n\n## 原理流程\n"+pairs(d.visual)+"\n\n## 概念对比\n"+d.compare[0]+"｜"+d.compare[1]+"\n"+bullets(d.compare.slice(2))+"\n\n## 案例\n"+l.example.join("：")+"\n\n### "+d.worked[0]+"\n"+pairs(d.worked[1])+"\n\n## 实操\n"+l.practice[0]+"\n\n完成标准："+l.practice[1]+"\n"+d.steps.map((s,i)=>(i+1)+". "+s).join("\n")+"\n\n### 实验提示词\n"+d.prompt+"\n\n### 参考完成结果\n"+d.expected+"\n\n## 知识回顾\n"+bullets(d.recall)+"\n\n## 术语\n"+pairs(l.terms)+"\n\n## 延伸阅读\n"+d.sources.map(s=>"- ["+s[0]+"]("+s[1]+")").join("\n")+(state.notes[n]?"\n\n## 我的理解与问题\n"+state.notes[n]:"");
}
function saveNote(){if(typeof route!=="number")return;state.notes[route]=$("#personal-note").value.trim();persist();toast("笔记已保存在本设备")}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast("已复制")}catch{const t=document.createElement("textarea");t.value=text;document.body.append(t);t.select();try{if(document.execCommand("copy"))toast("已复制");else toast("复制失败，请使用导出 Markdown")}catch{toast("复制失败，请使用导出 Markdown")}t.remove()}}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500)}
function glossary(){return '<div class="content"><div class="lesson-heading"><div class="eyebrow">学习工具</div><h1>术语词典</h1><p class="lead">从英文缩写到中文含义，按关键词查找相关课程。</p></div><input class="filter" id="term-filter" type="search" placeholder="搜索 LLM、MCP、Token…" aria-label="搜索术语"><section class="panel"><table class="terms-table"><thead><tr><th>术语</th><th>释义</th><th>相关课</th></tr></thead><tbody id="glossary-results"></tbody></table></section></div>'}
function renderTerms(q=""){const m=new Map();lessons.forEach((l,i)=>l.terms.forEach(t=>{const key=t[0].toLowerCase();if(!m.has(key))m.set(key,{term:t[0],desc:t[1],ns:[]});m.get(key).ns.push(i+1)}));const rows=[...m.values()].filter(t=>(t.term+" "+t.desc).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.term.localeCompare(b.term));$("#glossary-results").innerHTML=rows.map(t=>'<tr><td>'+esc(t.term)+'</td><td>'+esc(t.desc)+'</td><td>'+t.ns.map(n=>'<button class="text-button" data-route="'+n+'">'+pad(n)+'</button>').join("")+'</td></tr>').join("")||'<tr><td colspan="3">未找到匹配术语。</td></tr>'}
function notesPage(){const ns=Object.keys(state.notes).map(Number).filter(n=>n>=1&&n<=30&&state.notes[n]?.trim()).sort((a,b)=>a-b);return '<div class="content"><div class="lesson-heading"><div class="eyebrow">学习工具</div><h1>我的笔记</h1><p class="lead">你用自己的话记录的理解、实验结果与问题。笔记保存在当前浏览器，可导出到 Obsidian 或其他 Markdown 工具。</p><button class="button secondary" id="export-all" '+(!ns.length?'disabled':'')+'>导出我的笔记</button></div><section class="panel">'+(ns.length?ns.map(n=>'<div class="notes-entry"><div><h3>第 '+pad(n)+' 课 · '+esc(lessons[n-1].title)+'</h3><p>'+esc(state.notes[n])+'</p></div><button class="button secondary small" data-route="'+n+'">查看课程</button></div>').join(""):'<div class="empty">暂时没有个人笔记。打开任意课程，在“术语与学习笔记”中记录并保存。</div>')+'</section></div>'}
function easyExample(n,i){
 const [,question,outcome]=window.easyLessons[n-1].examples[i];
 if(n===1)return '<div class="weather '+(i?'snow':'rain')+'"><div class="cloud" aria-hidden="true"><i></i><i></i><i></i></div><p>'+esc(question)+'<strong>'+esc(outcome)+'</strong></p></div>';
 return '<p class="say">'+esc(question)+'</p><p class="result">'+esc(outcome)+'</p>';
}
function easyPage(n){
 const c=window.easyLessons[n-1];
 const opts=window.easyLessons.map((it,j)=>'<option value="'+(j+1)+'" '+(j+1===n?'selected':'')+'>'+pad(j+1)+'　'+esc(it.title)+'</option>').join('');
 return '<div class="easy-wrap"><header class="easy-head"><strong>AI 进阶实验室</strong><label class="chooser">选课　⌄<select id="choose-easy" aria-label="选择课程">'+opts+'</select></label></header>'+
 '<article class="easy"><div class="counter">第 '+n+' 课　/　共 30 课</div><h1>'+esc(c.title)+'</h1><p class="ein">'+esc(c.intro)+'</p>'+
 '<section class="try-easy"><h2>'+esc(c.ask)+'</h2><div class="echoices">'+c.examples.map(([a],i)=>'<button aria-pressed="'+(i===0)+'" data-sample="'+i+'">'+esc(a)+'</button>').join('')+'</div><div id="easy-example" aria-live="polite">'+easyExample(n,0)+'</div></section>'+
 '<p class="epoint">'+esc(c.point)+'</p><details class="eprompt"><summary>想自己试试？看这句提示词</summary><p>'+esc(c.prompt)+'</p><button class="text-button" id="copy-easy">复制这句话</button></details>'+
 '<nav class="enav" aria-label="课程翻页">'+(n>1?'<a href="#lesson-'+(n-1)+'">上一课</a>':'')+'<a class="enext" href="#'+(n<30?'lesson-'+(n+1):'lesson-1')+'">'+(n<30?'下一课':'回到第一课')+'　→</a></nav>'+
 '<footer class="efoot"><a href="#deep-'+n+'">看本课详细讲解和实验</a></footer></article></div>';
}
let jumpLab=false,easyNumber=1;

function render(){
 const h=location.hash.slice(1),simple=h.match(/^lesson-([1-9]|[12][0-9]|30)$/);
 const isSimple=!!simple||!h;
 document.body.classList.toggle("simple",isSimple);
 if(isSimple){
  route="easy";easyNumber=simple?Number(simple[1]):Number.isInteger(state.easyLast)&&state.easyLast>=1&&state.easyLast<=30?state.easyLast:1;
  state.easyLast=easyNumber;persist();view.innerHTML=easyPage(easyNumber);document.title=window.easyLessons[easyNumber-1].title+" | AI 进阶实验室";
  window.scrollTo(0,0);return;
 }
 const match=h.match(/^deep-(\d+)$/);route=match&&+match[1]>=1&&+match[1]<=30?+match[1]:["glossary","notes"].includes(h)?h:"overview";
 quizAnswers={};quizSubmitted=false;
 if(typeof route==="number"){state.last=route;persist();collapsed.delete(modules.indexOf(moduleFor(route)));$("#breadcrumb").textContent=moduleFor(route).title+" / 第 "+pad(route)+" 课";view.innerHTML=lesson(route);renderQuiz();if(route===1)renderTemp();if(route===2)renderBudget();document.title="第 "+pad(route)+" 课 · "+lessons[route-1].title+" | AI 进阶实验室"}
 else {$("#breadcrumb").textContent="学习中心 / "+(route==="overview"?"课程总览":route==="glossary"?"术语词典":"我的笔记");view.innerHTML=route==="glossary"?glossary():route==="notes"?notesPage():overview();if(route==="glossary")renderTerms();document.title="AI 进阶实验室 · "+(route==="overview"?"课程总览":route==="glossary"?"术语词典":"我的笔记")}
 renderNav();window.scrollTo(0,0);if(jumpLab){jumpLab=false;document.getElementById("experiment")?.scrollIntoView({block:"start"})}
}
function refreshLessonStatus(){const y=window.scrollY,n=route;const savedAnswers=quizAnswers,savedSubmitted=quizSubmitted;const note=$("#personal-note")?.value;view.innerHTML=lesson(n);if(note!==undefined)$("#personal-note").value=note;quizAnswers=savedAnswers;quizSubmitted=savedSubmitted;renderQuiz();if(n===1)renderTemp();if(n===2)renderBudget();renderNav();window.scrollTo(0,y)}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.id==="to-easy"){goto("lesson-"+(typeof route==="number"?route:state.easyLast||1));return}
 if(route==="easy"&&b.dataset.sample!==undefined){
  const i=Number(b.dataset.sample);
  for(const j of [0,1])$('[data-sample="'+j+'"]').setAttribute("aria-pressed",String(i===j));
  $("#easy-example").innerHTML=easyExample(easyNumber,i);return
 }
 if(b.id==="copy-easy"){copyText(window.easyLessons[easyNumber-1].prompt);return}
 if(b.dataset.try){jumpLab=true;goto(+b.dataset.try);return}
 if(b.dataset.route!==undefined){const r=b.dataset.route;goto(/^\d+$/.test(r)?Number(r):r);return}
 if(b.dataset.module!==undefined){const i=Number(b.dataset.module);collapsed.has(i)?collapsed.delete(i):collapsed.add(i);renderNav();return}
 if(b.dataset.scroll){document.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:"smooth",block:"start"});return}
 if(b.dataset.complete){const n=Number(b.dataset.complete),done=state.completed.includes(n);state.completed=done?state.completed.filter(x=>x!==n):[...state.completed,n];if(!done&&n<30)state.last=n+1;persist();refreshLessonStatus();toast(done?"已取消完成标记":"本课已完成，继续保持！");return}
 if(b.id==="copy-practice"){copyText(lessons[route-1].deep.prompt);return}
 if(b.id==="menu-toggle"){toggleSidebar();return}if(b.id==="copy-notes"){state.notes[route]=$("#personal-note").value.trim();persist();copyText(noteText(route));return}if(b.id==="download-notes"){state.notes[route]=$("#personal-note").value.trim();persist();download("AI学习笔记-"+pad(route)+".md",noteText(route));return}if(b.id==="save-note"){saveNote();return}
 if(b.id==="submit-quiz"&&!quizSubmitted){const qs=lessons[route-1].quiz;if(Object.keys(quizAnswers).length===qs.length){state.scores[route]=Math.round(qs.filter((q,i)=>quizAnswers[i]===q.a).length/qs.length*100);state.scoreVersions[route]=2;persist();quizSubmitted=true;renderQuiz()};return}
 if(b.id==="retry-quiz"){quizAnswers={};quizSubmitted=false;renderQuiz();return}
 if(b.id==="export-all"){const ns=Object.keys(state.notes).map(Number).filter(n=>state.notes[n]?.trim()).sort((a,b)=>a-b);download("AI进阶学习-个人笔记.md",ns.map(n=>noteText(n)).join("\n\n---\n\n"))}
});
document.addEventListener("input",e=>{
 const t=e.target;if(t.id==="search"){query=t.value;renderNav()}else if(t.id==="temperature")renderTemp();else if(["history","files","reply"].includes(t.id))renderBudget();else if(t.id==="term-filter")renderTerms(t.value)
});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="choose-easy"){goto("lesson-"+t.value);return}if(t.dataset.practice!==undefined&&typeof route==="number"){const d=lessons[route-1].deep,i=Number(t.dataset.practice);if(!Number.isInteger(i)||i<0||i>=d.steps.length)return;const a=Array.isArray(state.practiceChecks[route])?state.practiceChecks[route]:[];a[i]=t.checked;state.practiceChecks[route]=a;$("#practice-count").textContent=d.steps.filter((_,k)=>a[k]).length+" / "+d.steps.length;persist();return}if(t.dataset.question!==undefined&&!quizSubmitted){quizAnswers[Number(t.dataset.question)]=Number(t.value);const q=lessons[route-1].quiz.length;$("#submit-quiz").disabled=Object.keys(quizAnswers).length!==q;$("#answer-count").textContent=Object.keys(quizAnswers).length+"/"+q+" 已答"}});
for(const type of ["input","change","click"])document.addEventListener(type,window.labKit.handle);
$("#backdrop").addEventListener("click",closeSidebar);
$(".skip").addEventListener("click",e=>{e.preventDefault();view.focus();view.scrollIntoView({block:"start"})});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSidebar()});
window.addEventListener("hashchange",render);render();
})();
