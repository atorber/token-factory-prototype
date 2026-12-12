/* ============ S03 Token 生产工厂 + S04 商品与供应 ============ */

/* ---------- 在线 Token 生产 ---------- */
PAGES['prod-realtime'] = () => {
  const st=sub('pr-st','all');
  const kw=sub('pr-kw','');
  const list=DB.requests.filter(r=>(st==='all'||r.status===st)&&(!kw||r.tenant.includes(kw)||r.id.includes(kw)||r.model.includes(kw)));
  const ok=DB.requests.filter(r=>r.status==='success');
  const inSum=DB.requests.reduce((a,r)=>a+r.in,0), outSum=DB.requests.reduce((a,r)=>a+r.out,0);
  return `
  <div class="page-head"><div><div class="ph-t">在线 Token 生产</div>
    <div class="ph-d">S03 核心 · 企业请求到达后实时调用模型生成 Token，全链路记录 Request ID、Usage 与路由决策</div></div>
    <div class="ph-a"><button class="btn" onclick="toggleLive()">${S.live?'⏸ 暂停实时':'▶ 开启实时'}</button>
      <button class="btn" onclick="openPipelineModal()">🔍 查看生产链路</button>
      <button class="btn pri" onclick="openApiTry()">▶ 在线调用</button></div></div>

  ${alert_('info','<b>计量原则：</b>流式请求<b>不依赖客户端是否接收完成</b>判断 Token 消耗，以推理服务实际生成的 Usage、服务端执行记录及异常处理规则为依据，建立可追溯的幂等用量流水，避免断流、超时、重试造成重复扣费。')}

  <div class="kpi-grid mb16">
    ${kpi('实时吞吐','8,204','Tokens/s','<span class="up">▲ 6.2%</span>',sparkline([6800,7100,7400,7600,7750,7900,8204]))}
    ${kpi('在线请求',DB.requests.length,'条','最近 40 条','')}
    ${kpi('成功率',pct(ok.length/DB.requests.length),'','超时 1 · 失败 1',sparkline([0.96,0.97,0.95,0.98,0.97,0.96,0.97],'#12a150'))}
    ${kpi('Input / Output',fmt(inSum)+' / '+fmt(outSum),'Tokens','输入输出比 1:'+(outSum/inSum).toFixed(2),'')}
    ${kpi('平均 TTFT','0.26','秒','<span class="up">优于 SLA 0.5s</span>',sparkline([0.31,0.29,0.28,0.27,0.27,0.26,0.26],'#12a150'))}
  </div>

  <div class="grid-sb mb16">
    <div>${card('实时吞吐趋势','Tokens/s · 最近 60 分钟',lineChart([6200,6500,6800,7100,7300,7600,7400,7900,8100,7800,8204,8450,8100,7950,8300,8204],Array.from({length:16},(_,i)=>i*4+'分'),{h:200}))}</div>
    <div>${card('请求状态分布','当前窗口',`<div class="flex-c gap12">
      ${donut([{v:ok.length,c:'#12a150'},{v:DB.requests.filter(r=>r.status==='timeout').length,c:'#e8912a'},{v:DB.requests.filter(r=>r.status==='failed').length,c:'#e04a4a'}],{size:140,center:DB.requests.length,sub:'请求'})}
      <div class="f1">
        <div class="list-row" style="padding:8px 0"><span class="tag ok"><i class="dot"></i>成功</span><div class="f1"></div><b>${ok.length}</b></div>
        <div class="list-row" style="padding:8px 0"><span class="tag warn"><i class="dot"></i>超时</span><div class="f1"></div><b>${DB.requests.filter(r=>r.status==='timeout').length}</b></div>
        <div class="list-row" style="padding:8px 0"><span class="tag err"><i class="dot"></i>失败</span><div class="f1"></div><b>${DB.requests.filter(r=>r.status==='failed').length}</b></div>
      </div></div>`)}</div>
  </div>

  ${card('','实时请求流 · 每 4 秒自动追加一条模拟请求',`
    <div class="toolbar">
      <div class="seg"><button class="${st==='all'?'on':''}" onclick="setSub('pr-st','all')">全部</button>
        <button class="${st==='success'?'on':''}" onclick="setSub('pr-st','success')">成功</button>
        <button class="${st==='timeout'?'on':''}" onclick="setSub('pr-st','timeout')">超时</button>
        <button class="${st==='failed'?'on':''}" onclick="setSub('pr-st','failed')">失败</button></div>
      <input class="inp w" id="prKw" placeholder="搜索租户 / 请求 ID / 模型" value="${kw}" oninput="setSubLive('pr-kw',this.value,'prKw')">
      <div class="sp"></div><span class="sub">共 ${list.length} 条</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>请求 ID</th><th>时间</th><th>租户 / 项目</th><th>API Key</th><th>Token 商品</th><th>模型</th><th>Endpoint</th><th class="num">Input</th><th class="num">Output</th><th class="num">Cached</th><th class="num">TTFT</th><th class="num">耗时</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(r=>`<tr>
        <td class="mono">${r.id}</td><td class="mono sub">${r.time}</td>
        <td><div class="cell-main">${r.tenant}</div><div class="cell-sub">${r.project}</div></td>
        <td class="mono sub">${r.key}</td>
        <td><span class="tag ghost">${r.product.replace('百舸','')}</span></td>
        <td>${r.model}</td><td class="mono sub">${r.ep}</td>
        <td class="num">${fmt(r.in)}</td><td class="num">${fmt(r.out)}</td><td class="num">${r.cached?fmt(r.cached):'-'}</td>
        <td class="num">${r.ttft==='-'?'-':r.ttft+'s'}</td>
        <td class="num" style="color:${r.latency>10?'var(--err)':'inherit'}">${r.latency}s</td>
        <td>${statusTag(r.status)}</td>
        <td class="act"><button class="link" onclick="requestDetail('${r.id}')">链路</button></td>
      </tr>`).join('')||'<tr><td colspan="14">'+emptyState('📭','暂无请求','调整筛选条件或等待新请求')+'</td></tr>'}</tbody></table></div>`,'','np')}`;
};

function requestDetail(id){
  const r=DB.requests.find(x=>x.id===id);
  if(!r){toast('请求已过期','warn');return}
  const cost=(r.in/1e6*4+r.out/1e6*12+r.cached/1e6*1);
  openDrawer({title:'请求链路 · '+r.id,sub:r.tenant,body:`
    <div class="kv-grid mb16">
      <div><div class="k">Input</div><div class="v">${fmt(r.in)}</div></div>
      <div><div class="k">Output</div><div class="v">${fmt(r.out)}</div></div>
      <div><div class="k">Cached</div><div class="v">${r.cached?fmt(r.cached):'-'}</div></div>
      <div><div class="k">本次费用</div><div class="v" style="font-size:15px">${yuan(cost)}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">生产链路</span><span class="ca">${statusTag(r.status)}</span></div><div class="card-b">
      <div class="tl">
        <div class="tl-i ok"><div class="tt">API Gateway 接入</div><div class="td">Request ID ${r.id} · ${r.time} · 客户端 IP 10.24.3.18</div></div>
        <div class="tl-i ok"><div class="tt">认证与配额检查</div><div class="td">租户 ${r.tenant} · Key ${r.key} · RPM/TPM 校验通过 · 额度充足</div></div>
        <div class="tl-i ok"><div class="tt">商品级路由</div><div class="td">已购商品「${r.product}」→ 允许模型 ${r.model}</div></div>
        <div class="tl-i ok"><div class="tt">实例级路由</div><div class="td">按延迟优先策略选择 ${r.ep}（负载 71%）</div></div>
        <div class="tl-i ${r.status==='failed'?'err':r.status==='timeout'?'err':'ok'}"><div class="tt">推理执行</div><div class="td">${r.status==='success'?`TTFT ${r.ttft}s · 总耗时 ${r.latency}s`:r.status==='timeout'?'请求超时 30s，已中断':'推理服务返回错误 500'}</div></div>
        <div class="tl-i ${r.status==='success'?'ok':'on'}"><div class="tt">Usage 提取与校验</div><div class="td">服务端 Usage：in ${r.in} / out ${r.out} / cached ${r.cached} · Tokenizer 校验偏差 0.01%</div></div>
        <div class="tl-i ${r.status==='success'?'ok':''}"><div class="tt">计量入账</div><div class="td">写入 TokenUsage + UsageLedger（幂等键 ${r.id}）</div></div>
        <div class="tl-i ${r.status==='success'?'ok':''}"><div class="tt">计费明细</div><div class="td">${r.status==='success'?`按商品价格计算：${yuan(cost)}`:'异常请求按规则不计费，生成冲正记录'}</div></div>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">请求信息</span></div><div class="card-b">
      <div class="dl">
        <dt>请求 ID</dt><dd class="mono">${r.id}</dd>
        <dt>租户 / 项目</dt><dd>${r.tenant} / ${r.project}</dd>
        <dt>API Key</dt><dd class="mono">${r.key}</dd>
        <dt>Token 商品</dt><dd>${r.product}</dd>
        <dt>模型 / 版本</dt><dd>${r.model}</dd>
        <dt>Endpoint</dt><dd class="mono">${r.ep}</dd>
        <dt>TTFT</dt><dd>${r.ttft==='-'?'-':r.ttft+' 秒'}</dd>
        <dt>总耗时</dt><dd>${r.latency} 秒</dd>
      </div></div></div>
    <div class="card"><div class="card-h"><span class="ct">计量与计费</span><span class="cd">三口径分离</span></div><div class="card-b">
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>口径</th><th>数值</th><th>说明</th></tr></thead><tbody>
        <tr><td>模型实际使用量</td><td class="num">${fmt(r.in+r.out)}</td><td class="sub">服务端 Usage 上报</td></tr>
        <tr><td>客户计费使用量</td><td class="num">${fmt(r.in+r.out)}</td><td class="sub">按商品价格规则计算</td></tr>
        <tr><td>平台成本用量</td><td class="num">${fmt(r.in+r.out)}</td><td class="sub">按 GPU 成本分摊</td></tr>
      </tbody></table></div>
      <div class="hint mt8">计费金额 = Input ${fmt(r.in)} × ¥4/百万 + Output ${fmt(r.out)} × ¥12/百万${r.cached?` + Cached ${fmt(r.cached)} × ¥1/百万`:''} = <b>${yuan(cost)}</b></div>
    </div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>
      ${r.status!=='success'?`<button class="btn pri" onclick="closeDrawer();toast('已提交用量冲正申请，等待审批','ok')">申请冲正</button>`:''}`});
}

function openPipelineModal(){
  openModal({title:'在线 Token 生产流水线',w:'xl',body:`
    <div class="sub mb12">请求从 API Gateway 到计量入账的完整链路，每一跳均记录 Request ID 与耗时</div>
    <div class="code" style="font-size:12px">用户请求
   ↓
<span class="k">API Gateway</span>          认证 · 限流(RPM/TPM) · IP 白名单 · 超时控制        P95 +18ms
   ↓
<span class="k">认证与配额检查</span>      租户 · API Key · 订阅权限 · 额度余额 · 预算校验      P95 +9ms
   ↓
<span class="k">商品级路由</span>          已购商品 → 允许模型集合 → 排除未授权模型          P95 +4ms
   ↓
<span class="k">实例级路由</span>          健康状态 · 负载 · 延迟 · 亲和性 → 选择 Endpoint     P95 +6ms
   ↓
<span class="k">推理服务</span>            vLLM / SGLang 执行推理，SSE 流式返回               TTFT 0.26s
   ↓
<span class="k">Usage 提取与校验</span>    服务端 Usage · Tokenizer 校验 · 异常兜底规则        P95 +2ms
   ↓
<span class="k">计量入账</span>            TokenUsage + UsageLedger（幂等键 = Request ID）    异步写入
   ↓
<span class="k">计费明细</span>            匹配商品价格版本 → BillingDetail → 账单汇总         异步写入</div>
    <div class="alert warn mt16"><span class="ai">⚠️</span><div><b>关键约束：</b>① 流式请求以服务端实际生成 Usage 为准，不依赖客户端接收状态；② 用量账本支持幂等、补记、冲正、对账，不能直接通过实时扣减余额替代完整交易账本；③ 模型切换必须受用户授权的模型策略约束，不能因成本更低而无感替换。</div></div>`,
    footer:`<button class="btn pri" onclick="closeModal()">知道了</button>`});
}

function openApiTry(){
  const e=DB.endpoints[1];
  openModal({title:'在线调用 · 模拟企业客户请求',w:'lg',body:`
    <div class="form-grid">
      ${field('Token 商品','<select class="sel w-full" id="tryProd"><option>百舸通用 Token</option><option>百舸旗舰推理 Token</option><option>百舸高性能 Token</option><option>百舸向量 Token</option></select>',true)}
      ${field('API Key','<select class="sel w-full mono"><option>sk-baige-8f3a****a91c（国信证券·生产）</option><option>sk-baige-2c7e****7b2e（招商银行·生产）</option></select>',true)}
      ${field('模型','<input class="inp w-full mono" id="tryModel" value="baige-general">',true,'对应商品允许的模型标识')}
      ${field('请求内容','<textarea class="inp" rows="3" id="tryMsg">请用三点概括企业建设 Token 工厂的核心价值。</textarea>',true)}
      ${field('流式','<div class="radio-row"><label><input type="radio" name="ts" checked>是（SSE）</label><label><input type="radio" name="ts">否</label></div>')}
    </div>
    <div class="hr"></div>
    <div class="sub mb8">响应结果</div>
    <div class="code" id="tryOut" style="min-height:110px"><span class="c"># 点击「发送请求」查看链路与计量结果</span></div>
    <div id="tryMeta"></div>`,
    footer:`<button class="btn" onclick="closeModal()">关闭</button><button class="btn pri" onclick="runApiTry()">发送请求</button>`});
}
function runApiTry(){
  const out=document.getElementById('tryOut'); if(!out) return;
  const text='一、把自有算力转化为可计量、可调度的 Token 产能，提升 GPU 利用率。\n二、把 Token 产能包装成标准化商品，形成可定价、可采购、可结算的商业闭环。\n三、连接算力方、模型方与企业客户，逐步构建 Token 供需生态。';
  out.innerHTML='';
  let i=0;
  const iv=setInterval(()=>{
    i+=5; out.textContent=text.slice(0,i);
    if(i>=text.length){
      clearInterval(iv);
      const inT=22,outT=86,cost=inT/1e6*1.2+outT/1e6*3.6;
      document.getElementById('tryMeta').innerHTML=`
        <div class="kv-grid mt12">
          <div><div class="k">Input</div><div class="v">${inT}</div></div>
          <div><div class="k">Output</div><div class="v">${outT}</div></div>
          <div><div class="k">TTFT</div><div class="v">0.28s</div></div>
          <div><div class="k">本次费用</div><div class="v" style="font-size:14px">${yuan(cost)}</div></div>
        </div>
        <div class="alert ok mt12"><span class="ai">✅</span><div>请求已成功计量入账，Request ID <span class="mono">req-${Math.random().toString(16).slice(2,8)}</span> · 幂等键已生成 · 已写入用量流水</div></div>`;
      DB.requests.unshift({id:'req-'+Math.random().toString(16).slice(2,8),time:now(),tenant:'国信证券',project:'在线调用',key:'sk-****a91c',product:'百舸通用 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz',in:inT,out:outT,cached:0,latency:0.82,ttft:0.28,status:'success'});
      toast('调用成功，Usage 已计量入账','ok');
    }
  },28);
}

/* ---------- 批量 Token 生产 ---------- */
PAGES['prod-batch'] = () => {
  const st=sub('pb-st','all');
  const list=DB.batches.filter(b=>st==='all'||b.status===st);
  const total=DB.batches.reduce((a,b)=>a+b.total,0), done=DB.batches.reduce((a,b)=>a+b.done,0);
  return `
  <div class="page-head"><div><div class="ph-t">批量 Token 生产</div>
    <div class="ph-d">离线异步生产：企业提交批量任务，平台拆分、排队、调度 GPU、执行推理并交付结果文件，是提升算力利用率的主要抓手</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('已下载任务模板 JSONL','ok')">⬇ 下载模板</button>
      <button class="btn pri" onclick="openBatchModal()">＋ 新建批量任务</button></div></div>

  ${alert_('info','<b>闲时生产策略：</b>在线请求优先保障响应速度，批量任务利用空闲 GPU 运行。批量任务可调度至「共享资源池」低价时段，显著降低单位 Token 成本。')}

  <div class="kpi-grid mb16">
    ${kpi('批量任务',DB.batches.length,'个','运行中 2 · 排队 1 · 完成 1 · 失败 1','')}
    ${kpi('任务总量',(total/1e6).toFixed(1),'百万条','','')}
    ${kpi('已完成',(done/1e6).toFixed(2),'百万条','完成率 '+pct(done/total),sparkline([10,24,38,52,61,68,72],'#12a150'))}
    ${kpi('批量吞吐','12,480','Tokens/s','闲时算力贡献','')}
    ${kpi('单位成本','¥0.41','/百万Token','<span class="up">比在线低 71%</span>','')}
  </div>

  ${card('','任务拆分 → 队列 → 调度 → 执行 → 汇总 → 交付',`
    <div class="toolbar">
      <div class="seg"><button class="${st==='all'?'on':''}" onclick="setSub('pb-st','all')">全部</button>
        <button class="${st==='running'?'on':''}" onclick="setSub('pb-st','running')">运行中</button>
        <button class="${st==='queued'?'on':''}" onclick="setSub('pb-st','queued')">排队中</button>
        <button class="${st==='done'?'on':''}" onclick="setSub('pb-st','done')">已完成</button>
        <button class="${st==='failed'?'on':''}" onclick="setSub('pb-st','failed')">失败</button></div>
      <div class="sp"></div><span class="sub">共 ${list.length} 个任务</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>任务 ID</th><th>任务名称</th><th>租户</th><th>Token 商品</th><th>模型</th><th style="width:200px">进度</th><th class="num">总量</th><th class="num">失败</th><th>优先级</th><th>成本</th><th>状态</th><th>预计完成</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(b=>{
        const p=b.total?b.done/b.total:0;
        return `<tr>
          <td class="mono">${b.id}</td>
          <td><div class="cell-main">${b.name}</div><div class="cell-sub">${b.created}</div></td>
          <td>${b.tenant}</td><td><span class="tag ghost">${b.product.replace('百舸','')}</span></td><td>${b.model}</td>
          <td><div class="pbar"><div class="bar ${b.status==='failed'?'err':p>=1?'ok':''}"><i style="width:${p*100}%"></i></div><span>${pct(p)}</span></div></td>
          <td class="num">${fmt(b.total)}</td>
          <td class="num" style="color:${b.failed>10000?'var(--err)':'inherit'}">${fmt(b.failed)}</td>
          <td><span class="tag ${priTag(b.priority)}">${b.priority}</span></td>
          <td class="num">${b.cost}</td>
          <td>${statusTag(b.status)}</td><td class="sub">${b.eta}</td>
          <td class="act"><button class="link" onclick="batchDetail('${b.id}')">详情</button>
            ${b.status==='running'?`<button class="link danger" onclick="cancelBatch('${b.id}')">取消</button>`:''}
            ${b.status==='failed'?`<button class="link" onclick="retryBatch('${b.id}')">重试</button>`:''}
            ${b.status==='done'?`<button class="link" onclick="toast('结果文件已开始下载','ok')">下载</button>`:''}</td>
        </tr>`}).join('')}</tbody></table></div>`,'','np')}`;
};

function cancelBatch(id){
  const b=DB.batches.find(x=>x.id===id); if(!b) return;
  confirmBox('取消任务',`确定取消 <b>${b.name}</b>？已完成部分将保留，未执行部分不再执行。`,()=>{
    closeModal(); b.status='done'; b.eta='已取消'; render(); toast('任务已取消','warn');
  },'确认取消');
}
function retryBatch(id){
  const b=DB.batches.find(x=>x.id===id); if(!b) return;
  confirmBox('重试失败记录',`将重试 <b>${fmt(b.failed)}</b> 条失败记录，是否继续？`,()=>{
    closeModal(); b.status='running'; b.eta='约 40 分钟'; render(); toast('已加入重试队列','ok');
  },'开始重试');
}

function batchDetail(id){
  const b=DB.batches.find(x=>x.id===id);
  const p=b.total?b.done/b.total:0;
  openDrawer({title:b.name,sub:b.id,body:`
    <div class="kv-grid mb16">
      <div><div class="k">进度</div><div class="v">${pct(p)}</div></div>
      <div><div class="k">已完成</div><div class="v" style="font-size:15px">${fmt(b.done)}</div></div>
      <div><div class="k">失败</div><div class="v" style="font-size:15px;color:${b.failed>10000?'var(--err)':'inherit'}">${fmt(b.failed)}</div></div>
      <div><div class="k">成本</div><div class="v" style="font-size:15px">${b.cost}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">任务执行链路</span><span class="ca">${statusTag(b.status)}</span></div><div class="card-b">
      <div class="tl">
        <div class="tl-i ok"><div class="tt">任务创建</div><div class="td">${b.created} · 租户 ${b.tenant}</div></div>
        <div class="tl-i ok"><div class="tt">文件上传与校验</div><div class="td">JSONL 格式校验通过 · ${fmt(b.total)} 条记录 · 必填字段完整</div></div>
        <div class="tl-i ok"><div class="tt">Token 预估</div><div class="td">预估输入 ${fmt(b.total*1480)} Tokens · 预估输出 ${fmt(b.total*820)} Tokens</div></div>
        <div class="tl-i ok"><div class="tt">任务拆分</div><div class="td">拆分为 ${Math.ceil(b.total/5000)} 个子任务，每批 5,000 条</div></div>
        <div class="tl-i ${b.status==='queued'?'on':'ok'}"><div class="tt">进入队列</div><div class="td">优先级 ${b.priority} · 按企业等级与 SLA 排序</div></div>
        <div class="tl-i ${b.status==='queued'?'':'ok'}"><div class="tt">调度执行</div><div class="td">${b.status==='queued'?'等待资源':'调度至共享资源池 · 并发 32'}</div></div>
        <div class="tl-i ${b.status==='done'?'ok':b.status==='failed'?'err':'on'}"><div class="tt">结果汇总</div><div class="td">${b.status==='done'?'全部子任务完成':b.status==='failed'?'部分子任务失败':'汇总中…'}</div></div>
        <div class="tl-i ${b.status==='done'?'ok':''}"><div class="tt">交付与计费</div><div class="td">${b.status==='done'?'结果文件已生成，账单已入账':'待完成'}</div></div>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">子任务分布</span></div><div class="card-b">
      ${hbar([
        {k:'已完成',v:b.done,label:fmt(b.done),cls:'ok'},
        {k:'执行中',v:b.running,label:fmt(b.running)},
        {k:'失败',v:b.failed,label:fmt(b.failed),cls:'err'},
        {k:'待执行',v:Math.max(0,b.total-b.done-b.running-b.failed),label:fmt(Math.max(0,b.total-b.done-b.running-b.failed)),cls:'warn'}
      ])}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">任务配置</span></div><div class="card-b">
      <div class="dl">
        <dt>Token 商品</dt><dd>${b.product}</dd>
        <dt>模型</dt><dd>${b.model}</dd>
        <dt>优先级</dt><dd>${b.priority}</dd>
        <dt>创建时间</dt><dd>${b.created}</dd>
        <dt>预计完成</dt><dd>${b.eta}</dd>
        <dt>失败重试</dt><dd>自动重试 2 次</dd>
        <dt>断点续跑</dt><dd>支持</dd>
        <dt>文件保留</dt><dd>输入输出保留 7 天</dd>
      </div></div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>
      ${b.status==='done'?`<button class="btn pri" onclick="closeDrawer();toast('结果文件已开始下载','ok')">下载结果</button>`:''}`});
}

function openBatchModal(){
  openModal({title:'新建批量任务',w:'lg',body:`
    <div class="steps"><div class="step on"><span class="sn">1</span>上传文件</div><div class="step-line"></div>
      <div class="step"><span class="sn">2</span>校验与预估</div><div class="step-line"></div>
      <div class="step"><span class="sn">3</span>确认提交</div></div>
    <div class="form-grid">
      ${field('任务名称','<input class="inp w-full" placeholder="如 12月舆情分析">',true)}
      ${field('Token 商品','<select class="sel w-full"><option>百舸批量 Token</option><option>百舸通用 Token</option></select>',true)}
      ${field('模型','<select class="sel w-full"><option>Qwen3-14B（批量专用）</option><option>Qwen3-32B</option></select>',true)}
      ${field('输入文件','<div style="border:1.5px dashed var(--line);border-radius:8px;padding:22px;text-align:center;background:#fafbfc;cursor:pointer" onclick="toast(&quot;已选择 demo_batch_120w.jsonl&quot;,&quot;ok&quot;)"><div style="font-size:26px;opacity:.5">📄</div><div style="font-size:13px;color:var(--t2);margin-top:6px">点击选择或拖拽 JSONL 文件</div><div class="sub mt8">单文件最大 5GB · 每行一条 JSON · 必填字段 custom_id / method / body</div></div>',true)}
      ${field('请求模板','<textarea class="inp mono" rows="4">{"custom_id":"req-{{id}}","method":"POST","body":{"model":"qwen3-14b","messages":[{"role":"user","content":"{{text}}"}],"max_tokens":512}}</textarea>',true)}
      ${field('优先级','<div class="radio-row"><label><input type="radio" name="bp">高</label><label><input type="radio" name="bp" checked>中</label><label><input type="radio" name="bp">低（闲时）</label></div>',true,'低优先级任务将调度至闲时低价资源')}
      ${field('并发控制','<input class="inp w-full" type="number" value="32">',false,'单任务最大并发数')}
      ${field('失败重试','<div class="chk-row"><label><input type="checkbox" checked>自动重试 2 次</label><label><input type="checkbox" checked>支持断点续跑</label></div>')}
      ${field('完成通知','<div class="chk-row"><label><input type="checkbox" checked>站内消息</label><label><input type="checkbox" checked>邮件</label><label><input type="checkbox">Webhook</label></div>')}
    </div>
    <div class="alert info mt16"><span class="ai">ℹ️</span><div><b>预估：</b>120 万条 × 平均 1,480 输入 Token = 约 17.8 亿 Input Token，预计成本 <b>¥712</b>，预计耗时 <b>3 小时</b>（共享资源池 · 32 并发）。</div></div>`,
    okText:'提交任务',onOk:()=>{
      closeModal(); toast('正在校验文件…');
      setTimeout(()=>{
        DB.batches.unshift({id:'bat-20261212-0'+(DB.batches.length+1),name:'新建批量任务',tenant:'国信证券',product:'百舸批量 Token',model:'Qwen3-14B',total:1200000,done:0,failed:0,running:0,priority:'中',status:'queued',created:new Date().toISOString().slice(0,16).replace('T',' '),eta:'等待资源',cost:'-'});
        go('prod-batch'); toast('任务已进入队列','ok');
      },900);
    }});
}

/* ---------- 智能调度 ---------- */
PAGES['prod-route'] = () => {
  const tab=sub('prt-tab','rule');
  return `
  <div class="page-head"><div><div class="ph-t">智能调度</div>
    <div class="ph-d">三级调度机制：商品级路由 → 实例级路由 → 算力级调度。这是 Token 工厂区别于普通模型 API 聚合网关的核心能力</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('已导出调度决策日志','ok')">⬇ 导出决策日志</button>
      <button class="btn pri" onclick="openRouteModal()">＋ 新建路由规则</button></div></div>

  ${alert_('warn','<b>模型切换约束：</b>不同模型生成的 Token 不是等价商品。调度系统<b>只能在用户已购商品授权的模型范围内</b>选择，不能因为某个模型更便宜就在用户无感知的情况下替换模型。')}

  <div class="grid3 mb16">
    <div class="card"><div class="card-h"><span class="ct">① 商品级路由</span><span class="cd">决定用什么模型</span></div><div class="card-b">
      <div class="sub">根据用户已购 Token 商品，确定允许使用的模型集合。未授权模型一律排除。</div>
      <div class="hr"></div>
      <div class="dl"><dt>输入</dt><dd>订阅 / 商品 / 授权策略</dd><dt>输出</dt><dd>候选模型集合</dd><dt>耗时</dt><dd>P95 4ms</dd></div>
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">② 实例级路由</span><span class="cd">决定用哪个 Endpoint</span></div><div class="card-b">
      <div class="sub">在候选模型范围内，根据健康状态、负载、延迟、亲和性选择具体 Endpoint。</div>
      <div class="hr"></div>
      <div class="dl"><dt>输入</dt><dd>候选模型 + 实时指标</dd><dt>输出</dt><dd>目标 Endpoint</dd><dt>耗时</dt><dd>P95 6ms</dd></div>
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">③ 算力级调度</span><span class="cd">决定用哪张卡</span></div><div class="card-b">
      <div class="sub">通过百舸平台进行部署与资源调度，Token 工厂不直接管理 GPU。</div>
      <div class="hr"></div>
      <div class="dl"><dt>输入</dt><dd>部署需求 + 资源池</dd><dt>输出</dt><dd>百舸部署任务</dd><dt>耗时</dt><dd>分钟级</dd></div>
    </div></div>
  </div>

  <div class="tabs">
    <button class="${tab==='rule'?'on':''}" onclick="setSub('prt-tab','rule')">路由规则</button>
    <button class="${tab==='strategy'?'on':''}" onclick="setSub('prt-tab','strategy')">调度策略</button>
    <button class="${tab==='decision'?'on':''}" onclick="setSub('prt-tab','decision')">决策日志</button>
    <button class="${tab==='circuit'?'on':''}" onclick="setSub('prt-tab','circuit')">熔断与恢复</button>
  </div>

  ${tab==='rule'? card('','路由规则按商品维度配置，同一商品可叠加多条规则',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>规则</th><th>适用范围</th><th>调度策略</th><th>允许模型</th><th>故障转移</th><th>命中率</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.routes.map(r=>`<tr>
        <td><div class="cell-main">${r.name}</div><div class="cell-sub mono">${r.id}</div></td>
        <td>${r.scope}</td>
        <td><span class="tag ${r.strategy==='成本优先'?'ok':r.strategy==='延迟优先'?'brand':r.strategy==='指定资源池'?'info':'ghost'}">${r.strategy}</span></td>
        <td>${r.allowed}</td><td class="sub">${r.fallback}</td>
        <td class="num">${r.hit}</td>
        <td>${r.state==='on'?statusTag('success'):statusTag('off')}</td>
        <td class="act"><button class="link" onclick="openRouteModal('${r.id}')">编辑</button>
          <button class="link" onclick="r_toggle('${r.id}')">${r.state==='on'?'停用':'启用'}</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='strategy'? card('调度策略','策略决定候选 Endpoint 的排序方式，可按商品或租户维度配置',`
    <div class="grid2">
      ${[['成本优先','在符合模型质量要求的前提下选择单位成本最低的资源','适用：批量任务、离线处理、成本敏感客户','#12a150'],
         ['延迟优先','选择满足 SLA 的最低延迟实例','适用：实时对话、在线 Agent','#2f6bff'],
         ['吞吐优先','优先分配吞吐能力更高的实例','适用：大批量、高并发场景','#7a5af8'],
         ['指定资源池','强制路由至指定资源池或专属实例','适用：专属客户、数据隔离要求','#e8912a']].map(s=>`
        <div class="card"><div class="card-b">
          <div class="flex-c gap8 mb8"><span style="width:10px;height:10px;border-radius:3px;background:${s[3]}"></span><span class="cell-main">${s[0]}</span></div>
          <div class="sub">${s[1]}</div>
          <div class="hint mt8">${s[2]}</div>
        </div></div>`).join('')}
    </div>
    <div class="hr"></div>
    <div class="sub mb8">负载均衡算法</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>算法</th><th>说明</th><th>当前使用</th></tr></thead><tbody>
      <tr><td>加权轮询</td><td>按 Endpoint 权重分配请求</td><td>${statusTag('success')}</td></tr>
      <tr><td>最小负载</td><td>选择当前并发最低的实例</td><td>${statusTag('success')}</td></tr>
      <tr><td>最少连接</td><td>选择活跃连接数最少的实例</td><td>${statusTag('off')}</td></tr>
      <tr><td>一致性哈希</td><td>相同会话路由到相同实例，提升缓存命中</td><td>${statusTag('off')}</td></tr>
    </tbody></table></div>`,''):''}

  ${tab==='decision'? card('调度决策日志','记录每次请求的路由决策依据，用于问题排查与策略优化',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>时间</th><th>请求 ID</th><th>商品</th><th>候选模型</th><th>选中 Endpoint</th><th>决策依据</th><th>耗时</th><th>结果</th></tr></thead>
      <tbody>${DB.requests.slice(0,8).map(r=>`<tr>
        <td class="mono sub">${r.time}</td><td class="mono">${r.id}</td>
        <td><span class="tag ghost">${r.product.replace('百舸','')}</span></td>
        <td>${r.model}</td><td class="mono">${r.ep}</td>
        <td class="sub">${r.status==='success'?'延迟优先 · 负载 71% · 健康':'负载过高 · 已切换备用'}</td>
        <td class="num">${r.ttft==='-'?'-':r.ttft+'s'}</td>
        <td>${statusTag(r.status)}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='circuit'? card('熔断与恢复','Endpoint 异常时自动熔断并切换备用实例，健康恢复后重新加入调度',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Endpoint</th><th>熔断条件</th><th>当前状态</th><th>连续失败</th><th>熔断次数（24h）</th><th>最近熔断</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.endpoints.map(e=>`<tr>
        <td class="mono">${e.name}</td>
        <td class="sub">连续 3 次健康检查失败 或 错误率 &gt; 5%</td>
        <td>${e.status==='degraded'?statusTag('warn'):statusTag('success')}</td>
        <td class="num">${e.status==='degraded'?2:0}</td>
        <td class="num">${e.status==='degraded'?1:0}</td>
        <td class="sub">${e.status==='degraded'?'18:52':'-'}</td>
        <td class="act">${e.status==='degraded'?`<button class="link" onclick="toast('已重置熔断状态，Endpoint 重新加入调度','ok')">重置熔断</button>`:'<span class="sub">-</span>'}</td>
      </tr>`).join('')}</tbody></table></div>
    <div class="alert info mt16"><span class="ai">ℹ️</span><div><b>故障转移约束：</b>备用实例必须符合商品约束（同一商品授权的模型、同一资源池隔离级别）。跨资源池切换需要商品授权，否则直接拒绝。</div></div>`,'','np'):''}`;
};
function r_toggle(id){ const r=DB.routes.find(x=>x.id===id); r.state=r.state==='on'?'off':'on'; render(); toast(`规则「${r.name}」已${r.state==='on'?'启用':'停用'}`,r.state==='on'?'ok':'warn'); }
function openRouteModal(id){
  const r=id?DB.routes.find(x=>x.id===id):null;
  openModal({title:r?'编辑路由规则':'新建路由规则',w:'lg',body:`
    <div class="form-grid">
      ${field('规则名称','<input class="inp w-full" value="'+(r?r.name:'')+'" placeholder="如 成本优先路由">',true)}
      ${field('适用范围','<select class="sel w-full">'+DB.products.map(p=>`<option ${r&&r.scope===p.name?'selected':''}>${p.name}</option>`).join('')+'</select>',true,'规则作用于该商品的全部请求')}
      ${field('调度策略',`<div class="radio-row"><label><input type="radio" name="rs" ${!r||r.strategy==='成本优先'?'checked':''}>成本优先</label><label><input type="radio" name="rs" ${r&&r.strategy==='延迟优先'?'checked':''}>延迟优先</label><label><input type="radio" name="rs" ${r&&r.strategy==='吞吐优先'?'checked':''}>吞吐优先</label><label><input type="radio" name="rs" ${r&&r.strategy==='指定资源池'?'checked':''}>指定资源池</label></div>`,true)}
      ${field('允许模型','<div class="chk-row">'+DB.models.filter(m=>m.status==='deployed').map(m=>`<label><input type="checkbox" checked>${m.name}</label>`).join('')+'</div>',true,'仅商品授权的模型可被选中')}
      ${field('指定资源池','<select class="sel w-full"><option>不限</option>'+DB.pools.map(p=>`<option>${p.name}</option>`).join('')+'</select>')}
      ${field('故障转移','<div class="radio-row"><label><input type="radio" name="fb" checked>同商品内切换</label><label><input type="radio" name="fb">拒绝切换</label></div>',true,'跨资源池切换需商品授权')}
      ${field('熔断阈值','<input class="inp w-full" value="连续 3 次失败 / 错误率 > 5%">')}
      ${field('优先级','<input class="inp w-full" type="number" value="10">',false,'数值越大优先级越高')}
    </div>`,okText:'保存规则',onOk:()=>{closeModal();toast('路由规则已保存并生效','ok')}});
}

/* ---------- 产能管理 ---------- */
PAGES['prod-capacity'] = () => {
  const tot=DB.capacity.reduce((a,c)=>a+c.total,0), used=DB.capacity.reduce((a,c)=>a+c.used,0), res=DB.capacity.reduce((a,c)=>a+c.reserved,0);
  return `
  <div class="page-head"><div><div class="ph-t">产能管理</div>
    <div class="ph-d">产能代表平台能够提供多少推理服务，与客户额度是两件事。平台对外发布的是经过压测验证的服务能力，不是 GPU 理论算力</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('已导出产能报表','ok')">⬇ 导出报表</button>
      <button class="btn pri" onclick="openCapTestModal()">🧪 产能压测</button></div></div>

  ${alert_('warn','<b>产能 ≠ GPU 利用率：</b>GPU 利用率高不一定意味着生产效率高。需同时关注有效 Token 产出、KV Cache 命中、批处理效率与排队时长。')}

  <div class="kpi-grid mb16">
    ${kpi('总产能',fmt(tot),'Tokens/s','5 个 Endpoint','')}
    ${kpi('已占用',fmt(used),'Tokens/s','占用率 '+pct(used/tot),sparkline([62,64,66,68,69,70,71]))}
    ${kpi('已预留',fmt(res),'Tokens/s','专属客户预留','')}
    ${kpi('可售产能',fmt(tot-used-res),'Tokens/s','<span class="dn">广州实例不足</span>','')}
    ${kpi('产能预测','9,120','Tokens/s','未来 2 小时（AI 预测）','')}
  </div>

  <div class="grid2 mb16">
    <div>${card('实时产能分布','按 Endpoint',hbar(DB.capacity.map(c=>({k:`${c.model}（${c.ep}）`,v:c.used,label:`${fmt(c.used)} / ${fmt(c.total)}`,cls:c.util>0.9?'err':c.util>0.75?'warn':'ok'}))))}</div>
    <div>${card('近 24 小时产能趋势','Tokens/s',multiLineChart([
      {name:'总产能',color:'#b4bac4',data:[36000,36000,38000,40000,42000,42000,44000]},
      {name:'实际产出',color:'#2f6bff',data:[21000,18500,24000,27500,29000,26500,30100]}
    ],['00:00','04:00','08:00','12:00','16:00','20:00','现在'],{h:200}))}</div>
  </div>

  ${card('','可售产能 = 总产能 − 已占用 − 已预留',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Endpoint</th><th>模型</th><th>资源池</th><th class="num">总产能</th><th class="num">已占用</th><th class="num">已预留</th><th class="num">可售</th><th style="width:140px">利用率</th><th>TTFT</th><th>生产模式</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.capacity.map(c=>`<tr>
        <td class="mono">${c.ep}</td><td>${c.model}</td><td>${c.pool}</td>
        <td class="num">${fmt(c.total)}</td><td class="num">${fmt(c.used)}</td><td class="num">${c.reserved?fmt(c.reserved):'-'}</td>
        <td class="num"><b style="color:${c.avail<500?'var(--err)':'var(--ok)'}">${fmt(c.avail)}</b></td>
        <td><div class="pbar"><div class="bar ${c.util>0.9?'err':c.util>0.75?'warn':'ok'}"><i style="width:${c.util*100}%"></i></div><span>${pct(c.util)}</span></div></td>
        <td class="num">${c.ttft}s</td><td><span class="tag ${c.online.includes('批量')?'info':'ghost'}">${c.online}</span></td>
        <td class="act"><button class="link" onclick="capDetail('${c.ep}')">详情</button>
          <button class="link" onclick="openReserveModal('${c.ep}')">预留</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function capDetail(ep){
  const c=DB.capacity.find(x=>x.ep===ep);
  openDrawer({title:'产能详情 · '+c.ep,sub:c.model,body:`
    <div class="kv-grid mb16">
      <div><div class="k">总产能</div><div class="v" style="font-size:16px">${fmt(c.total)}</div></div>
      <div><div class="k">已占用</div><div class="v" style="font-size:16px">${fmt(c.used)}</div></div>
      <div><div class="k">已预留</div><div class="v" style="font-size:16px">${fmt(c.reserved)}</div></div>
      <div><div class="k">可售</div><div class="v" style="font-size:16px;color:var(--ok)">${fmt(c.avail)}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">产能基线构成</span><span class="cd">压测验证</span></div><div class="card-b">
      <div class="dl">
        <dt>压测并发</dt><dd>64</dd>
        <dt>输入/输出</dt><dd>2K / 1K</dd>
        <dt>量化精度</dt><dd>BF16</dd>
        <dt>批处理策略</dt><dd>Continuous Batching · max_num_seqs 256</dd>
        <dt>KV Cache</dt><dd>64GB · 命中率 34%</dd>
        <dt>实测吞吐</dt><dd>${fmt(c.total)} Tokens/s</dd>
        <dt>理论算力</dt><dd>${fmt(c.total*1.42)} Tokens/s（未采用）</dd>
      </div>
      <div class="alert warn mt12"><span class="ai">⚠️</span><div>实际吞吐受并发、输入输出长度、KV Cache、量化精度与批处理策略共同影响。对外发布的是压测验证后的<b>有效产能</b>，不是理论算力。</div></div>
    </div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">近 24 小时产能趋势</span></div><div class="card-b">
      ${multiLineChart([{name:'总产能',color:'#b4bac4',data:Array(12).fill(c.total)},{name:'实际产出',color:'#2f6bff',data:[0.62,0.58,0.66,0.71,0.75,0.7,0.68,0.74,0.79,0.82,0.77,0.8].map(x=>Math.round(c.total*x))}],
        ['02','04','06','08','10','12','14','16','18','20','22','现在'],{h:180})}
      <div class="chart-legend"><span><i style="background:#b4bac4"></i>总产能</span><span><i style="background:#2f6bff"></i>实际产出</span></div>
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">产能预留</span></div><div class="card-b">
      ${c.reserved?`<div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">🔒</div>
        <div class="li-t"><div class="t">专属客户预留</div><div class="d">国信证券 · 专属资源池 SLA 99.95%</div></div>
        <b>${fmt(c.reserved)}</b></div>`:'<div class="sub center" style="padding:12px">当前无产能预留</div>'}
    </div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn pri" onclick="closeDrawer();openReserveModal('${c.ep}')">配置预留</button>`});
}
function openReserveModal(ep){
  const c=DB.capacity.find(x=>x.ep===ep);
  openModal({title:'产能预留 · '+c.ep,w:'sm',body:`
    <div class="form-grid">
      ${field('可售产能',`<div class="stat-big">${fmt(c.avail)}<span style="font-size:13px;font-weight:400;color:var(--t3)"> Tokens/s</span></div>`)}
      ${field('预留客户','<select class="sel w-full">'+DB.tenants.filter(t=>t.status==='active').map(t=>`<option>${t.name}</option>`).join('')+'</select>',true)}
      ${field('预留量','<input class="inp w-full" type="number" value="200">',true,'单位 Tokens/s，不可超过可售产能')}
      ${field('有效期','<select class="sel w-full"><option>1 个月</option><option>3 个月</option><option>6 个月</option><option>1 年</option></select>',true)}
      ${field('释放规则','<div class="chk-row"><label><input type="checkbox" checked>订单取消后自动释放</label></div>')}
    </div>`,okText:'确认预留',onOk:()=>{closeModal();toast('产能预留已生效','ok')}});
}
function openCapTestModal(){
  openModal({title:'产能压测',w:'lg',body:`
    <div class="form-grid">
      ${field('Endpoint','<select class="sel w-full">'+DB.endpoints.map(e=>`<option>${e.name}（${e.model}）</option>`).join('')+'</select>',true)}
      ${field('并发梯度','<div class="chk-row"><label><input type="checkbox" checked>16</label><label><input type="checkbox" checked>32</label><label><input type="checkbox" checked>64</label><label><input type="checkbox" checked>128</label><label><input type="checkbox">256</label></div>',true)}
      ${field('输入长度','<select class="sel w-full"><option>512</option><option selected>2K</option><option>4K</option><option>8K</option></select>',true)}
      ${field('输出长度','<select class="sel w-full"><option>256</option><option selected>1K</option><option>2K</option></select>',true)}
      ${field('压测时长','<select class="sel w-full"><option>5 分钟</option><option selected>15 分钟</option><option>30 分钟</option></select>')}
      ${field('更新产能基线','<div class="chk-row"><label><input type="checkbox" checked>压测通过后自动更新对外产能</label></div>','false','需人工复核后生效')}
    </div>
    <div class="alert warn mt16"><span class="ai">⚠️</span><div>压测将占用该 Endpoint 全部容量，期间在线请求会被限流。建议在低峰期执行。</div></div>`,
    okText:'开始压测',onOk:()=>{closeModal();toast('压测任务已启动，预计 15 分钟')}});
}

/* ---------- 商品管理 ---------- */
PAGES['goods-list'] = () => {
  const kw=sub('gl-kw',''), cat=sub('gl-cat','all');
  const list=DB.products.filter(p=>(cat==='all'||p.cat===cat)&&(!kw||p.name.includes(kw)||p.code.includes(kw)));
  return `
  <div class="page-head"><div><div class="ph-t">Token 商品管理</div>
    <div class="ph-d">S04 商品化基础 · 把模型推理能力包装成可配置、可定价、可发布、可销售的标准化 Token 商品</div></div>
    <div class="ph-a"><button class="btn" onclick="openSkuConcept()">💡 商品模型说明</button>
      <button class="btn pri" onclick="openProductModal()">＋ 创建商品</button></div></div>

  ${alert_('info','<b>Token 商品 = 模型能力 + 服务规格 + 交付方式 + 计费规则 + 服务保障。</b>商品不等于模型：一个模型可部署多个 Endpoint，也可被多个商品引用。商品规格与价格必须版本化，历史订单可还原当时的规格与价格。')}

  <div class="kpi-grid mb16">
    ${kpi('在售商品',DB.products.filter(p=>p.status==='on').length,'个','覆盖 6 类场景','')}
    ${kpi('商品总销售额','¥5.47','百万','<span class="up">▲ 18.4%</span> 较上月',sparkline([3.2,3.6,4.1,4.4,4.8,5.1,5.47],'#12a150'))}
    ${kpi('平均毛利率','46.8','%','旗舰 52% · 批量 31%','')}
    ${kpi('可售产能',fmt(DB.capacity.reduce((a,c)=>a+c.avail,0)),'Tokens/s','受资源池限制','')}
  </div>

  ${card('','商品需绑定模型与 Endpoint，并定义规格、计量与价格',`
    <div class="toolbar">
      <input class="inp w" id="glKw" placeholder="搜索商品名称 / 编码" value="${kw}" oninput="setSubLive('gl-kw',this.value,'glKw')">
      <div class="seg"><button class="${cat==='all'?'on':''}" onclick="setSub('gl-cat','all')">全部</button>
        ${['通用','高性能','高质量','批量','Embedding','专属'].map(c=>`<button class="${cat===c?'on':''}" onclick="setSub('gl-cat','${c}')">${c}</button>`).join('')}</div>
      <div class="sp"></div><span class="sub">共 ${list.length} 个商品</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>商品</th><th>分类 / 类型</th><th>绑定模型</th><th>Endpoint</th><th>上下文</th><th>SLA</th><th>资源池</th><th class="num">输入价</th><th class="num">输出价</th><th class="num">可售产能</th><th>销售额</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(p=>`<tr>
        <td><div class="cell-main">${p.name}</div><div class="cell-sub mono">${p.code}</div></td>
        <td><span class="tag ${p.cat==='专属'?'brand':p.cat==='高质量'?'info':''}">${p.cat}</span> <span class="sub">${p.type}</span></td>
        <td>${p.model}</td>
        <td class="mono sub">${p.eps.join('<br>')}</td>
        <td>${p.ctx}</td><td>${p.sla}</td><td>${p.pool}</td>
        <td class="num">¥${p.inPrice.toFixed(2)}</td><td class="num">¥${p.outPrice.toFixed(2)}</td>
        <td class="num">${fmt(p.cap)}</td><td class="num">${p.sales}</td>
        <td>${statusTag(p.status)}</td>
        <td class="act"><button class="link" onclick="productDetail('${p.id}')">详情</button>
          <button class="link" onclick="openProductModal('${p.id}')">编辑</button>
          <button class="link" onclick="go('goods-price')">定价</button>
          <button class="link danger" onclick="offShelfProduct('${p.id}')">下架</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function offShelfProduct(id){
  const p=DB.products.find(x=>x.id===id); if(!p) return;
  confirmBox('下架商品',`确定下架 <b>${p.name}</b>？已购客户不受影响，新采购将被拒绝。`,()=>{
    closeModal(); p.status='off'; render(); toast('商品已下架','warn');
  },'确认下架');
}

function productDetail(id){
  const p=DB.products.find(x=>x.id===id);
  const orders=DB.orders.filter(o=>o.product===p.name);
  openDrawer({title:p.name,sub:p.code,body:`
    <div class="kv-grid mb16">
      <div><div class="k">输入价</div><div class="v">¥${p.inPrice.toFixed(2)}</div></div>
      <div><div class="k">输出价</div><div class="v">¥${p.outPrice.toFixed(2)}</div></div>
      <div><div class="k">缓存价</div><div class="v">¥${p.cachedPrice.toFixed(2)}</div></div>
      <div><div class="k">可售产能</div><div class="v" style="font-size:15px">${fmt(p.cap)}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">商品规格</span><span class="ca">${statusTag(p.status)}</span></div><div class="card-b">
      <div class="dl">
        <dt>商品编码</dt><dd class="mono">${p.code}</dd>
        <dt>分类 / 类型</dt><dd>${p.cat} / ${p.type}</dd>
        <dt>绑定模型</dt><dd>${p.model} · ${p.ver}</dd>
        <dt>绑定 Endpoint</dt><dd class="mono">${p.eps.join('<br>')}</dd>
        <dt>上下文长度</dt><dd>${p.ctx}</dd>
        <dt>最大输出</dt><dd>${p.maxOut}</dd>
        <dt>服务等级</dt><dd>${p.sla}</dd>
        <dt>资源池</dt><dd>${p.pool}</dd>
        <dt>供应商</dt><dd>${p.supplier}</dd>
        <dt>能力标签</dt><dd><div class="pill-row">${p.specs.map(s=>`<span class="tag">${s}</span>`).join('')}</div></dd>
        <dt>商品描述</dt><dd>${p.desc}</dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">计量规格</span><span class="cd">不同计量项独立定价</span></div><div class="card-b">
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>计量项</th><th>单价（每百万）</th><th>说明</th></tr></thead><tbody>
        <tr><td>Input Tokens</td><td class="num">¥${p.inPrice.toFixed(2)}</td><td class="sub">请求输入部分</td></tr>
        <tr><td>Output Tokens</td><td class="num">¥${p.outPrice.toFixed(2)}</td><td class="sub">模型生成部分</td></tr>
        <tr><td>Cached Tokens</td><td class="num">¥${p.cachedPrice.toFixed(2)}</td><td class="sub">缓存命中部分，优惠计价</td></tr>
        <tr><td>Reasoning Tokens</td><td class="num">¥${(p.outPrice*1.5).toFixed(2)}</td><td class="sub">模型支持时计量</td></tr>
      </tbody></table></div>
      <div class="hint mt8">向量 Token、输入 Token、输出 Token 使用不同计量与定价规则，不能简单混成一个统一价格。</div>
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">关联订单</span><span class="cd">${orders.length} 笔</span></div><div class="card-b np">
      ${orders.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>订单号</th><th>租户</th><th>金额</th><th>状态</th></tr></thead>
      <tbody>${orders.map(o=>`<tr><td class="mono">${o.id}</td><td>${o.tenant}</td><td class="num">${o.price}</td><td>${statusTag(o.status)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="sub center" style="padding:16px">暂无订单</div>'}</div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn" onclick="closeDrawer();go('ent-market')">在商品市场中查看</button><button class="btn pri" onclick="closeDrawer();openProductModal('${p.id}')">编辑商品</button>`});
}

function openProductModal(id){
  const p=id?DB.products.find(x=>x.id===id):null;
  openModal({title:p?'编辑商品':'创建 Token 商品',w:'xl',body:`
    <div class="tabs" style="margin-bottom:14px">
      <button class="on" onclick="switchProdTab(this,'pt1')">基础信息</button>
      <button onclick="switchProdTab(this,'pt2')">规格与绑定</button>
      <button onclick="switchProdTab(this,'pt3')">计量与定价</button>
      <button onclick="switchProdTab(this,'pt4')">服务保障</button>
    </div>
    <div id="pt1" class="prod-tab">
      <div class="form-grid">
        ${field('商品名称','<input class="inp w-full" value="'+(p?p.name:'')+'" placeholder="如 百舸通用 Token">',true)}
        ${field('商品编码','<input class="inp w-full mono" value="'+(p?p.code:'')+'" placeholder="baige-general">',true,'对外模型标识，客户调用时使用')}
        ${field('商品分类','<select class="sel w-full">'+['通用','高性能','高质量','批量','Embedding','专属'].map(c=>`<option ${p&&p.cat===c?'selected':''}>${c}</option>`).join('')+'</select>',true)}
        ${field('交付方式',`<div class="radio-row"><label><input type="radio" name="pt" ${!p||p.type==='在线推理'?'checked':''}>在线推理</label><label><input type="radio" name="pt" ${p&&p.type==='批量推理'?'checked':''}>批量推理</label><label><input type="radio" name="pt" ${p&&p.type==='专属服务'?'checked':''}>专属服务</label></div>`,true)}
        ${field('供应商','<select class="sel w-full"><option>百舸自营</option><option>合作供应商</option></select>',true,'一期仅自营，架构预留第三方')}
        ${field('商品描述','<textarea class="inp" rows="3">'+(p?p.desc:'')+'</textarea>',true)}
        ${field('能力标签','<input class="inp w-full" value="'+(p?p.specs.join(', '):'')+'" placeholder="通用, 中文, 流式">')}
      </div>
    </div>
    <div id="pt2" class="prod-tab hide">
      <div class="form-grid">
        ${field('绑定模型','<select class="sel w-full">'+DB.models.filter(m=>m.status==='deployed').map(m=>`<option ${p&&p.model.includes(m.name)?'selected':''}>${m.name} · ${m.ver}</option>`).join('')+'</select>',true,'一个模型可被多个商品引用')}
        ${field('绑定 Endpoint','<div class="chk-row">'+DB.endpoints.map(e=>`<label><input type="checkbox" ${p&&p.eps.includes(e.id)?'checked':''}>${e.name}</label>`).join('')+'</div>',true,'可绑定多个 Endpoint 实现负载均衡与故障转移')}
        ${field('上下文长度','<input class="inp w-full" value="'+(p?p.ctx:'128K')+'">',true)}
        ${field('最大输出','<input class="inp w-full" value="'+(p?p.maxOut:'8K')+'">',true)}
        ${field('资源池','<select class="sel w-full">'+DB.pools.map(x=>`<option ${p&&p.pool===x.name?'selected':''}>${x.name}</option>`).join('')+'</select>',true,'决定隔离级别与故障转移范围')}
        ${field('可售产能','<input class="inp w-full" type="number" value="'+(p?p.cap:2000)+'">',true,'单位 Tokens/s，不得超过压测验证产能')}
        ${field('商品版本','<input class="inp w-full" value="v1.0">',true,'规格变更必须产生新版本')}
      </div>
    </div>
    <div id="pt3" class="prod-tab hide">
      <div class="form-grid">
        ${field('Input 单价','<input class="inp w-full" type="number" step="0.01" value="'+(p?p.inPrice:1.2)+'">',true,'元 / 百万 Token')}
        ${field('Output 单价','<input class="inp w-full" type="number" step="0.01" value="'+(p?p.outPrice:3.6)+'">',true,'元 / 百万 Token')}
        ${field('Cached 单价','<input class="inp w-full" type="number" step="0.01" value="'+(p?p.cachedPrice:0.3)+'">',false,'缓存命中部分优惠计价')}
        ${field('Reasoning 单价','<input class="inp w-full" type="number" step="0.01" value="5.4">',false,'模型支持时生效')}
        ${field('阶梯定价','<div class="chk-row"><label><input type="checkbox">启用阶梯价格</label></div>','false','按月用量分档降价')}
        ${field('成本参考','<div class="kv-grid"><div><div class="k">单位生产成本</div><div class="v" style="font-size:15px">¥0.86</div></div><div><div class="k">预估毛利率</div><div class="v" style="font-size:15px;color:var(--ok)">52.4%</div></div></div>')}
        ${field('价格审批','<div class="chk-row"><label><input type="checkbox" checked>价格调整需审批</label></div>')}
      </div>
      <div class="alert warn mt16"><span class="ai">⚠️</span><div><b>价格版本化：</b>价格变更必须产生新版本并设置生效时间，历史账单必须能还原当时的商品价格与计量规则。</div></div>
    </div>
    <div id="pt4" class="prod-tab hide">
      <div class="form-grid">
        ${field('SLA 等级','<select class="sel w-full"><option>99.95%</option><option>99.9%</option><option>99.5%</option></select>',true)}
        ${field('可用性承诺','<input class="inp w-full" value="月度可用性 ≥ 99.9%，不足按合同补偿">')}
        ${field('TTFT 承诺','<input class="inp w-full" value="P95 ≤ 0.8 秒">')}
        ${field('故障响应','<select class="sel w-full"><option>7×24 · 15 分钟响应</option><option>5×8 · 2 小时响应</option></select>')}
        ${field('数据隔离','<div class="radio-row"><label><input type="radio" name="di" checked>共享服务</label><label><input type="radio" name="di">资源隔离</label><label><input type="radio" name="di">专属部署</label></div>',true)}
        ${field('数据留存','<div class="chk-row"><label><input type="checkbox">留存请求正文</label><label><input type="checkbox" checked>仅留存计量元数据</label></div>','false','政企客户默认不留存请求正文')}
        ${field('上架审核','<div class="chk-row"><label><input type="checkbox" checked>商品信息审核</label><label><input type="checkbox" checked>计量规则审核</label><label><input type="checkbox" checked>价格审核</label><label><input type="checkbox" checked>SLA 审核</label></div>')}
      </div>
    </div>`,
    okText:p?'保存变更':'创建并提交审核',onOk:()=>{closeModal();toast(p?'商品已保存，生成新版本 v1.1':'商品已创建，已提交审核','ok')}});
}
function switchProdTab(btn,id){
  document.querySelectorAll('.prod-tab').forEach(e=>e.classList.add('hide'));
  document.getElementById(id).classList.remove('hide');
  btn.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
}
function openSkuConcept(){
  openModal({title:'Token 商品模型',w:'lg',body:`
    <div class="sub mb12">Token 本身不是完全同质的商品：7B 模型生成的 Token 与旗舰推理模型生成的 Token 在能力、质量、成本与体验上存在差异。</div>
    <div class="code" style="font-size:13px;text-align:center;padding:20px">Token 商品 = <span class="k">模型能力</span> + <span class="s">服务规格</span> + <span class="n">交付方式</span> + <span class="k">计费规则</span> + <span class="s">服务保障</span></div>
    <div class="hr"></div>
    <div class="sub mb8">六类标准商品</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>商品类型</th><th>典型应用</th><th>商品特点</th></tr></thead><tbody>
      <tr><td class="cell-main">通用 Token</td><td>企业办公、文本生成</td><td>低成本、通用能力</td></tr>
      <tr><td class="cell-main">高性能 Token</td><td>实时问答、在线 Agent</td><td>低延迟、高吞吐</td></tr>
      <tr><td class="cell-main">高质量 Token</td><td>复杂分析、代码生成</td><td>高能力模型</td></tr>
      <tr><td class="cell-main">推理 Token</td><td>复杂推理、决策辅助</td><td>特定推理能力</td></tr>
      <tr><td class="cell-main">向量 Token</td><td>企业知识库、RAG</td><td>Embedding 服务</td></tr>
      <tr><td class="cell-main">专属 Token</td><td>政企私有化场景</td><td>专属资源、专属服务</td></tr>
    </tbody></table></div>
    <div class="alert warn mt16"><span class="ai">⚠️</span><div>平台销售的不是一批预先生成、可任意转移的字符串 Token，而是<b>未来推理服务的调用额度与交付承诺</b>。批量生成场景才是任务完成后交付具体生成内容。避免把 Token 计量单位与金融化交易资产混淆。</div></div>`,
    footer:`<button class="btn pri" onclick="closeModal()">知道了</button>`});
}

/* ---------- 定价管理 ---------- */
PAGES['goods-price'] = () => {
  const tab=sub('gp-tab','current');
  return `
  <div class="page-head"><div><div class="ph-t">定价管理</div>
    <div class="ph-d">价格变更必须产生新版本并记录生效时间；历史账单必须能还原当时的商品价格与计量规则</div></div>
    <div class="ph-a"><button class="btn" onclick="openCostModal()">📊 成本测算</button>
      <button class="btn pri" onclick="openPriceModal()">＋ 调整价格</button></div></div>

  ${alert_('info','<b>定价三要素：</b>① 不同计量项（Input / Output / Cached / Reasoning）独立定价；② 支持阶梯价、客户合同价、套餐价；③ 价格调整需审批并产生新版本。')}

  <div class="tabs">
    <button class="${tab==='current'?'on':''}" onclick="setSub('gp-tab','current')">当前价格</button>
    <button class="${tab==='tier'?'on':''}" onclick="setSub('gp-tab','tier')">阶梯价格</button>
    <button class="${tab==='contract'?'on':''}" onclick="setSub('gp-tab','contract')">客户合同价</button>
    <button class="${tab==='history'?'on':''}" onclick="setSub('gp-tab','history')">价格历史</button>
    <button class="${tab==='margin'?'on':''}" onclick="setSub('gp-tab','margin')">毛利分析</button>
  </div>

  ${tab==='current'? card('','元 / 百万 Token',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>商品</th><th class="num">Input</th><th class="num">Output</th><th class="num">Cached</th><th class="num">Reasoning</th><th class="num">单位成本</th><th class="num">毛利率</th><th>价格版本</th><th>生效时间</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.products.map(p=>{
        const cost=p.inPrice*0.45, margin=(p.inPrice-cost)/p.inPrice;
        return `<tr>
          <td><div class="cell-main">${p.name}</div><div class="cell-sub mono">${p.code}</div></td>
          <td class="num">¥${p.inPrice.toFixed(2)}</td><td class="num">¥${p.outPrice.toFixed(2)}</td>
          <td class="num">¥${p.cachedPrice.toFixed(2)}</td><td class="num">¥${(p.outPrice*1.5).toFixed(2)}</td>
          <td class="num sub">¥${cost.toFixed(2)}</td>
          <td class="num"><span style="color:${margin>0.45?'var(--ok)':'var(--warn)'}">${pct(margin)}</span></td>
          <td class="mono">v1.${DB.products.indexOf(p)%3}</td><td class="sub">2026-11-01</td>
          <td class="act"><button class="link" onclick="openPriceModal('${p.id}')">调价</button><button class="link" onclick="setSub('gp-tab','history')">历史</button></td>
        </tr>`}).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='tier'? card('阶梯价格','按周期用量分档降价，鼓励大用量客户',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>商品</th><th>档位</th><th>月用量区间</th><th class="num">Input 单价</th><th class="num">Output 单价</th><th>折扣</th><th class="act">操作</th></tr></thead>
      <tbody>
        ${[['百舸通用 Token','T1','0 ~ 1 亿','¥1.20','¥3.60','-','ok'],
           ['百舸通用 Token','T2','1 亿 ~ 10 亿','¥1.08','¥3.24','9 折','ok'],
           ['百舸通用 Token','T3','10 亿以上','¥0.96','¥2.88','8 折','ok'],
           ['百舸批量 Token','T1','0 ~ 5 亿','¥0.40','¥1.20','-','ok'],
           ['百舸批量 Token','T2','5 亿以上','¥0.34','¥1.02','8.5 折','ok'],
           ['百舸旗舰推理 Token','T1','0 ~ 5,000 万','¥4.00','¥12.00','-','ok'],
           ['百舸旗舰推理 Token','T2','5,000 万以上','¥3.60','¥10.80','9 折','ok']
          ].map(r=>`<tr><td class="cell-main">${r[0]}</td><td><span class="tag brand">${r[1]}</span></td><td>${r[2]}</td>
            <td class="num">${r[3]}</td><td class="num">${r[4]}</td><td>${r[5]}</td><td>${statusTag(r[6])}</td>
            <td class="act"><button class="link" onclick="openPriceModal()">编辑</button></td></tr>`).join('')}
      </tbody></table></div>`,'','np'):''}

  ${tab==='contract'? card('客户合同价','战略客户与 KA 客户可签订独立合同价',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>客户</th><th>商品</th><th class="num">合同 Input 价</th><th class="num">标准价</th><th>折扣</th><th>合同编号</th><th>有效期</th><th class="act">操作</th></tr></thead>
      <tbody>
        <tr><td class="cell-main">国信证券</td><td>百舸专属 Token</td><td class="num">¥3.20</td><td class="num sub">¥4.00</td><td><span class="tag ok">8 折</span></td><td class="mono">HT-2026-GX-001</td><td>2026-12-01 ~ 2027-12-01</td><td class="act"><button class="link" onclick="openPriceModal()">编辑</button></td></tr>
        <tr><td class="cell-main">招商银行</td><td>百舸通用 Token</td><td class="num">¥1.02</td><td class="num sub">¥1.20</td><td><span class="tag ok">8.5 折</span></td><td class="mono">HT-2026-CMB-012</td><td>2026-10-01 ~ 2027-10-01</td><td class="act"><button class="link" onclick="openPriceModal()">编辑</button></td></tr>
        <tr><td class="cell-main">国家电网</td><td>百舸通用 Token</td><td class="num">¥1.08</td><td class="num sub">¥1.20</td><td><span class="tag ok">9 折</span></td><td class="mono">HT-2026-SGCC-004</td><td>2026-10-01 ~ 2027-10-01</td><td class="act"><button class="link" onclick="openPriceModal()">编辑</button></td></tr>
      </tbody></table></div>`,'','np'):''}

  ${tab==='history'? card('价格历史','每次调价产生新版本，历史账单可还原当时价格',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>版本</th><th>商品</th><th class="num">Input</th><th class="num">Output</th><th>生效时间</th><th>失效时间</th><th>变更人</th><th>审批</th><th>变更原因</th></tr></thead>
      <tbody>
        <tr><td class="mono">v1.2</td><td>百舸通用 Token</td><td class="num">¥1.20</td><td class="num">¥3.60</td><td>2026-11-01</td><td>长期</td><td>运营-王芳</td><td>${statusTag('success')}</td><td class="sub">季度调价</td></tr>
        <tr><td class="mono">v1.1</td><td>百舸通用 Token</td><td class="num">¥1.35</td><td class="num">¥4.05</td><td>2026-08-01</td><td>2026-10-31</td><td>运营-王芳</td><td>${statusTag('success')}</td><td class="sub">成本下降让利</td></tr>
        <tr><td class="mono">v1.0</td><td>百舸通用 Token</td><td class="num">¥1.50</td><td class="num">¥4.50</td><td>2026-05-01</td><td>2026-07-31</td><td>运营-李强</td><td>${statusTag('success')}</td><td class="sub">首次定价</td></tr>
        <tr><td class="mono">v1.1</td><td>百舸批量 Token</td><td class="num">¥0.40</td><td class="num">¥1.20</td><td>2026-10-01</td><td>长期</td><td>运营-王芳</td><td>${statusTag('success')}</td><td class="sub">闲时资源降价</td></tr>
        <tr><td class="mono">v1.0</td><td>百舸批量 Token</td><td class="num">¥0.55</td><td class="num">¥1.65</td><td>2026-06-01</td><td>2026-09-30</td><td>运营-李强</td><td>${statusTag('success')}</td><td class="sub">首次定价</td></tr>
        <tr style="background:#fffbf0"><td class="mono">v1.3</td><td>百舸旗舰推理 Token</td><td class="num">¥4.20</td><td class="num">¥12.60</td><td>2027-01-01</td><td>-</td><td>运营-王芳</td><td>${statusTag('review')}</td><td class="sub">待审批 · GPU 成本上涨</td></tr>
      </tbody></table></div>`,'','np'):''}

  ${tab==='margin'? card('毛利分析','单位成本 = GPU 成本 + 电力 + 存储 + 网络 + 运维，按模型/实例/资源池/商品/客户分摊',`
    <div class="grid2 mb16">
      <div>
        <div class="sub mb8">各商品毛利率</div>
        ${hbar([
          {k:'百舸旗舰推理 Token',v:52.4,label:'52.4%',cls:'ok'},
          {k:'百舸高性能 Token',v:48.2,label:'48.2%'},
          {k:'百舸通用 Token',v:46.1,label:'46.1%'},
          {k:'百舸向量 Token',v:41.0,label:'41.0%'},
          {k:'百舸批量 Token',v:31.2,label:'31.2%',cls:'warn'},
          {k:'百舸专属 Token · 国信证券',v:38.6,label:'38.6%'}
        ])}
      </div>
      <div>
        <div class="sub mb8">成本构成（百舸通用 Token）</div>
        ${donut([{v:58,c:'#2f6bff'},{v:26,c:'#e8912a'},{v:9,c:'#12a150'},{v:7,c:'#7a5af8'}],{size:150,center:'¥0.86',sub:'单位成本'})}
        <div class="chart-legend"><span><i style="background:#2f6bff"></i>算力折旧 58%</span><span><i style="background:#e8912a"></i>电力 26%</span><span><i style="background:#12a150"></i>网络存储 9%</span><span><i style="background:#7a5af8"></i>运维 7%</span></div>
      </div>
    </div>
    <div class="alert info"><span class="ai">ℹ️</span><div><b>成本模型：</b>C_total = C_compute + C_electricity + C_storage + C_network + C_operation + C_other。成本应按模型、部署实例、资源池、商品、客户等维度分摊，支持分摊规则与成本版本追溯。</div></div>`,''):''}`;
};

function openPriceModal(id){
  const p=id?DB.products.find(x=>x.id===id):DB.products[1];
  openModal({title:'调整价格 · '+p.name,w:'lg',body:`
    <div class="kv-grid mb16">
      <div><div class="k">当前 Input</div><div class="v" style="font-size:16px">¥${p.inPrice.toFixed(2)}</div></div>
      <div><div class="k">当前 Output</div><div class="v" style="font-size:16px">¥${p.outPrice.toFixed(2)}</div></div>
      <div><div class="k">单位成本</div><div class="v" style="font-size:16px">¥${(p.inPrice*0.45).toFixed(2)}</div></div>
    </div>
    <div class="form-grid">
      ${field('Input 单价','<input class="inp w-full" type="number" step="0.01" id="npIn" value="'+p.inPrice+'" oninput="calcMargin()">',true,'元 / 百万 Token')}
      ${field('Output 单价','<input class="inp w-full" type="number" step="0.01" id="npOut" value="'+p.outPrice+'">',true)}
      ${field('Cached 单价','<input class="inp w-full" type="number" step="0.01" value="'+p.cachedPrice+'">')}
      ${field('生效时间','<input class="inp w-full" type="datetime-local" value="2027-01-01T00:00">',true,'到点自动切换价格版本')}
      ${field('变更原因','<textarea class="inp" rows="2" placeholder="如 GPU 成本上涨 / 季度促销">季度调价</textarea>',true,'将记录在价格历史中')}
      ${field('影响评估','<div class="kv-grid"><div><div class="k">新毛利率</div><div class="v" style="font-size:16px" id="npMargin">-</div></div><div><div class="k">受影响客户</div><div class="v" style="font-size:16px">4 家</div></div><div><div class="k">在途订单</div><div class="v" style="font-size:16px">6 笔</div></div></div>')}
      ${field('审批人','<select class="sel w-full"><option>运营负责人</option><option>财务负责人</option></select>',true)}
    </div>
    <div class="alert warn mt16"><span class="ai">⚠️</span><div>调价将产生新价格版本 v1.3。<b>已生效订单与历史账单不受影响</b>，仍按当时价格版本计费。</div></div>`,
    okText:'提交审批',onOk:()=>{closeModal();toast('调价申请已提交，等待审批','ok')}});
  setTimeout(calcMargin,50);
}
function calcMargin(){
  const el=document.getElementById('npIn'); if(!el) return;
  const v=parseFloat(el.value)||0, cost=v*0.45;
  const m=document.getElementById('npMargin');
  if(m){ const mg=(v-cost)/v*100; m.textContent=mg.toFixed(1)+'%'; m.style.color=mg>45?'var(--ok)':mg>25?'var(--warn)':'var(--err)'; }
}
function openCostModal(){
  openModal({title:'单位成本测算',w:'lg',body:`
    <div class="form-grid">
      ${field('模型','<select class="sel w-full">'+DB.models.filter(m=>m.status==='deployed').map(m=>`<option>${m.name}</option>`).join('')+'</select>',true)}
      ${field('GPU 规格','<select class="sel w-full"><option>H20 ×8</option><option>A800 ×8</option></select>',true)}
      ${field('GPU 小时成本','<input class="inp w-full" type="number" value="342.4">',true,'元 / 小时（含折旧、电力、运维分摊）')}
      ${field('实测吞吐','<input class="inp w-full" type="number" value="3334">',true,'Tokens/s（压测验证值）')}
      ${field('输入输出比','<input class="inp w-full" value="1 : 0.35">',true,'影响综合单位成本')}
      ${field('利用率','<input class="inp w-full" value="70%">',true,'实际运行利用率')}
    </div>
    <div class="hr"></div>
    <div class="kv-grid">
      <div><div class="k">每小时产出</div><div class="v" style="font-size:15px">12,002,400</div></div>
      <div><div class="k">综合单位成本</div><div class="v" style="font-size:15px">¥0.86</div></div>
      <div><div class="k">建议 Input 价</div><div class="v" style="font-size:15px;color:var(--ok)">¥1.20</div></div>
      <div><div class="k">建议 Output 价</div><div class="v" style="font-size:15px;color:var(--ok)">¥3.60</div></div>
    </div>
    <div class="hint mt12">测算公式：单位成本 = GPU 小时成本 ÷ (吞吐 × 3600 × 利用率)。建议售价按目标毛利率 45%~55% 倒推。</div>`,
    okText:'应用到定价',onOk:()=>{closeModal();toast('测算结果已填入定价表单','ok')}});
}

/* ---------- 套餐管理 ---------- */
PAGES['goods-package'] = () => {
  return `
  <div class="page-head"><div><div class="ph-t">套餐管理</div>
    <div class="ph-d">预购 Token 额度套餐，支持多套餐并存、额度优先级、过期处理与续费升级</div></div>
    <div class="ph-a"><button class="btn pri" onclick="openPackageModal()">＋ 创建套餐</button></div></div>

  ${alert_('info','<b>额度与金额是两种资产：</b>Token 额度代表可消费的服务量，账户金额代表可支付的钱。两者必须分账管理，不能混为一谈。')}

  <div class="kpi-grid mb16">
    ${kpi('在售套餐',DB.packages.length,'个','','')}
    ${kpi('累计销售','¥6.42','百万','791 笔订单','')}
    ${kpi('套餐消耗率','78.4','%','平均剩余 21.6%',sparkline([62,66,70,72,75,77,78]))}
    ${kpi('续费率','64.2','%','<span class="up">▲ 3.1%</span>','')}
  </div>

  ${card('','套餐绑定商品与额度，采购后自动开通订阅',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>套餐</th><th>关联商品</th><th>额度</th><th>价格</th><th>有效期</th><th>适用范围</th><th class="num">库存</th><th class="num">已售</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.packages.map(p=>`<tr>
        <td><div class="cell-main">${p.name}</div><div class="cell-sub mono">${p.id}</div></td>
        <td>${p.product}</td><td><b>${p.amount}</b></td><td class="num">${p.price}</td><td>${p.valid}</td><td class="sub">${p.quota}</td>
        <td class="num">${p.stock}</td><td class="num">${p.sold}</td>
        <td>${statusTag('success')}</td>
        <td class="act"><button class="link" onclick="openPackageModal('${p.id}')">编辑</button>
          <button class="link" onclick="go('ent-market')">在市场中查看</button>
          <button class="link danger" onclick="confirmBox('停售套餐','确定停售 <b>${p.name}</b>？已购客户不受影响。',()=>{closeModal();toast('套餐已停售','warn')},'确认停售')">停售</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}

  <div class="grid2 mt16">
    ${card('套餐规则','多套餐并存与额度扣减规则',`
      <div class="dl">
        <dt>额度优先级</dt><dd>先到期先扣减；同到期日按购买时间先后</dd>
        <dt>多套餐并存</dt><dd>支持，同一商品可叠加多个套餐</dd>
        <dt>过期处理</dt><dd>到期前 7 天预警，到期后额度清零不可恢复</dd>
        <dt>套餐升级</dt><dd>补差价升级，剩余额度按比例折算</dd>
        <dt>套餐降级</dt><dd>当前周期结束后生效</dd>
        <dt>额度冻结</dt><dd>订单取消或失败后自动释放</dd>
      </div>`)}
    ${card('额度扣减流程','计量驱动的额度消耗',`
      <div class="code" style="font-size:12px">推理请求完成
   ↓
计量中心记录 TokenUsage（幂等键 = Request ID）
   ↓
匹配商品价格版本 → 计算计费明细
   ↓
按优先级选择可用套餐
   ↓
扣减额度 / 扣减账户余额
   ↓
写入账户流水（可追溯）
   ↓
额度低于阈值 → 触发预警</div>`)}
  </div>`;
};

function openPackageModal(id){
  const p=id?DB.packages.find(x=>x.id===id):null;
  openModal({title:p?'编辑套餐':'创建套餐',w:'lg',body:`
    <div class="form-grid">
      ${field('套餐名称','<input class="inp w-full" value="'+(p?p.name:'')+'" placeholder="如 通用 Token 季度包">',true)}
      ${field('关联商品','<select class="sel w-full">'+DB.products.map(x=>`<option ${p&&p.product===x.name?'selected':''}>${x.name}</option>`).join('')+'</select>',true,'决定套餐可消费的模型范围')}
      ${field('Token 额度','<input class="inp w-full" value="'+(p?p.amount:'2 亿 Token')+'">',true)}
      ${field('套餐价格','<input class="inp w-full" value="'+(p?p.price:'¥3,800')+'">',true)}
      ${field('有效期','<select class="sel w-full"><option>30 天</option><option>90 天</option><option>180 天</option><option>365 天</option></select>',true)}
      ${field('适用范围','<div class="radio-row"><label><input type="radio" name="pq" checked>输入/输出通用</label><label><input type="radio" name="pq">仅输入</label><label><input type="radio" name="pq">仅批量任务</label></div>',true)}
      ${field('库存','<input class="inp w-full" type="number" value="'+(p?p.stock:999)+'">',true,'0 表示不限')}
      ${field('额度优先级','<select class="sel w-full"><option>先到期先扣减（推荐）</option><option>先购买先扣减</option></select>')}
      ${field('到期预警','<div class="chk-row"><label><input type="checkbox" checked>到期前 7 天预警</label><label><input type="checkbox" checked>额度不足 20% 预警</label></div>')}
      ${field('允许续费','<div class="chk-row"><label><input type="checkbox" checked>允许续费</label><label><input type="checkbox" checked>允许升级</label><label><input type="checkbox">允许降级</label></div>')}
    </div>`,okText:p?'保存':'创建套餐',onOk:()=>{closeModal();toast(p?'套餐已保存':'套餐已创建','ok')}});
}
