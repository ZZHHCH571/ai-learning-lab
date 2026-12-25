(() => {
"use strict";
const lessons=window.lessons, modules=window.modules, $=(s)=>document.querySelector(s), view=$("#view");
const storeKey="ai-lab-progress-v1";
let state={completed:[],notes:{},scores:{},last:2};
try{const s=JSON.parse(localStorage.getItem(storeKey));if(s&&Array.isArray(s.completed))state={...state,...s,completed:s.completed.filter(x=>Number.isInteger(x)&&x>=1&&x<=30),notes:s.notes||{},scores:s.scores||{}}}catch{}
let collapsed=new Set(), route="overview", query="", quizAnswers={}, quizSubmitted=false, toastTimer;
const esc=(x)=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const pad=n=>String(n).padStart(2,"0");
const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast("本浏览器无法保存进度；当前页面仍可学习。")}};
function toast(t){const box=$("#toast");box.textContent=t;box.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove("show"),2400)}
function moduleFor(i){return modules.find(m=>i>=m.range[0]&&i<=m.range[1])}
function goto(r){ const h=r==="overview"?"overview":typeof r==="number"?"lesson-"+r:r; if(location.hash.slice(1)===h){render()}else location.hash=h;closeSidebar()}
function closeSidebar(){ $("#sidebar").classList.remove("open");$("#backdrop").classList.remove("show");$("#menu-toggle").setAttribute("aria-expanded","false") }
function toggleSidebar(){const open=$("#sidebar").classList.toggle("open");$("#backdrop").classList.toggle("show",open);$("#menu-toggle").setAttribute("aria-expanded",String(open))}
function updateProgress(){const n=new Set(state.completed).size;$("#side-count").textContent=n+"/30";$("#side-progress").style.width=(n/30*100)+"%"}
function renderNav(){
  const q=query.trim().toLowerCase();
  $(".nav-overview").classList.toggle("active",route==="overview");
  $("#course-nav").innerHTML=modules.map((m,i)=>{
    const rows=[];for(let n=m.range[0];n<=m.range[1];n++){const l=lessons[n-1];if(q&&!([l.title,l.english,l.summary,...l.terms.flat()].join(" ").toLowerCase().includes(q)))continue;rows.push('<button class="lesson-nav '+(route===n?'active':'')+'" data-route="'+n+'" '+(route===n?'aria-current="page"':'')+'><span class="num">'+pad(n)+'</span><span>'+esc(l.title)+'</span><span class="nav-done">'+(state.completed.includes(n)?'✓':'')+'</span></button>')}
    if(!rows.length)return "";
    const hide=collapsed.has(i)&&!q;return '<section class="module-group"><button class="module-toggle" data-module="'+i+'" aria-expanded="'+!hide+'"><span class="module-icon">'+pad(i+1)+'</span>'+esc(m.title)+'<span class="chev">'+(hide?'＋':'−')+'</span></button>'+(hide?'':'<div class="lesson-nav-items">'+rows.join('')+'</div>')+'</section>'
  }).join("")||'<div class="empty">未找到匹配的课程</div>';updateProgress()
}
function nextLesson(){const l=Number(state.last);if(l>=1&&l<=30&&!state.completed.includes(l))return l;return lessons.findIndex((_,i)=>!state.completed.includes(i+1))+1||1}
function overview(){
 const next=nextLesson(), all=state.completed.length===30;
 const scoreValues=Object.values(state.scores).filter(Number.isFinite);
 const avg=scoreValues.length?Math.round(scoreValues.reduce((a,b)=>a+b,0)/scoreValues.length)+"%":"—";
 return '<div class="content"><section class="hero"><div><div class="eyebrow">中文 AI 进阶课程</div><h1>从会用 AI，到真正理解 AI</h1><p>30 节课，从大语言模型原理到 Agent、Skills、MCP 与独立项目。以图解、实操和随堂测试建立自己的知识体系。</p><button class="button" data-route="'+next+'">'+(all?'复习课程':state.completed.length?'继续学习 · 第 '+pad(next)+' 课':'继续学习 · 第 '+pad(next)+' 课')+'</button></div><div class="hero-visual" aria-hidden="true"><div class="orbit"><div class="orbit-ring"></div><div class="orbit-ring r2"></div><div class="orbit-ring r3"></div><div class="orbit-core">AI</div><div class="orbit-label">LLM</div><div class="orbit-label">Agent</div><div class="orbit-label">Skills</div><div class="orbit-label">MCP</div></div></div></section>'+
 '<div class="metrics"><div class="metric"><div class="metric-icon">▤</div><div><strong>30</strong><span>系统课程</span></div></div><div class="metric"><div class="metric-icon">✓</div><div><strong>'+state.completed.length+'/30</strong><span>已完成课程</span></div></div><div class="metric"><div class="metric-icon">%</div><div><strong>'+avg+'</strong><span>平均测验成绩</span></div></div></div>'+
 '<div class="section-head"><div><h2>四阶段学习路径</h2><p>建议按顺序学习，也可以搜索感兴趣的术语。</p></div></div><div class="module-grid">'+modules.map((m,i)=>{
 const count=state.completed.filter(n=>n>=m.range[0]&&n<=m.range[1]).length,total=m.range[1]-m.range[0]+1;
 const rows=Array.from({length:total},(_,j)=>m.range[0]+j).map(n=>'<button class="preview-row" data-route="'+n+'"><span>'+pad(n)+'　'+esc(lessons[n-1].title)+'</span><span class="subtle">'+(state.completed.includes(n)?"已完成":lessons[n-1].minutes+" 分钟")+'</span></button>').join("");
 return '<section class="module-card"><div class="module-head"><div class="module-symbol">'+['◎','⌘','{ }','↳'][i]+'</div><div><h3>'+esc(m.title)+'</h3><p>'+esc(m.desc)+'</p></div></div><div class="module-meta"><span>第 '+pad(m.range[0])+'—'+pad(m.range[1])+' 课</span><span>'+count+'/'+total+' 完成</span></div><div class="module-progress"><div style="width:'+count/total*100+'%"></div></div><div class="course-preview">'+rows+'</div></section>'
 }).join("")+'</div></div>'
}
function simulation(n){
 if(n===1)return '<section class="panel" id="experiment"><h2>交互实验：温度如何影响生成</h2><p class="panel-sub">假设模型要补全一句话：“这座文化书院给人一种 ____ 的感觉。”拖动温度参数，观察概率变化。</p><div class="range-row"><label for="temperature">Temperature 温度</label><output id="temp-label">0.7</output></div><input class="range" id="temperature" type="range" min="0" max="2" step="0.1" value="0.7"><div class="sim-grid" id="temp-bars"></div><div class="sim-desc" id="temp-desc"></div><p class="panel-sub" style="margin-top:10px">教学模拟：候选分数为假设值，使用 Softmax 转换，不是真实模型概率。低温也不能保证事实准确。</p></section>';
 if(n===2)return '<section class="panel" id="experiment"><h2>交互实验：上下文预算</h2><p class="panel-sub">假设一个模型的总窗口为 128K Token。调整三类信息量，观察何时需要筛选资料或摘要。</p><div class="range-row"><label for="history">历史对话</label><output id="history-out">32K</output></div><input class="range" id="history" type="range" min="0" max="100" step="1" value="32"><div class="range-row"><label for="files">文件与工具结果</label><output id="files-out">48K</output></div><input class="range" id="files" type="range" min="0" max="100" step="1" value="48"><div class="range-row"><label for="reply">预留输出</label><output id="reply-out">16K</output></div><input class="range" id="reply" type="range" min="1" max="64" step="1" value="16"><div class="budget" id="budget"><span></span><span></span><span></span></div><div class="legend"><span><i style="background:#7788e8"></i>历史对话</span><span><i style="background:#4ca68e"></i>文件与工具</span><span><i style="background:#e3b66b"></i>预留输出</span></div><div class="sim-desc" id="budget-desc" style="margin-top:13px"></div><p class="panel-sub" style="margin-top:10px">简化模拟：系统指令等开销未单列，真实容量与输出限制因模型和应用实现而异。</p></section>';
 return "";
}
function diagramMarkup(l,n){
 if(n===2)return '<div class="context-map"><div class="context-buckets">'+['本轮指令','历史对话','资料与工具结果'].map(x=>'<div class="context-source">'+x+'</div>').join('')+'</div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node">构造上下文<span>筛选、排序、必要时摘要</span></div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node">模型计算</div><div class="flow-connect" aria-hidden="true">↓</div><div class="context-node final-node">输出与摘要</div></div><div class="memory-compare"><div><strong>模型参数</strong><span>学到的能力 · 训练更新</span></div><div><strong>当前上下文</strong><span>工作台 · 本轮可用信息</span></div><div><strong>产品记忆</strong><span>档案柜 · 按需提供信息</span></div></div>';
 return '<div class="diagram">'+l.flow.map((x,i)=>'<div class="diagram-item"><strong>'+pad(i+1)+'</strong>'+esc(x)+'</div>').join("")+'</div>'
}
function lesson(n){
 const l=lessons[n-1],m=moduleFor(n),done=state.completed.includes(n);
 const side=[["principles","知识讲解"],["diagram","原理图解"],...(n<=2?[["experiment","交互实验"]]:[]),["case","实际案例"],["practice","动手练习"],["notes","术语与笔记"],["quiz","随堂测试"]];
 return '<div class="content"><div class="lesson-heading"><div class="eyebrow">第 '+pad(n)+' 课 / '+esc(m.title)+'</div><h1>'+esc(l.title)+'</h1><p class="lead">'+esc(l.summary)+'</p><div class="meta-row"><span class="tag">'+esc(l.english)+'</span><span class="tag">建议 '+l.minutes+' 分钟</span><span class="tag">图文与实操</span>'+(done?'<span class="tag complete">✓ 已完成</span>':'')+'</div></div><div class="lesson-columns"><div class="article">'+
 '<section class="panel" id="principles"><h2>知识讲解</h2>'+l.sections.map((s,i)=>'<div class="concept-section"><h3><span class="count">'+pad(i+1)+'</span><span>'+esc(s[0])+'</span></h3><p>'+esc(s[1])+'</p></div>').join("")+'</section>'+
 '<section class="panel" id="diagram"><h2>原理图解</h2><p class="panel-sub">'+(n===2?'三类输入如何汇合，并进入一次模型计算。':'按照顺序理解关键环节之间的关系。')+'</p>'+diagramMarkup(l,n)+'</section>'+
 simulation(n)+
 '<section class="panel example" id="case"><h2>实际案例</h2><h3>'+esc(l.example[0])+'</h3><p>'+esc(l.example[1])+'</p></section>'+
 '<section class="panel practice" id="practice"><h2>动手练习</h2><p>'+esc(l.practice[0])+'</p><div class="goal"><strong>完成标准</strong><br>'+esc(l.practice[1])+'</div></section>'+
 '<section class="panel" id="notes"><h2>术语与学习笔记</h2><table class="terms-table"><thead><tr><th>英文术语</th><th>中文释义</th></tr></thead><tbody>'+l.terms.map(t=>'<tr><td>'+esc(t[0])+'</td><td>'+esc(t[1])+'</td></tr>').join("")+'</tbody></table><div class="toolbar"><button class="button secondary small" id="copy-notes">复制本课笔记</button><button class="button secondary small" id="download-notes">导出 Markdown</button></div><label for="personal-note" style="display:block;font-size:15px;font-weight:650;margin-top:20px">我的理解与问题</label><textarea id="personal-note" class="note-area" placeholder="用自己的话解释本课，记录实验结果和待解决的问题…">'+esc(state.notes[n]||"")+'</textarea><div class="toolbar"><button class="button small" id="save-note">保存我的笔记</button><span class="panel-sub" style="align-self:center">只保存在此设备的浏览器中</span></div></section>'+
 '<section class="panel" id="quiz"><h2>随堂测试</h2><p class="panel-sub">理解概念比背诵英文更重要。'+(Number.isFinite(state.scores[n])?'上次成绩：'+state.scores[n]+'%。':'')+'</p><div id="quiz-content"></div></section>'+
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
function noteText(n){const l=lessons[n-1];return "# AI 学习笔记 "+pad(n)+"： "+l.title+"\n\n"+l.summary+"\n\n## 核心知识\n"+l.sections.map(s=>"- **"+s[0]+"**："+s[1]).join("\n")+"\n\n## 原理\n"+l.flow.join(" → ")+"\n\n## 术语\n"+l.terms.map(t=>"- "+t[0]+"："+t[1]).join("\n")+"\n\n## 案例\n"+l.example.join("：")+"\n\n## 练习\n"+l.practice[0]+"\n\n完成标准："+l.practice[1]+(state.notes[n]?"\n\n## 我的理解与问题\n"+state.notes[n]:"")}
function saveNote(){if(typeof route!=="number")return;state.notes[route]=$("#personal-note").value.trim();persist();toast("笔记已保存在本设备")}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast("已复制")}catch{const t=document.createElement("textarea");t.value=text;document.body.append(t);t.select();try{if(document.execCommand("copy"))toast("已复制");else toast("复制失败，请使用导出 Markdown")}catch{toast("复制失败，请使用导出 Markdown")}t.remove()}}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500)}
function glossary(){return '<div class="content"><div class="lesson-heading"><div class="eyebrow">学习工具</div><h1>术语词典</h1><p class="lead">从英文缩写到中文含义，按关键词查找相关课程。</p></div><input class="filter" id="term-filter" type="search" placeholder="搜索 LLM、MCP、Token…" aria-label="搜索术语"><section class="panel"><table class="terms-table"><thead><tr><th>术语</th><th>释义</th><th>相关课</th></tr></thead><tbody id="glossary-results"></tbody></table></section></div>'}
function renderTerms(q=""){const m=new Map();lessons.forEach((l,i)=>l.terms.forEach(t=>{const key=t[0].toLowerCase();if(!m.has(key))m.set(key,{term:t[0],desc:t[1],ns:[]});m.get(key).ns.push(i+1)}));const rows=[...m.values()].filter(t=>(t.term+" "+t.desc).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.term.localeCompare(b.term));$("#glossary-results").innerHTML=rows.map(t=>'<tr><td>'+esc(t.term)+'</td><td>'+esc(t.desc)+'</td><td>'+t.ns.map(n=>'<button class="text-button" data-route="'+n+'">'+pad(n)+'</button>').join("")+'</td></tr>').join("")||'<tr><td colspan="3">未找到匹配术语。</td></tr>'}
function notesPage(){const ns=Object.keys(state.notes).map(Number).filter(n=>n>=1&&n<=30&&state.notes[n]?.trim()).sort((a,b)=>a-b);return '<div class="content"><div class="lesson-heading"><div class="eyebrow">学习工具</div><h1>我的笔记</h1><p class="lead">你用自己的话记录的理解、实验结果与问题。笔记保存在当前浏览器，可导出到 Obsidian 或其他 Markdown 工具。</p><button class="button secondary" id="export-all" '+(!ns.length?'disabled':'')+'>导出我的笔记</button></div><section class="panel">'+(ns.length?ns.map(n=>'<div class="notes-entry"><div><h3>第 '+pad(n)+' 课 · '+esc(lessons[n-1].title)+'</h3><p>'+esc(state.notes[n])+'</p></div><button class="button secondary small" data-route="'+n+'">查看课程</button></div>').join(""):'<div class="empty">暂时没有个人笔记。打开任意课程，在“术语与学习笔记”中记录并保存。</div>')+'</section></div>'}
function render(){
 const h=location.hash.slice(1),match=h.match(/^lesson-(\d+)$/);route=match&&+match[1]>=1&&+match[1]<=30?+match[1]:["glossary","notes"].includes(h)?h:"overview";
 quizAnswers={};quizSubmitted=false;
 if(typeof route==="number"){state.last=route;persist();collapsed.delete(modules.indexOf(moduleFor(route)));$("#breadcrumb").textContent=moduleFor(route).title+" / 第 "+pad(route)+" 课";view.innerHTML=lesson(route);renderQuiz();if(route===1)renderTemp();if(route===2)renderBudget();document.title="第 "+pad(route)+" 课 · "+lessons[route-1].title+" | AI 进阶实验室"}
 else {$("#breadcrumb").textContent="学习中心 / "+(route==="overview"?"课程总览":route==="glossary"?"术语词典":"我的笔记");view.innerHTML=route==="glossary"?glossary():route==="notes"?notesPage():overview();if(route==="glossary")renderTerms();document.title="AI 进阶实验室 · "+(route==="overview"?"课程总览":route==="glossary"?"术语词典":"我的笔记")}
 renderNav();window.scrollTo(0,0);
}
function refreshLessonStatus(){const y=window.scrollY,n=route;const savedAnswers=quizAnswers,savedSubmitted=quizSubmitted;const note=$("#personal-note")?.value;view.innerHTML=lesson(n);if(note!==undefined)$("#personal-note").value=note;quizAnswers=savedAnswers;quizSubmitted=savedSubmitted;renderQuiz();if(n===1)renderTemp();if(n===2)renderBudget();renderNav();window.scrollTo(0,y)}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.route!==undefined){const r=b.dataset.route;goto(/^\d+$/.test(r)?Number(r):r);return}
 if(b.dataset.module!==undefined){const i=Number(b.dataset.module);collapsed.has(i)?collapsed.delete(i):collapsed.add(i);renderNav();return}
 if(b.dataset.scroll){document.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:"smooth",block:"start"});return}
 if(b.dataset.complete){const n=Number(b.dataset.complete),done=state.completed.includes(n);state.completed=done?state.completed.filter(x=>x!==n):[...state.completed,n];if(!done&&n<30)state.last=n+1;persist();refreshLessonStatus();toast(done?"已取消完成标记":"本课已完成，继续保持！");return}
 if(b.id==="menu-toggle"){toggleSidebar();return}if(b.id==="copy-notes"){state.notes[route]=$("#personal-note").value.trim();persist();copyText(noteText(route));return}if(b.id==="download-notes"){state.notes[route]=$("#personal-note").value.trim();persist();download("AI学习笔记-"+pad(route)+".md",noteText(route));return}if(b.id==="save-note"){saveNote();return}
 if(b.id==="submit-quiz"&&!quizSubmitted){const qs=lessons[route-1].quiz;if(Object.keys(quizAnswers).length===qs.length){state.scores[route]=Math.round(qs.filter((q,i)=>quizAnswers[i]===q.a).length/qs.length*100);persist();quizSubmitted=true;renderQuiz()};return}
 if(b.id==="retry-quiz"){quizAnswers={};quizSubmitted=false;renderQuiz();return}
 if(b.id==="export-all"){const ns=Object.keys(state.notes).map(Number).filter(n=>state.notes[n]?.trim()).sort((a,b)=>a-b);download("AI进阶学习-个人笔记.md",ns.map(n=>noteText(n)).join("\n\n---\n\n"))}
});
document.addEventListener("input",e=>{
 const t=e.target;if(t.id==="search"){query=t.value;renderNav()}else if(t.id==="temperature")renderTemp();else if(["history","files","reply"].includes(t.id))renderBudget();else if(t.id==="term-filter")renderTerms(t.value)
});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.question!==undefined&&!quizSubmitted){quizAnswers[Number(t.dataset.question)]=Number(t.value);const q=lessons[route-1].quiz.length;$("#submit-quiz").disabled=Object.keys(quizAnswers).length!==q;$("#answer-count").textContent=Object.keys(quizAnswers).length+"/"+q+" 已答"}});
$("#backdrop").addEventListener("click",closeSidebar);
$(".skip").addEventListener("click",e=>{e.preventDefault();view.focus();view.scrollIntoView({block:"start"})});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSidebar()});
window.addEventListener("hashchange",render);render();
})();
