// Standalone teaching experiments. No external actions or remote inference.
(function(){
'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const pick=(label,options,initial=0)=>({label,options,initial,type:'select'});
const yes=(label,initial=false)=>({label,initial,type:'checkbox'});
const range=(label,initial,min,max,unit='',step=1)=>({type:'range',label,initial,min,max,step,unit});
const input=(label,initial,multi=false)=>({label,initial,type:multi?'textarea':'text'});
const labs=[];
function add(fields,draw,actions=[],start=()=>({}),act=()=>{}){labs.push({fields,draw,actions,start,act})}
const line=(a,b)=>'<div class="lrow"><b>'+esc(a)+'</b><span>'+esc(b)+'</span></div>';
const show=(title,desc='')=>'<div class="readout"><strong>'+esc(title)+'</strong>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>';
const code=x=>'<pre class="lcode">'+esc(x)+'</pre>';
const bar=(a,v,total,b,extra='')=>'<div class="lbar"><span>'+esc(a)+'</span><i><b class="'+extra+'" style="width:'+Math.max(0,Math.min(100,100*v/total))+'%"></b></i><strong>'+esc(b)+'</strong></div>';
const path=(arr,active=-1)=>'<div class="lpath">'+arr.map((a,i)=>'<span class="'+(i===active?'current':'')+'">'+esc(a)+'</span>').join('<em aria-hidden="true">→</em>')+'</div>';
const status=(label,ok,a='通过',b='待处理')=>line(label,ok?'✓ '+a:'× '+b);
const tasks=(a)=>a.map((t,i)=>line('0'+(i+1),t)).join('');
const dist=([scene,temp])=>{
 const logits=[[2.6,2.5,2.1,1.4],[4,2,1.6,1],[1.8,4.1,2,1.2]][scene];
 const w=logits.map(x=>temp===0?Number(x===Math.max(...logits)):Math.exp((x-Math.max(...logits))/temp));
 return w.map(x=>x/w.reduce((a,b)=>a+b,0));
};
const words=['花香','茶香','笑声','凉意'];
add([pick('门外的线索',['普通庭院','九月桂花盛开','隔壁正在炒茶']),range('温度 T',1,0,2,'',0.1)],(v,s)=>{
 const p=dist(v);
 return show(['推开书院的木门','九月桂花盛开，推开书院的木门','隔壁正在炒茶，推开书院的木门'][v[0]]+'，院子里飘来一阵'+(s.last||'……'),v[1]===0?'T = 0 时直接选最高分。':'候选分数经过温度缩放和 Softmax 归一化。')+words.map((w,i)=>bar(w,p[i],1,(100*p[i]).toFixed(1)+'%',p[i]===Math.max(...p)?'hot':'')).join('')+line('实际抽样',s.n?s.n+' 次 · '+words.map((w,i)=>w+' '+s.count[i]).join(' / '):'点下方按钮，比较概率与实际次数')+'<small>上方是理论概率。换场景或温度后，抽样记录重新计算。</small>';
},['抽取 1 次','抽取 100 次'],()=>({count:[0,0,0,0],n:0}),(v,s,a)=>{const p=dist(v);for(let n=0;n<(a?100:1);n++){let r=Math.random(),i=0;while(i<3&&r>=p[i])r-=p[i++];s.n++;s.count[i]++;s.last=words[i]}});
add([pick('历史记录',['完整对话 · 4K','摘要保留东入口 · 1K','删掉最早约束 · 1K']),range('参考资料',5,0,10,'K'),range('预留输出',3,1,8,'K')],([h,f,o])=>{
 const a=[1,h?1:4,f,o],sum=a.reduce((x,y)=>x+y,0);
 return show(sum+'K / 12K',sum>12?'超出 '+(sum-12)+'K，需要重新分配。':'还剩 '+(12-sum)+'K。')+'<div class="stacked">'+a.map((x,i)=>'<i style="width:'+100*x/Math.max(12,sum)+'%"></i>').join('')+'</div>'+line('组成','指令 1K ＋ 历史 '+a[1]+'K ＋ 资料 '+f+'K ＋ 输出 '+o+'K')+status('保留关键条件',h!==2,'入口朝东','入口方向已丢失');
});
add([yes('提供公告「本周仅向受邀用户开放」'),yes('提供同批测试「耗时 10 秒 → 6 秒」'),pick('要报道的指标',['耗时变化','每秒处理量'])],([a,b,c])=>line('原稿','青禾今天全面开放，速度提升 40%。')+status('全面开放',false,'',a?'公告只支持受邀开放':'缺少公告')+line('计算依据',b?(c?'(10 ÷ 6 − 1) × 100% ≈ 66.7%':'(10 − 6) ÷ 10 × 100% = 40%'):'缺少对照测试')+show('可保留的表述',(a?'青禾本周向受邀用户开放。':'')+(b?'同批任务测试中，'+(c?'每秒处理量提高约 66.7%。':'平均耗时减少 40%。'):'')||'没有可核实的陈述，暂缓发布。'));
add([yes('限制为一句短文'),yes('加入青砖墙和临窗长桌'),yes('面向第一次来的访客')],([a,b,c])=>{
 const draft=(c?'走进书院，':'')+(b?'沿青砖墙来到临窗长桌旁':'感受这座书院的东方美学')+(c?'，坐下读一页书。':'。')+(a?'':'这里展现了独特的人文气息。');
 return show('组装后的提示词','请写书院介绍。'+(a?'只写一句。':'')+(b?'用上青砖墙、临窗长桌。':'')+(c?'告诉初访者可以做什么。':''))+show('示范输出',draft)+status('只写一句',draft.split('。').length===2)+status('具体空间细节',b)+status('明确访客动作',c);
});
add([yes('周一 · 草图写西入口',true),yes('周三 · 确认单写东入口',true),yes('周五 · 风格参考图朝南',true),pick('使用规则',['直接取最新文件','只采纳已确认的项目要求'])],([a,b,c,d])=>path([a?'草图 · 西':'无草图',b?'确认 · 东':'无确认单',c?'参考 · 南':'无参考图'],d?(b?1:-1):c?2:b?1:a?0:-1)+show(d?(b?'东入口':'缺少有效依据，待确认'):c?'误用参考图，得到南入口':b?'东入口':a?'只有西侧草案，尚未确认':'未提供资料',d?'只用已确认的文件判断方向。':'按时间取最后一份文件，可能误用其他用途的资料。'));
const jsonSample='{\n  "title": "认识 AI",\n  "minutes": 15\n}';
add([input('可编辑的 JSON',jsonSample,true)],([v])=>{
 let j;try{j=JSON.parse(v)}catch{return status('语法',false,'','无法解析，请检查双引号、逗号和括号。')+show('尚未进入字段检查')}
 const title=typeof j?.title==='string'&&j.title.trim().length>0;
 const num=Number.isInteger(j?.minutes),ok=num&&j.minutes>=1&&j.minutes<=120;
 return status('语法',true)+status('标题',title,'非空文本','需要非空 title 字符串')+status('时长类型',num,'整数','minutes 必须是整数，去掉数字两边的引号')+status('时长范围',ok,'1～120 分钟',num?'超出允许范围':'先修正数据类型')+(title&&ok?show(j.title,j.minutes+' 分钟 · 仅格式验证通过'):'');
},['制造语法错误','改为字符串','设成负数'],()=>({}),(v,s,a)=>{v[0]=[jsonSample.replace('",','"'),jsonSample.replace('15','"15"'),jsonSample.replace('15','-5')][a]});
add([yes('附上确认单「只有阅读区，面积未知」'),yes('按 JSON 约定生成并检查'),yes('按来源移除无依据的数字')],([a,b,c])=>{
 const data={space:a?'阅读区':'阅读区与茶室',area:c?null:3000};
 return code(b?JSON.stringify(data,null,2):'空间为'+data.space+'，面积'+(c?'未知':'3000 平方米'))+status('输入材料',a,'已有确认单','缺失，茶室无依据')+status('程序可读',b,'JSON','当前是自然语言')+status('面积',a&&c,'未知时留空',c?'无确认单可供比对':'存在虚构数字')+show(a&&b&&c?'满足三个交付条件':'尚未通过全部检查');
});
const log8=['检索得到两条线索 A 和 B','打开 A，原文有效，核实了 1 条','打开 B，链接失效，按规则换来源','补查替代来源 C 并核对原文，共核实 2 条'];
add([range('行动预算',2,1,6,' 次')],([cap],s)=>path(['搜索','核验 A','核验 B','补查 C'],s.i-1)+tasks(log8.slice(0,s.i))+show(s.i===4?'目标达成，停止':s.i===cap?'预算用完，停止':'下一步 · '+log8[s.i].split('，')[0],'目标 2 条 · 已核实 '+(s.i===4?2:s.i>=2?1:0)+' 条 · 剩余 '+(cap-s.i)+' 次行动'),['执行下一步'],()=>({i:0}),([cap],s)=>s.i=Math.min(4,cap,s.i+1));
add([pick('收到的请求',['为书院做概念提案','把书院提案改成短帖','把标题缩到十个字'],1),pick('匹配依据',['看到主题词就选','按最终交付物选'])],([r,k])=>{
 const i=k?r:r===2?2:0;
 return path(['识别请求',['建筑提案技能','社交文案技能','直接修改'][i],['输出双方案','输出短帖','输出新标题'][i]])+line('载入步骤',['确认场地 → 功能分区 → 方案对比','提炼事实 → 写开头 → 核对标题','不加载额外说明'][i])+status('符合交付物',r===i,'匹配','要的是短帖，误选了建筑提案');
});
add([yes('有面积时引用原始数据',true),yes('资料缺失时写待实测'),yes('数字冲突时列来源并暂停')],v=>code('---\nname: academy-brief\ndescription: 为书院项目整理概念提案，区分已知与待确认信息。\n---\n# 准备提案\n'+['引用已提供面积及来源。','缺少数据，标待实测。','来源冲突，列出各值并暂停确定面积。'].map((q,i)=>v[i]?'- '+q:'').filter(Boolean).join('\n')+'\n- 列出待确认项和两套概念方向。')+['图纸写 120 ㎡','照片无尺寸','图纸 120，纪要 130'].map((x,i)=>status(x,v[i],['引图纸 120 ㎡','标待实测','暂停并列出两份来源'][i],'缺少相应规则')).join('')+line('规则覆盖',v.filter(Boolean).length+' / 3 · 尚未用真实模型运行'));
add([yes('连接笔记服务'),pick('授权范围',['未授权','只读','读写'],1),pick('请求动作',['搜索标题','修改笔记'])],([a,b,c])=>{
 const pass=a&&b>c;
 return path(['宿主应用','MCP 客户端','笔记服务','工具结果'],!a?1:pass?3:2)+line('工具发现',a?'search_titles、edit_note':'尚未建立连接')+line('调用请求',c?'edit_note':'search_titles')+show(!a?'先建立连接':!b?'没有访问权限':!pass?'只读权限拒绝修改':c?'模拟修改成功':'找到《书院入口确认单》','仅模拟消息和权限检查，没有连接外部笔记。');
});
add([yes('已提供有效身份',true),range('标题数量',2,0,4,' 条'),yes('本次配额已用尽')],([auth,n,limit],s)=>code('POST /titles\n'+JSON.stringify({topic:'书院',count:n}))+(!s.sent?show('等待发送','数量约定为 1～3 条，修改条件后请重新发送。'):show(!auth?'401 · 身份无效':n<1||n>3?'400 · 数量超出范围':limit?'429 · 请求受限':'200 · 成功',!auth?'先检查授权':n<1||n>3?'请提交 1 到 3 之间的整数':limit?'暂缓请求，等待额度恢复':['书院的一天','窗边的阅读时光','走进青砖小院'].slice(0,n).join(' / '))),['发送模拟请求'],()=>({sent:false}),(v,s)=>s.sent=true);
add([pick('请求视角',['俯视 top','正面 front','侧面 side（不支持）']),yes('允许控制相机',true)],([i,allow],s)=>code('setCamera({view: "'+['top','front','side'][i]+'"})')+'<div class="camera '+(s.top?'above':'')+'" aria-hidden="true"><i></i><b></b></div>'+line('当前画面',s.top?'俯视 · 四坡屋顶':'正面 · 双窗与门')+show(s.msg),['执行请求'],()=>({top:false,msg:'请求已准备，等待执行'}),([i,allow],s)=>{if(!allow)s.msg='权限不足，画面保留';else if(i===2)s.msg='拒绝不支持的参数，画面保留';else{s.top=i===0;s.msg='执行成功，已更新视图'}});
const docs=['试行草案 · 开放时间待审，开放时间拟为每天 9 点。','正式公告 · 开放时间为周二至周日 10 点，周一闭馆。','空间笔记 · 阅读区在东侧。'];
add([input('检索词','开放时间'),range('取前 K 条',1,1,3,' 条'),yes('排除过期草案')],([q,k,filter])=>{
 q=q.trim();const ranked=docs.map((txt,i)=>({i,txt,n:q?txt.split(q).length-1:0})).filter(r=>!filter||r.i!==0).sort((a,b)=>b.n-a.n);
 const hits=ranked.filter(r=>r.n>0).slice(0,k);
 return ranked.map(r=>line((hits.includes(r)?'入选 ':'')+r.n+' 分',r.txt)).join('')+show('带入回答的证据',hits.map(r=>r.txt).join(' / ')||'未命中。试试「阅读区」「开放时间」「宠物」。')+line('结论',hits.some(r=>r.i===1)?'以正式公告为准，周一闭馆。':hits.some(r=>r.i===0)?'只有草案提及时间，不能确认正式安排。':hits.length?'阅读区在东侧。':'资料不足，暂不推断。');
});
const repos=[['桌面展厅 · 12k',[0,0,1]],['轻量相机 · 820',[1,1,0]],['网页轨道 · 460',[1,1,1]],['静态预览 · 220',[1,0,1]]];
add([yes('纯静态网页'),yes('支持触屏'),yes('有明确许可说明')],v=>{
 let count=0;
 return repos.map(([name,x])=>{const miss=['静态网页','触屏','许可说明'].filter((_,i)=>v[i]&&!x[i]);if(!miss.length)count++;return line(name,miss.length?'排除 · 缺少'+miss.join('、'):'✓ 入选 · '+['静态','触屏','许可'].filter((_,i)=>x[i]).join('、'))}).join('')+show(count+' 个候选','示例仓库按星标排列。入选后仍需试跑和核对许可。');
});
add([pick('下载内容',['成品包','源码包']),range('本机 Node 主版本',18,16,24)],([src,n])=>code('README 摘录（教学项目）\n预览：打开 dist/index.html\n构建：需要 Node ≥ 20 和配套依赖')+line('压缩包',src?'src/、package.json、锁文件':'dist/index.html、dist/assets/')+path(src?['源码','环境检查','构建','预览']:['成品','直接预览'],src?n<20?1:2:1)+show(!src?'可以直接预览':n<20?'环境不满足，暂缓构建':'版本满足，可继续检查依赖',!src?'成品包无需本地构建。':'安装或运行前仍需核对说明、来源与脚本。'));
add([],(_,s)=>path(['工作区 '+s.w,'暂存区 '+s.stage,'本地 '+s.head,'远端 '+s.remote])+line('未暂存差异',s.w===s.stage?'无':s.stage+' → '+s.w)+line('准备提交',s.stage===s.head?'无新变化':s.head+' → '+s.stage)+show(s.msg,'A 是初始版本，每次编辑产生下一个版本。'),['编辑','暂存 add','提交 commit','推送 push'],()=>({w:'A',stage:'A',head:'A',remote:'A',n:0,msg:'先编辑，再暂存，再编辑一次。'}),(_,s,a)=>{
 if(a===0){s.n++;s.w=s.n<26?String.fromCharCode(65+s.n):'v'+s.n;s.msg='工作区改为 '+s.w}
 if(a===1){s.stage=s.w;s.msg='暂存当前快照 '+s.stage}
 if(a===2){s.msg=s.head===s.stage?'没有新的暂存内容':'提交了 '+s.stage;s.head=s.stage}
 if(a===3){s.msg=s.remote===s.head?'没有新提交需要推送':'远端收到 '+s.head;s.remote=s.head}
});
add([pick('代码版本',['有缺陷 · 每次设为 true','修复版 · 每次反转状态'])],([fixed],s)=>code(fixed?'showAnswer = !showAnswer':'showAnswer = true')+show(s.on?'答案 · 暂存当前文件快照':'问题 · git add 做了什么？','当前状态 '+s.on+' · 已点击 '+s.n+' 次')+line('验收',s.n===0?'请连续翻面两次':s.n===1?'第一次显示答案，通过':s.bad?'第二次未回到题面，失败':'每次点击都切换了状态，通过'),['翻面'],()=>({on:false,n:0,bad:false}),([fixed],s)=>{s.on=fixed?!s.on:true;s.n++;if(s.on!==(s.n%2===1))s.bad=true});
add([yes('完成后显示 1 课',true),yes('刷新后仍保留 1 课'),yes('重复标记仍为 1 课')],v=>{
 const exp=['首次','刷新','重复'];
 return [['页面内计数',[1,0,2]],['持久化累加',[1,1,2]],['持久化并去重',[1,1,1]]].map(([name,out])=>{
 const fail=out.findIndex((x,i)=>v[i]&&x!==1);
 return line(name,!v.some(Boolean)?'没有启用验收条件':(fail<0?'✓ 通过':'× '+exp[fail]+'失败')+' · '+out.map((x,i)=>v[i]?exp[i]+' '+x:'').filter(Boolean).join(' / '));
 }).join('')+show('每项都从空记录单独测试','重复测试指连续标记同一课两次，不经过刷新。');
});
add([pick('目标文件',['课程目录 /lessons/1.md','图片目录 /images/cover.png']),yes('本次任务仅限只读')],([img,ro])=>path(['根目录',img?'images':'lessons','本次任务'])+line('根目录约定','保留旧进度，交付前运行检查')+line('子目录规则',img?'图片附说明并检查尺寸':'每节课需要有独立实验')+show(ro?'只读 · 输出检查结果':img?'可编辑 · 修改图片并核对尺寸':'可编辑 · 修改课程并测试实验','模拟一个支持分层说明的助手。'));
add([yes('可运行按钮测试',true),yes('允许修改文件'),range('最多执行',2,1,4,' 步')],([test,write,n])=>{
 const logs=['生成代码，含一个按钮编号错误'];
 if(test&&n>=2)logs.push('模拟点击失败，找不到目标元素');
 if(test&&write&&n>=3)logs.push('根据错误信息修正按钮编号');
 if(test&&write&&n>=4)logs.push('重新点击，答案成功显示');
 return tasks(logs)+show(['未检查','检查失败','已修改，尚未复测','复测通过'][logs.length-1],!test?'环境缺少测试能力。':n<2?'增加步数才能看到测试结果。':!write?'只读环境不能修改文件。':n<4?'增加步数观察下一步。':'本例的指定行为通过验收。');
});
add([yes('附上原文链接'),yes('记录日期及测试条件'),yes('人工核对草稿')],v=>{
 const i=v.findIndex(x=>!x);
 return path(['收集','核实','审核','可交付'],i<0?3:i)+['来源材料','事实检查','人工审核'].map((x,j)=>line(x,i===-1||i>j?'✓ 完成':i===j?'等待补充':'上一步未完成')).join('')+show(i<0?'草稿已可交付，未对外发布':['补原始链接','补日期和测试条件','等待人工核对'][i]);
});
add([range('量比例',2,1,6,' 小时'),range('搭体块',3,1,8,' 小时'),range('准备灯光参考',4,1,12,' 小时'),yes('仅一人，全部串行')],([a,b,c,serial])=>{
 const end=(serial?a+b+c:Math.max(a+b,c))+1;
 const gantt=(name,start,t)=>'<div class="gantt">'+esc(name)+'<div><b style="margin-left:'+100*start/end+'%;width:'+100*t/end+'%"></b></div><span>'+t+'h</span></div>';
 return gantt('量比例',0,a)+gantt('搭体块',a,b)+gantt('灯光参考',serial?a+b:0,c)+gantt('合成预览',end-1,1)+show('最早 '+end+' 小时完成',serial?'串行相加，再加 1 小时合成。':(a+b===c?'两条路径同时完成':a+b>c?'体块路径决定工期':'灯光路径决定工期')+' · max('+ (a+b)+', '+c+') + 1');
});
add([yes('使用稳定标识去重')],([dedup],s)=>code('任务标识  12-25 / 公告 A / v1')+line('已发出请求',s.n+' 次')+line('草稿箱',s.n?Array(Math.min(6,dedup?1:s.n)).fill('▤').join(' ')+'  共 '+(dedup?1:s.n)+' 份':'空')+show(!s.n?'准备写入':s.n===1?'写入成功，但回执丢失':dedup?'命中已有标识，返回原草稿':'重复写入，新增了草稿',s.n===1?'再次点击重试，观察草稿数。':'切换去重设置后开始新一轮。'),['发送 / 重试'],()=>({n:0}),(_,s)=>s.n++);
add([pick('审核依据',['只读上游摘要','独立核对公告原文']),pick('摘要中的日期',['周一','周二'])],([source,ok])=>{
 const day=ok?'周二':'周一';
 return line('原始公告','周二开放')+path(['摘要 · '+day,'短帖 · '+day,'审核 · '+(source?'对照原文':'对照摘要')])+line('审核结论',source&&!ok?'× 退回，原文是周二':'✓ 与所选材料一致')+show(ok?'成稿日期正确':source?'成功拦截了上游错误':'审核通过，但成稿仍错','注意审核者实际获得的材料。');
});
add([range('事实权重',40,0,100,'%',5),yes('虚构出处直接取消资格')],([w,g])=>{
 const a=(60*w+100*(100-w))/100,b=(90*w+75*(100-w))/100;
 return line('原始分 · 事实 / 表达','A  60 / 100（含虚构出处） · B  90 / 75')+line('表达权重',100-w+'%')+bar('方案 A',a,100,a.toFixed(1))+bar('方案 B',b,100,b.toFixed(1),'hot')+show(g?'B 通过，A 暂停交付':a===b?'两者同分':(a>b?'A':'B')+' 加权分更高',g?'独立条件优先于加权总分。':'加权分 = 事实分 × 事实权重 + 表达分 × 表达权重。');
});
const cards=[['上下文资料','把入口朝东写进交接单','为什么 AI 会忘记入口朝向？'],['书院会议','入口在东侧，阅读区临窗','怎样减少穿行？'],['版本管理','保留未提交的修改','忘记暂存怎么办？']];
add([input('输入要找的词','忘记'),yes('同时搜正文'),yes('同时搜自己的问题')],([q,b,c])=>{
 const hits=cards.filter(x=>x.some((s,i)=>(i===0||i===1&&b||i===2&&c)&&s.includes(q.trim())));
 return show('匹配 '+hits.length+' / 3 条',!hits.length?'试着增加检索范围。':'下方展示命中笔记的内容。')+hits.map(x=>line(x[0],x[1]+' · '+x[2])).join('');
});
add([pick('发布形式',['图文轮播','静音短视频字幕']),range('历史对话',5,1,10,'K')],([mode,h])=>{
 const total=h+5+3,cap=total>12?'超出 '+(total-12)+'K':total===12?'刚好用满':'还剩 '+(12-total)+'K';
 return bar('预算',total,Math.max(12,total),total+'K / 12K')+['教学演示 · 12K 窗口装得下吗？','历史 '+h+'K ＋ 资料 5K ＋ 输出 3K ＝ '+total+'K',cap+'。'+(total>12?'先压缩旧记录，保留关键条件。':'继续留意系统开销。')].map((s,i)=>line(mode?['0–3 秒','3–8 秒','8–13 秒'][i]:'第 '+(i+1)+' 页',s)).join('');
});
add([pick('平面布局',['A · 穿过阅读区','B · 入口处分流']),range('每小时到咖啡区的人数',20,0,60,' 人')],([split,n])=>'<div class="floor '+(split?'split':'')+'"><span>入口</span><i>→</i><span class="reading">阅读区</span><i>→</i><span>咖啡区</span></div>'+line('步行路径',split?'入口 → 咖啡区，阅读区独立':'入口 → 阅读区 → 咖啡区')+bar('穿行次数',split?0:n,60,(split?0:n)+' 次 / 时')+show(split?'假设全部走独立支路':'假设每人经过阅读区一次',n+' 人 × '+(split?'0%':'100%')+'。仅计去程，示意图不按比例。'));
add([pick('当前版本',['答错没有解析','发布资源路径错误','刷新后进度清空','已修复全部问题'])],([bug],s)=>{
 const steps=['课程内容检查','部署到演示环境','打开公开页面','刷新并读取记录'];
 return path(['本地检查','模拟部署','网页验收','读回记录'],Math.min(s.i,3))+steps.map((x,i)=>line(x,i<s.i?'✓ 通过':i===s.i&&s.fail?'× 失败':'等待')).join('')+show(s.fail?['缺少错题解析','页面资源无法加载','进度丢失'][bug]:s.i===4?'验收完成，可交付':'准备进行下一步',s.fail?'切换到修复版重新验证。':'仅运行本地教学流程，不接触真实网站。');
},['执行下一步'],()=>({i:0,fail:false}),([bug],s)=>{if(s.i===4||s.fail)return;if(s.i===[0,2,3,-1][bug])s.fail=true;else s.i++});

function control(f,i,v){
 const attr=' data-field="'+i+'" id="field-'+i+'"';
 const label='<label for="field-'+i+'">'+esc(f.label)+'</label>';
 if(f.type==='checkbox')return '<label class="lcheck"><input type="checkbox" '+attr+(v?' checked':'')+'>'+esc(f.label)+'</label>';
 let el;
 if(f.type==='select')el='<select'+attr+'>'+f.options.map((t,j)=>'<option value="'+j+'"'+(v===j?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 if(f.type==='textarea')el='<textarea spellcheck="false" rows="5" '+attr+'>'+esc(v)+'</textarea>';
 if(f.type==='text')el='<input type="text" maxlength="80"'+attr+' value="'+esc(v)+'">';
 if(f.type==='range')el='<output id="value-'+i+'" for="field-'+i+'">'+v+esc(f.unit)+'</output><input type="range"'+attr+' min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+v+'">';
 return '<div class="lfield">'+label+el+'</div>';
}
function init(n){const l=labs[n-1];return {v:l.fields.map(f=>f.initial),s:l.start()}}
function body(n,session){
 const l=labs[n-1],{v,s}=session;
 return '<div class="lcontrols">'+l.fields.map((f,i)=>control(f,i,v[i])).join('')+'</div><div class="lscreen" aria-live="polite" aria-atomic="true" id="lscreen">'+l.draw(v,s)+'</div><div class="lactions">'+l.actions.map((a,i)=>'<button class="button small" data-lab="'+i+'">'+esc(a)+'</button>').join('')+'<button class="reset" data-lab="reset">↺ 重置实验</button></div>';
}
let current=0,session;
function markup(n){if(current!==n){session=init(n);current=n}return '<div class="lab" id="interactive-lab">'+body(n,session)+'</div>'}
function handle(e){
 const t=e.target,l=labs[current-1];if(!l||!t.dataset)return;
 if(e.type==='click'&&t.dataset.lab!==undefined){
  if(t.dataset.lab==='reset'){session=init(current);document.querySelector('#interactive-lab').innerHTML=body(current,session);document.querySelector('[data-lab="reset"]').focus();return}
  l.act(session.v,session.s,+t.dataset.lab);
  if(current===6)document.querySelector('#field-0').value=session.v[0];
 }else if(t.dataset.field!==undefined){
  const i=Number(t.dataset.field),f=l.fields[i];
  if(e.type!==(f.type==='checkbox'||f.type==='select'?'change':'input'))return;
  session.v[i]=f.type==='checkbox'?t.checked:f.type==='select'||f.type==='range'?Number(t.value):t.value;
  if(f.type==='range')document.querySelector('#value-'+i).textContent=t.value+f.unit;
  if(current===13)session.s.msg='请求已更改，等待执行';
  else session.s=l.start();
 }else return;
 document.querySelector('#lscreen').innerHTML=l.draw(session.v,session.s);
}
window.labKit={labs,markup,handle,init,body};
})();
