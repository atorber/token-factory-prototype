/* ============ S07 平台运营管理中心 + 闭环流程演示 ============ */

/* ---------- 运营总览 ---------- */
PAGES['ops-overview'] = () => {
  const tot=DB.capacity.reduce((a,c)=>a+c.total,0), used=DB.capacity.reduce((a,c)=>a+c.used,0);
  const openAlerts=DB.alerts.filter(a=>a.status==='open');
  return `
  <div class="page-head"><div><div class="ph-t">运营总览</div>
    <div class="ph-d">百舸 Token 工厂经营驾驶舱 · 实时掌握生产、商品、客户与财务四类核心指标</div></div>
    <div class="ph-a"><button class="btn" onclick="go('ops-flow')">🧭 闭环流程演示</button>
      <button class="btn" onclick="go('ops-alert')">🔔 告警 ${openAlerts.length}</button>
      <button class="btn pri" onclick="toast('经营日报已生成并推送','ok')">📧 生成日报</button></div></div>

  ${openAlerts.length? alert_('warn','<b>'+openAlerts.length+' 条未处理告警：</b>'+openAlerts.map(a=>a.title).join('；')+'。 <button class="link" onclick="go(\'ops-alert\')">查看详情 →</button>') :''}

  <div class="kpi-grid mb16">
    ${kpi('Token 总产量','42.8','亿','本月累计 · <span class="up">▲ 12.4%</span>',sparkline([28,31,34,36,38,40,42.8],'#2f6bff'))}
    ${kpi('平台总收入','¥5.47','百万','本月 · <span class="up">▲ 18.4%</span>',sparkline([3.2,3.6,4.1,4.4,4.8,5.1,5.47],'#12a150'))}
    ${kpi('GPU 利用率',pct(used/tot),'','有效产出率 68.2%',sparkline([62,64,66,68,69,70,71],'#e8912a'))}
    ${kpi('单位成本','¥1.12','/百万Token','<span class="dn">▼ 6.1%</span> 成本优化',sparkline([1.31,1.28,1.24,1.2,1.17,1.14,1.12],'#12a150'))}
    ${kpi('毛利率','46.8','%','<span class="up">▲ 1.9%</span>','')}
    ${kpi('活跃企业','5','家','本月有调用','')}
  </div>

  <div class="grid2 mb16">
    <div>${card('Token 产量趋势','亿 Token · 近 30 天',lineChart([1.12,1.18,1.24,1.31,1.28,1.36,1.42,1.38,1.45,1.52,1.49,1.58,1.63,1.61,1.71,1.78,1.74,1.82,1.89,1.86,1.94,2.01,1.98,2.08,2.14,2.11,2.21,2.28,2.24,2.34],
      ['12/1','12/6','12/11','12/16','12/21','12/26'],{h:210}))}</div>
    <div>${card('收入与成本','万元 · 近 6 个月',multiLineChart([
      {name:'收入',color:'#12a150',data:[186,224,268,312,356,402]},
      {name:'成本',color:'#e04a4a',data:[112,131,152,174,196,214]}
    ],['7月','8月','9月','10月','11月','12月'],{h:210}))}
      <div class="chart-legend"><span><i style="background:#12a150"></i>收入</span><span><i style="background:#e04a4a"></i>成本</span></div></div>
  </div>

  <div class="grid-sb mb16">
    <div>
      ${card('五大驾驶舱','点击进入对应业务系统',`
        <div class="grid3">
          ${[['生产驾驶舱','⚡','Tokens/s、并发、GPU 产能、成功率','prod-capacity','#2f6bff'],
             ['商品驾驶舱','🏷️','商品数、销售量、收入、排名','goods-list','#12a150'],
             ['客户驾驶舱','🏢','企业数、活跃度、消费、留存','ops-tenant','#7a5af8'],
             ['财务驾驶舱','💰','销售额、成本、毛利、应收应付','goods-price','#e8912a'],
             ['模型驾驶舱','🧠','模型数、部署、Endpoint、评测','model-endpoint','#e04a4a'],
             ['算力驾驶舱','🖥️','集群、节点、资源池、利用率','res-cluster','#86909c']
            ].map(d=>`<div class="card" style="cursor:pointer" onclick="go('${d[3]}')">
              <div class="card-b"><div class="flex-c gap8 mb8"><span style="width:28px;height:28px;border-radius:7px;background:${d[4]}1a;color:${d[4]};display:grid;place-items:center">${d[1]}</span>
                <span class="cell-main">${d[0]}</span></div><div class="sub">${d[2]}</div></div></div>`).join('')}
        </div>`)}
      <div class="mt16">${card('商品销售排行','本月销售额',`
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>排名</th><th>商品</th><th class="num">销售额</th><th class="num">毛利率</th><th class="num">调用量</th><th>趋势</th></tr></thead><tbody>
          ${DB.products.sort((a,b)=>parseFloat(b.sales.replace(/[^\d.]/g,''))-parseFloat(a.sales.replace(/[^\d.]/g,''))).map((p,i)=>`
          <tr><td><span class="tag ${i<3?'brand':'ghost'}">${i+1}</span></td><td class="cell-main">${p.name}</td>
            <td class="num"><b>${p.sales}</b></td>
            <td class="num" style="color:${p.inPrice>3?'var(--ok)':p.inPrice<0.5?'var(--warn)':'inherit'}">${(38+Math.random()*16).toFixed(1)}%</td>
            <td class="num">${fmt(Math.round(p.cap*1280))}</td>
            <td>${sparkline([10,12,11,14,15,16,18].map(x=>x*(1+Math.random()*0.3)),i<3?'#12a150':'#86909c')}</td></tr>`).join('')}
        </tbody></table></div>`,'','np')}</div>
    </div>
    <div>
      ${card('实时告警','未处理 '+openAlerts.length+' 条',`
        ${DB.alerts.slice(0,5).map(a=>{const s=sevTag(a.level);return `<div class="list-row">
          <div class="li-ic" style="background:${{err:'var(--err2)',warn:'var(--warn2)',info:'var(--info2)'}[a.level]};color:${{err:'var(--err)',warn:'var(--warn)',info:'var(--info)'}[a.level]}">${{err:'⛔',warn:'⚠️',info:'ℹ️'}[a.level]}</div>
          <div class="li-t"><div class="t">${a.title}</div><div class="d">${a.detail}</div></div>
          <div class="li-r">${a.time}<br><span class="tag ${s[0]}" style="margin-top:4px">${a.target}</span></div>
        </div>`}).join('')}
        <div class="mt12"><button class="btn w-full" onclick="go('ops-alert')">查看全部告警</button></div>`)}
      <div class="mt16">${card('最新审计日志','',`
        ${DB.auditLogs.slice(0,5).map(l=>`<div class="list-row">
          <div class="li-t"><div class="t">${l.action}</div><div class="d">${l.user} · ${l.target}</div></div>
          <div class="li-r mono">${l.time}</div></div>`).join('')}
        <div class="mt12"><button class="btn w-full" onclick="go('ops-audit')">查看全部日志</button></div>`)}
    </div>
  </div>

  ${card('资源与产能概览','算力 → 模型 → Token 的完整生产链路',`
    <div class="grid3">
      <div>
        <div class="sub mb8">算力资源层</div>
        ${hbar([{k:'GPU 总量',v:160,label:'160 卡'},{k:'NPU 总量',v:48,label:'48 卡'},{k:'已分配',v:125,label:'125 卡'},{k:'可调度',v:35,label:'35 卡',cls:'ok'}])}
      </div>
      <div>
        <div class="sub mb8">模型服务层</div>
        ${hbar([{k:'模型总数',v:7,label:'7 个'},{k:'部署实例',v:6,label:'6 个'},{k:'Endpoint',v:5,label:'5 个'},{k:'健康 Endpoint',v:4,label:'4 个',cls:'ok'}])}
      </div>
      <div>
        <div class="sub mb8">Token 生产层</div>
        ${hbar([{k:'总产能',v:Math.round(tot/1000),label:fmt(tot)},{k:'已占用',v:Math.round(used/1000),label:fmt(used)},{k:'可售',v:Math.round((tot-used)/1000),label:fmt(tot-used),cls:'ok'}])}
      </div>
    </div>`)}`;
};

/* ---------- 闭环流程演示 ---------- */
PAGES['ops-flow'] = () => {
  return `
  <div class="page-head"><div><div class="ph-t">业务闭环流程演示</div>
    <div class="ph-d">从算力接入到账单结算的完整链路。点击任意环节可直接跳转到对应系统页面进行操作演示</div></div>
    <div class="ph-a"><button class="btn" onclick="S.flowDone.clear();toast('已重置演示进度')">↺ 重置进度</button>
      <button class="btn pri" onclick="go('res-cluster',{flowStep:true})">▶ 开始演示</button></div></div>

  ${alert_('info','<b>验收闭环：</b>算力接入 → 模型部署 → 商品发布 → 企业采购 → API 调用 → Token 计量 → 费用核算 → 账单生成。只要这条链路跑通，就具备从技术平台向商业服务平台演进的基础。')}

  ${card('完整业务链路','10 个关键环节 · 点击卡片进入对应页面',`
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">
      ${FLOW.map((f,i)=>{
        const done=S.flowDone.has(f.id), cur=S.route===f.id;
        return `<div class="card" style="cursor:pointer;border-color:${cur?'var(--brand)':done?'var(--ok)':'var(--line)'};background:${cur?'var(--brand2)':done?'#f6fdf9':'#fff'}" onclick="go('${f.id}',{flowStep:true})">
          <div class="card-b">
            <div class="flex-c gap8 mb8"><span style="width:24px;height:24px;border-radius:50%;background:${cur?'var(--brand)':done?'var(--ok)':'var(--line)'};color:${cur||done?'#fff':'var(--t2)'};display:grid;place-items:center;font-size:12px;font-weight:600;flex:none">${done&&!cur?'✓':i+1}</span>
              <span class="cell-main" style="font-size:13.5px">${f.short}</span></div>
            <div class="sub" style="font-size:12px">${f.name}</div>
            <div class="sub mt8" style="font-size:12px;color:var(--t2)">${f.desc}</div>
          </div></div>`;
      }).join('')}
    </div>`)}

  <div class="grid2 mt16">
    ${card('三层建设层次','建议不要平均投入，按层次分阶段建设',`
      <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">1</div>
        <div class="li-t"><div class="t">第一层：生产基础</div><div class="d">百舸算力平台 + 模型工厂 + Token 生产工厂</div></div>
        <span class="tag brand">解决 Token 从哪里来</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--warn2);color:var(--warn)">2</div>
        <div class="li-t"><div class="t">第二层：商业经营</div><div class="d">Token 商品与供应平台 + 交易结算平台</div></div>
        <span class="tag warn">解决如何销售和交易</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">3</div>
        <div class="li-t"><div class="t">第三层：客户服务</div><div class="d">企业 Token 服务平台</div></div>
        <span class="tag ok">解决如何被采购使用</span></div>`)}
    ${card('四类业务角色 + 平台运营方','产业链分工',`
      <div class="list-row"><div class="li-ic" style="background:var(--bg)">🖥️</div>
        <div class="li-t"><div class="t">算力提供方</div><div class="d">GPU/NPU 供给、集群调度、成本核算</div></div><span class="tag ghost">百舸</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--bg)">🧠</div>
        <div class="li-t"><div class="t">模型生产方</div><div class="d">模型接入、部署、评测、发布 Endpoint</div></div><span class="tag ghost">模型工厂</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--bg)">🏷️</div>
        <div class="li-t"><div class="t">Token 供应方</div><div class="d">Token 生产、产能管理、商品定价、交付保障</div></div><span class="tag ghost">生产+供应</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--bg)">🏢</div>
        <div class="li-t"><div class="t">Token 消费方</div><div class="d">商品选购、订阅、调用、用量与账单管理</div></div><span class="tag ghost">企业客户</span></div>
      <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">⚙️</div>
        <div class="li-t"><div class="t">平台运营方</div><div class="d">商品审核、交易监管、供应商管理、结算规则</div></div><span class="tag brand">贯穿全局</span></div>`)}
  </div>

  ${card('三条核心流转机制','资源流 / 商品流 / 资金与数据流',`
    <div class="grid3">
      <div class="card"><div class="card-b">
        <div class="cell-main mb8">① 资源流</div>
        <div class="code" style="font-size:12px">算力供给
  ↓
模型部署
  ↓
推理服务
  ↓
Token 生产</div>
      </div></div>
      <div class="card"><div class="card-b">
        <div class="cell-main mb8">② 商品流</div>
        <div class="code" style="font-size:12px">Token 产能
  ↓
Token 商品
  ↓
企业采购</div>
      </div></div>
      <div class="card"><div class="card-b">
        <div class="cell-main mb8">③ 资金与数据流</div>
        <div class="code" style="font-size:12px">企业付款
  ↓
服务交付
  ↓
用量计量
  ↓
供应商结算</div>
      </div></div>
    </div>`)}

  ${card('七条落地设计原则','所有开发人员必须共同遵守的设计约束',`
    <div class="grid2">
      ${[['模型与 Token 商品分离','一个模型可部署多个 Endpoint，也可被多个商品引用。商品不能直接等同于模型。'],
         ['生产、供应、交易分离','生产工厂负责生成服务，商品供应平台负责定义可销售服务，交易平台负责订单和结算。'],
         ['计量与计费分离','Token Usage 是实际用量，Billing Detail 是计费结果，Ledger 是账务流水，必须独立追溯。'],
         ['产能与额度分离','产能代表平台能提供多少推理服务；客户额度代表客户可消费多少服务，不能混用。'],
         ['自营与第三方统一建模','一期全部自营，但供应商、商品、订单数据结构需支持未来第三方接入。'],
         ['交易和生产解耦','订单系统不直接执行推理，生产系统不直接决定商品价格，通过订阅、授权、任务和用量流水关联。'],
         ['所有核心对象必须版本化','模型、Endpoint 配置、商品、价格、计量规则和调度策略均应保留版本，保证历史交易可追溯。']
        ].map((p,i)=>`<div class="list-row" style="align-items:flex-start">
          <div class="li-ic" style="background:var(--brand2);color:var(--brand);font-weight:600;font-size:13px">${i+1}</div>
          <div class="li-t"><div class="t">${p[0]}</div><div class="d">${p[1]}</div></div></div>`).join('')}
    </div>`)}`;
};

/* ---------- 企业客户管理 ---------- */
PAGES['ops-tenant'] = () => {
  const kw=sub('ot-kw',''), st=sub('ot-st','all');
  const list=DB.tenants.filter(t=>(st==='all'||t.status===st)&&(!kw||t.name.includes(kw)));
  return `
  <div class="page-head"><div><div class="ph-t">企业客户管理</div>
    <div class="ph-d">企业注册认证、等级管理、资源池分配、额度发放与服务质量跟踪</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('客户列表已导出','ok')">⬇ 导出</button>
      <button class="btn pri" onclick="openTenantModal()">＋ 新增企业</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('企业客户',DB.tenants.length,'家','已认证 5 · 待审核 1','')}
    ${kpi('活跃客户','5','家','本月有调用','')}
    ${kpi('客户总消费','¥4.07','百万','本月','')}
    ${kpi('客户留存率','92.4','%','近 90 天','')}
    ${kpi('待审核','1','家','<span class="dn">需处理</span>','')}
  </div>

  ${card('','客户等级决定资源池、SLA 与价格策略',`
    <div class="toolbar">
      <input class="inp w" id="otKw" placeholder="搜索企业名称" value="${kw}" oninput="setSubLive('ot-kw',this.value,'otKw')">
      <div class="seg"><button class="${st==='all'?'on':''}" onclick="setSub('ot-st','all')">全部</button>
        <button class="${st==='active'?'on':''}" onclick="setSub('ot-st','active')">正常</button>
        <button class="${st==='pending'?'on':''}" onclick="setSub('ot-st','pending')">待审核</button></div>
      <select class="sel"><option>全部等级</option><option>战略客户</option><option>KA 客户</option><option>标准客户</option></select>
      <div class="sp"></div><span class="sub">共 ${list.length} 家</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>企业名称</th><th>行业</th><th>客户等级</th><th>联系人</th><th>资源池</th><th>已购商品</th><th class="num">账户余额</th><th class="num">累计消费</th><th class="num">API Key</th><th class="num">成员</th><th>认证</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(t=>`<tr>
        <td><div class="cell-main">${t.name}</div><div class="cell-sub mono">${t.id} · 接入 ${t.since}</div></td>
        <td>${t.type}</td>
        <td><span class="tag ${levelTag(t.level)}">${t.level}</span></td>
        <td><div>${t.contact}</div><div class="cell-sub">${t.phone}</div></td>
        <td>${t.pool==='-'?'<span class="sub">未分配</span>':t.pool}</td>
        <td>${t.products.length?t.products.map(p=>`<span class="tag ghost" style="margin-right:4px">${p.replace('百舸','')}</span>`).join(''):'<span class="sub">-</span>'}</td>
        <td class="num">${t.balance}</td><td class="num">${t.used}</td>
        <td class="num">${t.keys}</td><td class="num">${t.users}</td>
        <td>${t.cert==='已认证'?statusTag('success'):statusTag('pending')}</td>
        <td>${statusTag(t.status)}</td>
        <td class="act"><button class="link" onclick="tenantDetail('${t.id}')">详情</button>
          ${t.status==='pending'?`<button class="link" onclick="approveTenant('${t.id}')">通过</button>
            <button class="link danger" onclick="rejectTenant('${t.id}')">驳回</button>`:''}
          ${t.status==='active'?`<button class="link" onclick="openQuotaModal('${t.id}')">发额度</button>`:''}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function approveTenant(id){
  const t=DB.tenants.find(x=>x.id===id); if(!t) return;
  confirmBox('审核通过',`确认通过 <b>${t.name}</b> 的企业资质审核？`,()=>{
    closeModal(); t.status='active'; t.cert='已认证'; render(); toast('企业已认证通过','ok');
  },'通过');
}
function rejectTenant(id){
  const t=DB.tenants.find(x=>x.id===id); if(!t) return;
  confirmBox('驳回申请',`确认驳回 <b>${t.name}</b> 的注册申请？`,()=>{
    closeModal(); toast('已驳回','warn');
  },'驳回');
}

function tenantDetail(id){
  const t=DB.tenants.find(x=>x.id===id);
  const orders=DB.orders.filter(o=>o.tenant===t.name);
  openDrawer({title:t.name,sub:t.level+' · '+t.type,body:`
    <div class="kv-grid mb16">
      <div><div class="k">账户余额</div><div class="v" style="font-size:15px">${t.balance}</div></div>
      <div><div class="k">累计消费</div><div class="v" style="font-size:15px">${t.used}</div></div>
      <div><div class="k">API Key</div><div class="v" style="font-size:15px">${t.keys}</div></div>
      <div><div class="k">成员数</div><div class="v" style="font-size:15px">${t.users}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">企业信息</span><span class="ca">${statusTag(t.status)}</span></div><div class="card-b">
      <div class="dl">
        <dt>企业 ID</dt><dd class="mono">${t.id}</dd>
        <dt>行业</dt><dd>${t.type}</dd>
        <dt>客户等级</dt><dd><span class="tag ${levelTag(t.level)}">${t.level}</span></dd>
        <dt>联系人</dt><dd>${t.contact} · ${t.phone}</dd>
        <dt>资源池</dt><dd>${t.pool}</dd>
        <dt>资质认证</dt><dd>${t.cert}</dd>
        <dt>接入时间</dt><dd>${t.since}</dd>
        <dt>已购商品</dt><dd><div class="pill-row">${t.products.length?t.products.map(p=>`<span class="tag brand">${p}</span>`).join(''):'<span class="sub">暂无</span>'}</div></dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">用量趋势</span><span class="cd">近 30 天</span></div><div class="card-b">
      ${lineChart([12,14,13,16,18,17,19,21,20,23,25,24,27,29,28,31,33,32,35,37,36,39,41,40,43,45,44,47,49,48],['12/1','12/10','12/20','12/30'],{h:170})}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">订单记录</span><span class="cd">${orders.length} 笔</span></div><div class="card-b np">
      ${orders.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>订单号</th><th>商品</th><th>金额</th><th>状态</th></tr></thead>
      <tbody>${orders.map(o=>`<tr><td class="mono">${o.id}</td><td>${o.product}</td><td class="num">${o.price}</td><td>${statusTag(o.status)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="sub center" style="padding:16px">暂无订单</div>'}</div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn" onclick="closeDrawer();openQuotaModal('${t.id}')">发放额度</button>`});
}
function openTenantModal(){
  openModal({title:'新增企业客户',w:'lg',body:`
    <div class="form-grid">
      ${field('企业名称','<input class="inp w-full" placeholder="如 中国移动">',true)}
      ${field('行业','<select class="sel w-full"><option>银行</option><option>证券</option><option>能源</option><option>政务</option><option>制造</option><option>互联网</option></select>',true)}
      ${field('客户等级','<div class="radio-row"><label><input type="radio" name="tl">战略客户</label><label><input type="radio" name="tl" checked>KA 客户</label><label><input type="radio" name="tl">标准客户</label></div>',true,'决定资源池、SLA 与价格策略')}
      ${field('联系人','<input class="inp w-full">',true)}
      ${field('联系电话','<input class="inp w-full">',true)}
      ${field('资源池','<select class="sel w-full">'+DB.pools.map(p=>`<option>${p.name}</option>`).join('')+'</select>',true)}
      ${field('数据隔离','<div class="radio-row"><label><input type="radio" name="ti" checked>共享服务</label><label><input type="radio" name="ti">资源隔离</label><label><input type="radio" name="ti">专属部署</label></div>',true)}
      ${field('资质文件','<div style="border:1.5px dashed var(--line);border-radius:8px;padding:18px;text-align:center;background:#fafbfc;cursor:pointer" onclick="toast(&quot;已选择资质文件&quot;,&quot;ok&quot;)"><div style="font-size:22px;opacity:.5">📄</div><div class="sub mt8">点击上传营业执照等资质文件</div></div>')}
    </div>`,okText:'创建企业',onOk:()=>{closeModal();toast('企业已创建，等待资质审核','ok')}});
}
function openQuotaModal(id){
  const t=DB.tenants.find(x=>x.id===id);
  openModal({title:'发放额度 · '+t.name,w:'sm',body:`
    <div class="form-grid">
      ${field('当前余额',`<div class="stat-big" style="font-size:22px">${t.balance}</div>`)}
      ${field('发放类型','<div class="radio-row"><label><input type="radio" name="qt" checked>试用额度</label><label><input type="radio" name="qt">赠送额度</label><label><input type="radio" name="qt">账户金额</label></div>',true)}
      ${field('商品','<select class="sel w-full">'+DB.products.map(p=>`<option>${p.name}</option>`).join('')+'</select>',true)}
      ${field('额度数量','<input class="inp w-full" value="1,000 万 Token">',true)}
      ${field('有效期','<select class="sel w-full"><option>30 天</option><option>90 天</option><option>长期</option></select>',true)}
      ${field('发放原因','<input class="inp w-full" placeholder="如 新客户试用">',true)}
      ${field('审批','<div class="chk-row"><label><input type="checkbox" checked>需运营负责人审批</label></div>')}
    </div>`,okText:'提交发放',onOk:()=>{closeModal();toast('额度发放申请已提交审批','ok')}});
}

/* ---------- 告警中心 ---------- */
PAGES['ops-alert'] = () => {
  const st=sub('oa-st','open');
  const list=DB.alerts.filter(a=>st==='all'||a.status===st);
  return `
  <div class="page-head"><div><div class="ph-t">告警中心</div>
    <div class="ph-d">资源异常、产能过载、账户余额、任务失败等告警统一汇聚，支持分级处理与升级</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('告警规则配置已打开')">⚙️ 告警规则</button>
      <button class="btn" onclick="ackAll()">✓ 全部确认</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('未处理',DB.alerts.filter(a=>a.status==='open').length,'条','<span class="dn">需处理</span>','')}
    ${kpi('严重',DB.alerts.filter(a=>a.level==='err').length,'条','','')}
    ${kpi('警告',DB.alerts.filter(a=>a.level==='warn').length,'条','','')}
    ${kpi('平均响应时间','8.4','分钟','<span class="up">优于 SLA 15 分钟</span>','')}
  </div>

  ${card('','告警分级：严重（立即处理）/ 警告（2 小时内）/ 提示（知悉）',`
    <div class="toolbar">
      <div class="seg"><button class="${st==='open'?'on':''}" onclick="setSub('oa-st','open')">未处理</button>
        <button class="${st==='ack'?'on':''}" onclick="setSub('oa-st','ack')">已确认</button>
        <button class="${st==='all'?'on':''}" onclick="setSub('oa-st','all')">全部</button></div>
      <select class="sel"><option>全部级别</option><option>严重</option><option>警告</option><option>提示</option></select>
      <select class="sel"><option>全部来源</option><option>算力接入</option><option>模型工厂</option><option>Token 生产</option><option>企业客户</option></select>
      <div class="sp"></div><span class="sub">共 ${list.length} 条</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>级别</th><th>告警标题</th><th>详情</th><th>来源系统</th><th>触发时间</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(a=>{const s=sevTag(a.level);return `<tr>
        <td><span class="tag ${s[0]}"><i class="dot"></i>${s[1]}</span></td>
        <td class="cell-main">${a.title}</td><td class="sub">${a.detail}</td>
        <td><span class="tag ghost">${a.target}</span></td><td class="mono sub">${a.time}</td>
        <td>${a.status==='open'?statusTag('open'):statusTag('ack')}</td>
        <td class="act"><button class="link" onclick="alertDetail('${a.id}')">详情</button>
          ${a.status==='open'?`<button class="link" onclick="ackAlert('${a.id}')">确认</button>`:''}</td>
      </tr>`}).join('')||'<tr><td colspan="7">'+emptyState('✅','暂无告警','所有告警均已处理')+'</td></tr>'}</tbody></table></div>`,'','np')}`;
};
function ackAlert(id){ const a=DB.alerts.find(x=>x.id===id); a.status='ack'; render(); toast('告警已确认','ok'); }
function ackAll(){ DB.alerts.forEach(a=>a.status='ack'); render(); toast('全部告警已确认','ok'); }
function alertDetail(id){
  const a=DB.alerts.find(x=>x.id===id);
  const s=sevTag(a.level);
  const targetPage={算力接入:'res-node',模型工厂:'model-deploy','Token 生产':'prod-capacity',企业客户:'ops-tenant'}[a.target]||'ops-overview';
  openDrawer({title:a.title,sub:'告警详情',body:`
    <div class="alert ${{err:'err',warn:'warn',info:'info'}[a.level]}" style="margin-bottom:16px">
      <span class="ai">${{err:'⛔',warn:'⚠️',info:'ℹ️'}[a.level]}</span>
      <div><b>${s[1]}告警</b> · ${a.target} · ${a.time}<br>${a.detail}</div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">告警信息</span><span class="ca">${a.status==='open'?statusTag('open'):statusTag('ack')}</span></div><div class="card-b">
      <div class="dl">
        <dt>告警 ID</dt><dd class="mono">${a.id}</dd>
        <dt>级别</dt><dd>${s[1]}</dd>
        <dt>来源系统</dt><dd>${a.target}</dd>
        <dt>触发时间</dt><dd>${a.time}</dd>
        <dt>触发条件</dt><dd>${a.detail}</dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">处理建议</span></div><div class="card-b">
      <div class="tl">
        <div class="tl-i on"><div class="tt">定位问题</div><div class="td">进入「${a.target}」系统查看详细指标与日志</div></div>
        <div class="tl-i"><div class="tt">执行处置</div><div class="td">${a.level==='err'?'隔离异常节点 / 切换备用实例':'扩容产能 / 通知客户'}</div></div>
        <div class="tl-i"><div class="tt">验证恢复</div><div class="td">确认指标恢复正常后关闭告警</div></div>
      </div></div></div>
    <div class="card"><div class="card-h"><span class="ct">通知记录</span></div><div class="card-b">
      <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">📧</div>
        <div class="li-t"><div class="t">邮件通知</div><div class="d">运营值班组 · ${a.time}</div></div>${statusTag('success')}</div>
      <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">💬</div>
        <div class="li-t"><div class="t">企业微信通知</div><div class="d">运维群 · ${a.time}</div></div>${statusTag('success')}</div>
    </div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>
      <button class="btn" onclick="closeDrawer();go('${targetPage}')">进入${a.target}</button>
      ${a.status==='open'?`<button class="btn pri" onclick="closeDrawer();ackAlert('${a.id}')">确认告警</button>`:''}`});
}

/* ---------- 审计日志 ---------- */
PAGES['ops-audit'] = () => {
  const kw=sub('oau-kw','');
  const list=DB.auditLogs.filter(l=>!kw||l.action.includes(kw)||l.user.includes(kw)||l.target.includes(kw));
  return `
  <div class="page-head"><div><div class="ph-t">审计日志</div>
    <div class="ph-d">关键业务操作全量留痕：用户操作、管理员操作、API 请求、计量冲正、权限变更，支持审计追踪与导出</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('审计日志已导出','ok')">⬇ 导出日志</button></div></div>

  ${alert_('info','<b>审计要求：</b>关键业务操作具有审计记录；平台管理员敏感操作需审批；跨租户访问防护；企业数据访问可追溯。')}

  <div class="kpi-grid mb16">
    ${kpi('今日操作',DB.auditLogs.length,'条','','')}
    ${kpi('敏感操作','2','条','权限变更 · 额度调整','')}
    ${kpi('失败操作','0','条','','')}
    ${kpi('日志保留','180','天','可配置','')}
  </div>

  ${card('','所有日志不可篡改、不可删除',`
    <div class="toolbar">
      <input class="inp w" id="oauKw" placeholder="搜索操作 / 用户 / 对象" value="${kw}" oninput="setSubLive('oau-kw',this.value,'oauKw')">
      <select class="sel"><option>全部操作类型</option><option>用户操作</option><option>管理员操作</option><option>API 请求</option><option>计量冲正</option><option>权限变更</option></select>
      <select class="sel"><option>今天</option><option>近 7 天</option><option>近 30 天</option></select>
      <div class="sp"></div><span class="sub">共 ${list.length} 条</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>时间</th><th>操作人</th><th>操作类型</th><th>操作对象</th><th>来源 IP</th><th>结果</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(l=>`<tr>
        <td class="mono sub">${l.time}</td>
        <td><div class="cell-main">${l.user}</div></td>
        <td><span class="tag ${l.action.includes('冲正')?'warn':l.action.includes('审核')||l.action.includes('审批')?'info':''}">${l.action}</span></td>
        <td>${l.target}</td><td class="mono sub">${l.ip}</td>
        <td>${l.result==='成功'?statusTag('success'):l.result==='待处理'||l.result==='进行中'?statusTag('pending'):statusTag(l.result)}</td>
        <td class="act"><button class="link" onclick="auditDetail('${l.time}')">详情</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};
function auditDetail(time){
  const l=DB.auditLogs.find(x=>x.time===time);
  if(!l) return;
  openDrawer({title:'审计详情',sub:l.time,body:`
    <div class="card mb16"><div class="card-h"><span class="ct">操作记录</span><span class="ca">${statusTag('success')}</span></div><div class="card-b">
      <div class="dl">
        <dt>时间</dt><dd class="mono">2026-12-12 ${l.time}</dd>
        <dt>操作人</dt><dd>${l.user}</dd>
        <dt>操作类型</dt><dd>${l.action}</dd>
        <dt>操作对象</dt><dd>${l.target}</dd>
        <dt>来源 IP</dt><dd class="mono">${l.ip}</dd>
        <dt>结果</dt><dd>${l.result}</dd>
      </div></div></div>
    <div class="card"><div class="card-h"><span class="ct">变更前后对比</span></div><div class="card-b np">
      <div class="code" style="border-radius:0;font-size:12px">{
  <span class="k">"before"</span>: { <span class="s">"status"</span>: <span class="s">"pending"</span> },
  <span class="k">"after"</span>:  { <span class="s">"status"</span>: <span class="s">"active"</span> },
  <span class="k">"operator"</span>: <span class="s">"${l.user}"</span>,
  <span class="k">"ip"</span>: <span class="s">"${l.ip}"</span>,
  <span class="k">"trace_id"</span>: <span class="s">"trace-${Math.random().toString(36).slice(2,10)}"</span>
}</div></div></div>`});
}
