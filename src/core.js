/* ============ 导航结构 ============ */
const NAV = [
  {group:'运营管理',items:[
    {id:'ops-overview',ic:'📊',tx:'运营总览',badge:''},
    {id:'ops-flow',ic:'🧭',tx:'闭环流程演示',badge:'引导'}
  ]},
  {group:'S02 模型工厂',items:[
    {id:'model-list',ic:'🧠',tx:'模型仓库',badge:'7'},
    {id:'model-deploy',ic:'🚀',tx:'模型部署',badge:''},
    {id:'model-endpoint',ic:'🔌',tx:'推理服务 Endpoint',badge:''},
    {id:'model-eval',ic:'📐',tx:'模型评测',badge:''}
  ]},
  {group:'S03 Token 生产工厂',items:[
    {id:'prod-realtime',ic:'⚡',tx:'在线 Token 生产',badge:'实时'},
    {id:'prod-batch',ic:'📦',tx:'批量 Token 生产',badge:''},
    {id:'prod-route',ic:'🔀',tx:'智能调度',badge:''},
    {id:'prod-capacity',ic:'📈',tx:'产能管理',badge:''}
  ]},
  {group:'S04 商品与供应',items:[
    {id:'goods-list',ic:'🏷️',tx:'Token 商品管理',badge:'6'},
    {id:'goods-price',ic:'💰',tx:'定价管理',badge:''},
    {id:'goods-package',ic:'🎁',tx:'套餐管理',badge:''}
  ]},
  {group:'S06 企业 Token 服务',items:[
    {id:'ent-market',ic:'🛒',tx:'商品市场',badge:''},
    {id:'ent-order',ic:'📄',tx:'我的订单',badge:''},
    {id:'ent-key',ic:'🔑',tx:'API Key 管理',badge:''},
    {id:'ent-usage',ic:'📉',tx:'用量分析',badge:''},
    {id:'ent-bill',ic:'🧾',tx:'账单与充值',badge:''}
  ]},
  {group:'S01 算力接入',items:[
    {id:'res-cluster',ic:'🖥️',tx:'集群与资源池',badge:''},
    {id:'res-node',ic:'🔲',tx:'节点监控',badge:''}
  ]},
  {group:'平台运营',items:[
    {id:'ops-tenant',ic:'🏢',tx:'企业客户管理',badge:''},
    {id:'ops-alert',ic:'🔔',tx:'告警中心',badge:'5'},
    {id:'ops-audit',ic:'📋',tx:'审计日志',badge:''}
  ]}
];

/* 角色视图：ops=运营后台，ent=企业门户 */
const ROLES = {
  ops:{label:'运营视角',user:'王芳',org:'百舸平台运营',avatar:'王'},
  ent:{label:'企业视角',user:'张明远',org:'国信证券',avatar:'张'}
};

/* 闭环流程步骤 */
const FLOW = [
  {id:'res-cluster',short:'算力接入',name:'S01 算力资源接入',desc:'发现百舸集群与资源池'},
  {id:'model-list',short:'模型注册',name:'S02 模型工厂',desc:'注册模型与 Tokenizer'},
  {id:'model-deploy',short:'模型部署',name:'S02 模型部署',desc:'申请算力并启动推理'},
  {id:'model-endpoint',short:'服务发布',name:'S02 Endpoint',desc:'发布推理服务'},
  {id:'goods-list',short:'商品上架',name:'S04 商品供应',desc:'定义 SKU 与定价'},
  {id:'ent-market',short:'企业采购',name:'S06 商品市场',desc:'选购并下单'},
  {id:'ent-key',short:'API Key',name:'S06 密钥管理',desc:'创建调用凭证'},
  {id:'prod-realtime',short:'调用生产',name:'S03 在线生产',desc:'推理并计量 Token'},
  {id:'ent-usage',short:'用量计量',name:'S06 用量分析',desc:'多维用量统计'},
  {id:'ent-bill',short:'账单结算',name:'S06 账单',desc:'生成账单与对账'}
];

/* ============ 全局状态 ============ */
const S = {
  route:'ops-overview',
  role:'ops',
  sideCollapsed:false,
  flowDone:new Set(),
  flowOn:true,
  sub:{},            // 各页面局部状态（Tab、筛选、分页）
  live:true,         // 实时数据流开关
  tenant:'国信证券'   // 企业视角下的当前租户
};
let liveTimer=null;

/* ============ 路由 ============ */
function go(id, opts={}){
  S.route = id;
  if(opts.flowStep){
    S.flowOn = true;
    const idx = FLOW.findIndex(f=>f.id===id);
    if(idx>0) for(let i=0;i<idx;i++) S.flowDone.add(FLOW[i].id);
  }
  render();
  document.getElementById('content').scrollTop = 0;
  if(opts.toast) toast(opts.toast,'ok');
}
function setRole(r){
  S.role = r;
  const entRoutes = ['ent-market','ent-order','ent-key','ent-usage','ent-bill'];
  if(r==='ent' && !entRoutes.includes(S.route)) S.route='ent-market';
  if(r==='ops' && entRoutes.includes(S.route)) S.route='ops-overview';
  render();
  toast('已切换到'+ROLES[r].label);
}

/* ============ 渲染 ============ */
function render(){
  renderSide();
  renderTop();
  const c = document.getElementById('content');
  const page = window.PAGES[S.route];
  c.innerHTML = (S.flowOn? renderFlowBar():'') + (page? page() : `<div class="empty"><div class="ei">🚧</div><div class="et">页面建设中</div><div class="sub">${S.route}</div></div>`);
  if(page && window.PAGE_INIT && PAGE_INIT[S.route]) PAGE_INIT[S.route]();
}

function renderSide(){
  const el = document.getElementById('side');
  const isEnt = S.role==='ent';
  el.className = 'side' + (S.sideCollapsed?' collapsed':'');
  el.innerHTML = `
    <div class="side-logo"><div class="mark">百</div><span class="t">百舸 Token 工厂</span></div>
    <nav class="side-nav">
      ${NAV.map(g=>{
        const items = g.items.filter(i=> !isEnt || i.id.startsWith('ent-') || i.id==='ops-flow');
        if(!items.length) return '';
        return `<div class="nav-group"><div class="gt">${g.group}</div>
          ${items.map(i=>`<div class="nav-item ${S.route===i.id?'active':''}" onclick="go('${i.id}')" title="${i.tx}">
            <span class="ic">${i.ic}</span><span class="tx">${i.tx}</span>${i.badge?`<span class="bd">${i.badge}</span>`:''}</div>`).join('')}
        </div>`;
      }).join('')}
    </nav>
    <div class="side-foot">原型 V1.0 · 仅 UI/交互演示</div>`;
}

function renderTop(){
  const r = ROLES[S.role];
  let cur=null, grp='';
  NAV.forEach(g=>g.items.forEach(i=>{ if(i.id===S.route){cur=i;grp=g.group;} }));
  document.getElementById('top').innerHTML = `
    <button class="tb-btn" onclick="toggleSide()" title="折叠侧边栏">☰</button>
    <div class="crumb"><span>${grp}</span><span>/</span><b>${cur?cur.tx:''}</b></div>
    <div class="sp"></div>
    <div class="role-sw" title="切换视角查看不同角色的界面">
      <button class="${S.role==='ops'?'on':''}" onclick="setRole('ops')">运营视角</button>
      <button class="${S.role==='ent'?'on':''}" onclick="setRole('ent')">企业视角</button>
    </div>
    <button class="tb-btn ${S.flowOn?'on':''}" onclick="toggleFlow()" title="显示/隐藏业务闭环引导">🧭 闭环引导</button>
    <button class="tb-btn" onclick="toggleLive()" id="liveBtn" title="模拟实时数据流">${S.live?'⏸ 暂停实时':'▶ 开启实时'}</button>
    <div class="avatar" title="${r.user} · ${r.org}">${r.avatar}</div>`;
}

function toggleSide(){ S.sideCollapsed=!S.sideCollapsed; renderSide(); }
function toggleFlow(){ S.flowOn=!S.flowOn; render(); }
function toggleLive(){
  S.live=!S.live;
  renderTop();
  toast(S.live?'已开启实时数据模拟':'已暂停实时数据模拟');
}

/* 闭环引导条 */
function renderFlowBar(){
  const idx = FLOW.findIndex(f=>f.id===S.route);
  return `<div class="flowbar">
    <span class="ft">业务闭环</span>
    ${FLOW.map((f,i)=>{
      const cls = f.id===S.route?'on':(S.flowDone.has(f.id)?'done':'');
      return `${i?'<span class="fa">›</span>':''}<span class="fs ${cls}" onclick="go('${f.id}',{flowStep:true})" title="${f.name}：${f.desc}">${S.flowDone.has(f.id)&&f.id!==S.route?'✓ ':''}${f.short}</span>`;
    }).join('')}
    <span class="fx" onclick="S.flowOn=false;render()">收起 ✕</span>
  </div>`;
}

/* ============ 通用组件 ============ */
function toast(msg,type=''){
  const w=document.getElementById('toasts');
  const el=document.createElement('div');
  el.className='toast '+type;
  const ic={ok:'✓',err:'✕',warn:'!'}[type]||'ℹ';
  el.innerHTML=`<span>${ic}</span><span>${msg}</span>`;
  w.appendChild(el);
  setTimeout(()=>{el.style.opacity='0';el.style.transition='opacity .25s';setTimeout(()=>el.remove(),260)},2200);
}

function openModal({title,body,footer,w='',onOk,okText='确定'}){
  const m=document.getElementById('mask');
  m.innerHTML=`<div class="modal ${w}" onclick="event.stopPropagation()">
    <div class="modal-h"><span class="mt">${title}</span><span class="mx" onclick="closeModal()">✕</span></div>
    <div class="modal-b">${body}</div>
    <div class="modal-f">${footer||`<button class="btn" onclick="closeModal()">取消</button><button class="btn pri" id="modalOk">${okText}</button>`}</div>
  </div>`;
  m.classList.add('show');
  m.onclick=closeModal;
  const ok=document.getElementById('modalOk');
  if(ok && onOk) ok.onclick=()=>{ onOk(); };
}
function closeModal(){ const m=document.getElementById('mask'); m.classList.remove('show'); m.innerHTML=''; }

function openDrawer({title,body,footer,sub}){
  const d=document.getElementById('drawer');
  d.innerHTML=`<div class="drawer-h"><span class="mt">${title}</span>${sub?`<span class="sub">${sub}</span>`:''}<span class="mx" onclick="closeDrawer()">✕</span></div>
    <div class="drawer-b">${body}</div>
    ${footer?`<div class="drawer-f">${footer}</div>`:''}`;
  document.getElementById('dmask').classList.add('show');
  requestAnimationFrame(()=>d.classList.add('show'));
}
function closeDrawer(){
  document.getElementById('drawer').classList.remove('show');
  document.getElementById('dmask').classList.remove('show');
}

function confirmBox(title,msg,onOk,okText='确定'){
  openModal({title,w:'sm',body:`<div style="font-size:13.5px;color:var(--t2);line-height:1.7">${msg}</div>`,
    footer:`<button class="btn" onclick="closeModal()">取消</button><button class="btn pri" id="modalOk">${okText}</button>`,onOk});
}

function alertBox(title,msg,type='info'){
  openModal({title,w:'sm',body:`<div class="alert ${type}" style="margin:0"><span class="ai">${{info:'ℹ️',warn:'⚠️',ok:'✅',err:'⛔'}[type]}</span><div>${msg}</div></div>`,
    footer:`<button class="btn pri" onclick="closeModal()">知道了</button>`});
}

/* 表单辅助 */
function field(lb,html,req=false,hint=''){
  return `<div class="lb ${req?'req':''}">${lb}</div><div>${html}${hint?`<div class="hint">${hint}</div>`:''}</div>`;
}
function sub(k,v){ if(S.sub[k]===undefined) S.sub[k]=v; return S.sub[k]; }
function setSub(k,v,rerender=true){ S.sub[k]=v; if(rerender) render(); }

/* 输入时刷新：重渲染后恢复输入框焦点与光标位置，避免逐字输入丢失焦点 */
function setSubLive(k,v,inputId){
  S.sub[k]=v;
  const el=document.getElementById(inputId);
  const pos=el?el.selectionStart:null;
  const sc=document.getElementById('content').scrollTop;
  render();
  const el2=document.getElementById(inputId);
  if(el2){
    el2.focus();
    if(pos!==null){ try{ el2.setSelectionRange(pos,pos); }catch(e){} }
  }
  document.getElementById('content').scrollTop=sc;
}

/* 分页 */
function pager(total,page,size,onPage){
  const pages=Math.max(1,Math.ceil(total/size));
  let btns='';
  for(let i=1;i<=pages;i++){
    if(pages>7 && i>2 && i<pages-1 && Math.abs(i-page)>1){ if(btns.endsWith('...')) continue; btns+='<span style="color:var(--t3)">...</span>'; continue; }
    btns+=`<button class="btn sm ${i===page?'pri':''}" onclick="${onPage}(${i})">${i}</button>`;
  }
  return `<div class="flex-c gap8" style="padding:12px 16px;border-top:1px solid var(--line2)">
    <span class="sub">共 ${total} 条 · 每页 ${size} 条</span><div class="sp f1"></div>
    <button class="btn sm" ${page<=1?'disabled':''} onclick="${onPage}(${page-1})">上一页</button>${btns}
    <button class="btn sm" ${page>=pages?'disabled':''} onclick="${onPage}(${page+1})">下一页</button></div>`;
}

/* 卡片容器 */
function card(title,desc,body,actions='',cls=''){
  return `<div class="card ${cls}">
    ${title?`<div class="card-h"><span class="ct">${title}</span>${desc?`<span class="cd">${desc}</span>`:''}${actions?`<div class="ca">${actions}</div>`:''}</div>`:''}
    <div class="card-b ${cls==='np'?'np':''}">${body}</div></div>`;
}
function kpi(label,value,unit,extra,spark,color){
  return `<div class="kpi"><div class="kl">${label}</div>
    <div class="kv">${value}${unit?`<small>${unit}</small>`:''}</div>
    ${extra?`<div class="kx">${extra}</div>`:''}${spark||''}</div>`;
}
function emptyState(icon,title,desc,btn=''){
  return `<div class="empty"><div class="ei">${icon}</div><div class="et">${title}</div><div class="sub">${desc||''}</div>${btn?`<div class="mt12">${btn}</div>`:''}</div>`;
}
function alert_(type,html){ return `<div class="alert ${type}"><span class="ai">${{info:'ℹ️',warn:'⚠️',ok:'✅',err:'⛔'}[type]}</span><div>${html}</div></div>`; }

/* 代码示例生成 */
function codeSample(model,key,ep){
  return `<span class="c"># 只需替换 Base URL 与 API Key，即可接入百舸 Token 工厂</span>
<span class="k">from</span> openai <span class="k">import</span> OpenAI

client = OpenAI(
    base_url=<span class="s">"https://api.baige.ai/v1"</span>,
    api_key=<span class="s">"${key}"</span>
)

resp = client.chat.completions.create(
    model=<span class="s">"${ep}"</span>,
    messages=[{<span class="s">"role"</span>: <span class="s">"user"</span>, <span class="s">"content"</span>: <span class="s">"分析一下这份季度财报的核心风险"</span>}],
    stream=<span class="n">True</span>
)

<span class="k">for</span> chunk <span class="k">in</span> resp:
    print(chunk.choices[<span class="n">0</span>].delta.content <span class="k">or</span> <span class="s">""</span>, end=<span class="s">""</span>)

<span class="c"># usage 自动上报：input / output / cached tokens</span>`;
}

/* 键盘 ESC 关闭 */
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){closeModal();closeDrawer();} });

/* 实时数据模拟 */
function startLive(){
  if(liveTimer) clearInterval(liveTimer);
  liveTimer=setInterval(()=>{
    if(!S.live) return;
    // 追加一条新请求
    const tpls=[
      {tenant:'国信证券',project:'智能投研',key:'sk-****a91c',product:'百舸旗舰推理 Token',model:'DeepSeek-V3',ep:'ep-ds-v3-hz'},
      {tenant:'招商银行',project:'智能客服',key:'sk-****7b2e',product:'百舸通用 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz'},
      {tenant:'国家电网',project:'设备巡检助手',key:'sk-****c4d1',product:'百舸通用 Token',model:'Qwen3-32B',ep:'ep-qw3-32-bj'},
      {tenant:'南方航空',project:'行程推荐',key:'sk-****3f08',product:'百舸高性能 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz'},
      {tenant:'长城汽车',project:'知识库问答',key:'sk-****9e7a',product:'百舸向量 Token',model:'BGE-M3',ep:'ep-bge-gz'}
    ];
    const t=tpls[Math.floor(Math.random()*tpls.length)];
    const inTok=[640,920,1480,1840,2410,3120][Math.floor(Math.random()*6)];
    const outTok=t.model==='BGE-M3'?0:[288,348,455,612,820,1205][Math.floor(Math.random()*6)];
    const st=Math.random()<0.94?'success':(Math.random()<0.5?'timeout':'failed');
    DB.requests.unshift({
      id:'req-'+Math.random().toString(16).slice(2,8),time:now(),tenant:t.tenant,project:t.project,key:t.key,
      product:t.product,model:t.model,ep:t.ep,in:inTok,out:outTok,cached:Math.random()<0.3?Math.round(inTok*0.25):0,
      latency:st==='timeout'?30.02:+(0.3+Math.random()*2.4).toFixed(2),ttft:st==='timeout'?'-':+(0.15+Math.random()*0.4).toFixed(2),status:st
    });
    if(DB.requests.length>40) DB.requests.pop();
    // 产能波动
    DB.capacity.forEach(c=>{
      const delta=(Math.random()-0.48)*0.03;
      c.util=Math.min(0.99,Math.max(0.2,c.util+delta));
      c.used=Math.round(c.total*c.util);
      c.avail=Math.max(0,c.total-c.used-c.reserved);
    });
    if(S.route==='prod-realtime'||S.route==='ops-overview'||S.route==='prod-capacity'){
      // 用户正在输入、选择或操作弹窗时暂停刷新，避免打断交互
      const ae=document.activeElement;
      const busy = (ae && (ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'||ae.tagName==='SELECT'))
                || document.getElementById('mask').classList.contains('show')
                || document.getElementById('drawer').classList.contains('show');
      if(!busy){
        const sc=document.getElementById('content').scrollTop;
        render();
        document.getElementById('content').scrollTop=sc;
      }
    }
  },4000);
}

/* 初始化 */
window.addEventListener('DOMContentLoaded',()=>{
  render();
  startLive();
});
window.PAGES = window.PAGES || {};
window.PAGE_INIT = window.PAGE_INIT || {};
