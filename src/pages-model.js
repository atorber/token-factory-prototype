/* ============ S01 算力接入 + S02 模型工厂 ============ */

/* ---------- 集群与资源池 ---------- */
PAGES['res-cluster'] = () => {
  const tab = sub('rc-tab','cluster');
  const total = DB.clusters.reduce((a,c)=>a+c.power,0);
  return `
  <div class="page-head"><div><div class="ph-t">集群与资源池</div>
    <div class="ph-d">S01 算力资源接入系统 · 统一发现资源底座的集群、节点与资源池（适配器模式，不重建算力管理）</div></div>
    <div class="ph-a"><button class="btn" onclick="syncResources()">🔄 同步资源</button>
      <button class="btn pri" onclick="openConnectModal()">⚙️ 平台连接配置</button></div></div>

  ${alert_('info','<b>集成说明：</b>Token 工厂不重复建设 GPU/NPU 资源管理系统。资源底座负责集群调度与容器部署，本系统通过 <b>Resource Adapter</b> 统一封装资源底座 API，向上提供资源发现、部署申请、状态同步与成本采集能力。')}

  <div class="kpi-grid mb16">
    ${kpi('接入集群',DB.clusters.length,'个','<span class="up">4 个集群在线</span>',sparkline([3,3,4,4,4,4,4],'#12a150'))}
    ${kpi('GPU 总量','160','卡','H20 ×112 · A800 ×48',sparkline([120,132,148,160,160,160,160]))}
    ${kpi('NPU 总量','48','卡','昆仑芯 ×48',sparkline([32,32,48,48,48,48,48],'#7a5af8'))}
    ${kpi('平均利用率','71.8','%','<span class="up">▲ 2.4%</span> 较上周',sparkline([62,64,68,70,69,71,72],'#e8912a'))}
    ${kpi('可调度算力','35','卡','生产资源池 22 · 专属 10 · 共享 3','')}
  </div>

  <div class="tabs">
    <button class="${tab==='cluster'?'on':''}" onclick="setSub('rc-tab','cluster')">集群列表<span class="cnt">${DB.clusters.length}</span></button>
    <button class="${tab==='pool'?'on':''}" onclick="setSub('rc-tab','pool')">资源池<span class="cnt">${DB.pools.length}</span></button>
    <button class="${tab==='adapter'?'on':''}" onclick="setSub('rc-tab','adapter')">适配器状态</button>
  </div>

  ${tab==='cluster'? card('','集群同步自资源底座',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>集群名称</th><th>地域</th><th>GPU 资源</th><th>NPU 资源</th><th>节点</th><th>资源池</th><th style="width:150px">利用率</th><th>功耗</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.clusters.map(c=>`<tr>
        <td><div class="cell-main">${c.name}</div><div class="cell-sub mono">${c.id}</div></td>
        <td>${c.region}</td><td>${c.gpu}</td><td>${c.npu}</td><td>${c.nodeCount} 台</td>
        <td><span class="tag ${c.pool.includes('专属')?'brand':c.pool.includes('共享')?'ghost':''}">${c.pool}</span></td>
        <td><div class="pbar"><div class="bar ${c.used>0.9?'err':c.used>0.75?'warn':'ok'}"><i style="width:${c.used*100}%"></i></div><span>${pct(c.used)}</span></div></td>
        <td class="num">${c.power} kW</td>
        <td>${statusTag(c.status)}</td>
        <td class="act"><button class="link" onclick="go('res-node')">节点</button><button class="link" onclick="clusterDetail('${c.id}')">详情</button></td>
      </tr>`).join('')}</tbody></table></div>`,'', 'np'):''}

  ${tab==='pool'? card('','资源池用于隔离不同等级客户的生产资源',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>资源池</th><th>类型</th><th>所属集群</th><th>总容量</th><th>已用</th><th>可用</th><th>服务对象</th><th>SLA</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.pools.map(p=>`<tr>
        <td><div class="cell-main">${p.name}</div><div class="cell-sub mono">${p.id}</div></td>
        <td><span class="tag ${p.type==='专属'?'brand':'ghost'}">${p.type}</span></td>
        <td>${p.cluster}</td><td class="num">${p.total}</td><td class="num">${p.used}</td>
        <td class="num"><b style="color:${parseInt(p.avail)<5?'var(--err)':'var(--ok)'}">${p.avail}</b></td>
        <td>${p.tenant}</td><td>${p.sla}</td>
        <td class="act"><button class="link" onclick="openPoolModal('${p.id}')">配置</button></td>
      </tr>`).join('')}</tbody></table></div>`,'', 'np'):''}

  ${tab==='adapter'? card('资源底座适配器','Resource Adapter · 统一封装资源底座不同版本 API',`
    <div class="grid2">
      <div>
        <div class="dl">
          <dt>平台地址</dt><dd class="mono">https://openapi.resource-hub.example/v2</dd>
          <dt>认证方式</dt><dd>AK/SK 签名（HMAC-SHA256）</dd>
          <dt>适配版本</dt><dd>v2.4.1（兼容 v2.2 / v2.3）</dd>
          <dt>同步方式</dt><dd>定时同步（5 分钟）+ 部署事件回调</dd>
          <dt>最近同步</dt><dd>${now()} · 成功</dd>
          <dt>连接状态</dt><dd>${statusTag('healthy')}</dd>
        </div>
      </div>
      <div>
        <div class="sub mb8">已封装接口能力</div>
        ${hbar([
          {k:'资源发现（集群/节点/资源池）',v:100,label:'8 个接口'},
          {k:'模型部署申请与状态同步',v:100,label:'6 个接口'},
          {k:'资源监控指标采集',v:80,label:'12 个指标'},
          {k:'资源释放与扩缩容',v:60,label:'4 个接口'}
        ])}
      </div>
    </div>
    <div class="hr"></div>
    <div class="sub mb8">同步任务</div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>任务</th><th>频率</th><th>上次执行</th><th>耗时</th><th>结果</th><th class="act">操作</th></tr></thead>
      <tbody>
        <tr><td>集群与节点同步</td><td>每 5 分钟</td><td>${now()}</td><td>1.2s</td><td>${statusTag('success')}</td><td class="act"><button class="link" onclick="syncResources()">立即执行</button></td></tr>
        <tr><td>GPU/NPU 指标采集</td><td>每 1 分钟</td><td>${now()}</td><td>0.8s</td><td>${statusTag('success')}</td><td class="act"><button class="link" onclick="syncResources()">立即执行</button></td></tr>
        <tr><td>部署状态同步</td><td>事件驱动</td><td>17:40:12</td><td>0.3s</td><td>${statusTag('success')}</td><td class="act"><button class="link" onclick="syncResources()">立即执行</button></td></tr>
        <tr><td>资源成本采集</td><td>每小时</td><td>19:00:00</td><td>2.4s</td><td>${statusTag('success')}</td><td class="act"><button class="link" onclick="syncResources()">立即执行</button></td></tr>
      </tbody></table></div>`,'','np'):''}`;
};

function syncResources(){ toast('正在从资源底座同步资源…'); setTimeout(()=>toast('同步完成：4 集群 / 160 GPU / 48 NPU','ok'),700); }
function openConnectModal(){
  openModal({title:'平台连接配置',w:'lg',body:`
    <div class="form-grid">
      ${field('平台地址','<input class="inp w-full" value="https://openapi.resource-hub.example/v2">',true)}
      ${field('AccessKey','<input class="inp w-full mono" value="AKIA**************8F2A">',true)}
      ${field('SecretKey','<input class="inp w-full mono" type="password" value="••••••••••••••••••••">',true,'仅加密存储，保存后不可查看')}
      ${field('适配版本','<select class="sel w-full"><option>v2.4.1（推荐）</option><option>v2.3</option><option>v2.2</option></select>',true)}
      ${field('同步频率','<select class="sel w-full"><option>每 5 分钟</option><option>每 1 分钟</option><option>每 15 分钟</option></select>')}
      ${field('超时时间','<input class="inp w-full" value="30 秒">')}
      ${field('失败重试','<div class="radio-row"><label><input type="radio" name="rt" checked>重试 3 次（指数退避）</label><label><input type="radio" name="rt">不重试</label></div>')}
    </div>`,okText:'保存并测试连接',onOk:()=>{
      closeModal(); toast('正在测试连通性…');
      setTimeout(()=>alertBox('连接测试通过','资源底座连通正常 · 鉴权成功 · API 可用<br><span class="sub">集群 4 个 · 节点 40 台 · 资源池 3 个</span>','ok'),900);
    }});
}
function openPoolModal(id){
  const p=DB.pools.find(x=>x.id===id);
  openModal({title:'资源池配置 · '+p.name,w:'lg',body:`
    <div class="form-grid">
      ${field('资源池名称','<input class="inp w-full" value="'+p.name+'">',true)}
      ${field('隔离类型','<div class="radio-row"><label><input type="radio" name="pt" '+(p.type==='共享'?'checked':'')+'>共享资源池</label><label><input type="radio" name="pt" '+(p.type==='专属'?'checked':'')+'>专属资源池</label></div>',true)}
      ${field('服务对象','<input class="inp w-full" value="'+p.tenant+'">',true)}
      ${field('SLA 等级','<select class="sel w-full"><option>99.95%</option><option>99.9%</option><option>99.5%</option></select>')}
      ${field('容量上限','<input class="inp w-full" value="'+p.total+'">',true,'超出上限时新部署将排队或拒绝')}
      ${field('预留策略','<div class="chk-row"><label><input type="checkbox" checked>为专属客户预留 20% 产能</label><label><input type="checkbox">闲时允许批量任务占用</label></div>')}
    </div>`,okText:'保存',onOk:()=>{closeModal();toast('资源池配置已保存','ok')}});
}
function clusterDetail(id){
  const c=DB.clusters.find(x=>x.id===id);
  openDrawer({title:c.name,sub:'集群详情',body:`
    <div class="kv-grid mb16">
      <div><div class="k">GPU</div><div class="v">${c.gpu}</div></div>
      <div><div class="k">NPU</div><div class="v">${c.npu}</div></div>
      <div><div class="k">节点数</div><div class="v">${c.nodeCount}</div></div>
      <div><div class="k">利用率</div><div class="v">${pct(c.used)}</div></div>
      <div><div class="k">实时功耗</div><div class="v">${c.power}<span style="font-size:12px;font-weight:400"> kW</span></div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">节点分布</span></div><div class="card-b np">
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>节点</th><th>芯片</th><th>状态</th><th>GPU 利用率</th><th>温度</th></tr></thead>
      <tbody>${DB.nodes.filter(n=>n.cluster===c.name).map(n=>`<tr><td class="mono">${n.name}</td><td>${n.chip}</td><td>${statusTag(n.status)}</td>
        <td>${pct(n.gpuUtil)}</td><td>${n.temp}℃</td></tr>`).join('')||'<tr><td colspan="5" class="center sub" style="padding:24px">该集群节点数据见「节点监控」</td></tr>'}</tbody></table></div>
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">集群成本分摊</span><span class="cd">用于 Token 单位成本核算</span></div><div class="card-b">
      ${hbar([{k:'算力折旧',v:58,label:'58%'},{k:'电力',v:26,label:'26%',cls:'warn'},{k:'网络与存储',v:9,label:'9%'},{k:'运维人力',v:7,label:'7%'}])}
      <div class="hint mt8">综合成本：<b>¥42.8 / GPU·小时</b>（H20）</div>
    </div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn pri" onclick="closeDrawer();go('res-node')">查看节点监控</button>`});
}

/* ---------- 节点监控 ---------- */
PAGES['res-node'] = () => {
  const f = sub('rn-filter','all');
  const list = f==='all'?DB.nodes:DB.nodes.filter(n=>n.status===f);
  return `
  <div class="page-head"><div><div class="ph-t">节点监控</div>
    <div class="ph-d">实时采集 GPU/NPU 利用率、显存、温度与健康状态，异常节点自动隔离</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('已导出节点监控快照','ok')">⬇ 导出快照</button></div></div>

  ${alert_('err','<b>gz-c-node-02 节点异常：</b>GPU 掉卡，已自动隔离并从调度池摘除。关联推理服务 <span class="mono">ep-qw3-14-gz</span> 已切换备用实例。')}

  <div class="kpi-grid mb16">
    ${kpi('节点总数','40','台','在线 39 · 异常 1')}
    ${kpi('GPU 平均利用率','71.8','%','<span class="up">▲ 2.4%</span>',sparkline([62,64,68,70,69,71,72],'#e8912a'))}
    ${kpi('显存平均占用','68.4','%','',sparkline([60,62,65,66,67,68,68],'#7a5af8'))}
    ${kpi('平均温度','65','℃','最高 82℃（广州集群C）','')}
    ${kpi('异常节点','1','台','<span class="dn">需处理</span>','')}
  </div>

  ${card('','每 1 分钟采集一次指标',`
    <div class="toolbar">
      <div class="seg"><button class="${f==='all'?'on':''}" onclick="setSub('rn-filter','all')">全部</button>
        <button class="${f==='busy'?'on':''}" onclick="setSub('rn-filter','busy')">占用</button>
        <button class="${f==='idle'?'on':''}" onclick="setSub('rn-filter','idle')">空闲</button>
        <button class="${f==='error'?'on':''}" onclick="setSub('rn-filter','error')">异常</button></div>
      <select class="sel"><option>全部集群</option>${DB.clusters.map(c=>`<option>${c.name}</option>`).join('')}</select>
      <div class="sp"></div><span class="sub">最近采集 ${now()}</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>节点</th><th>集群</th><th>芯片</th><th>显存</th><th>状态</th><th style="width:150px">GPU 利用率</th><th style="width:150px">显存占用</th><th>温度</th><th>承载部署</th><th>归属</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(n=>`<tr>
        <td class="mono">${n.name}</td><td>${n.cluster}</td><td>${n.chip}</td><td>${n.vram}</td>
        <td>${statusTag(n.status)}</td>
        <td><div class="pbar"><div class="bar ${n.gpuUtil>0.9?'err':n.gpuUtil>0.7?'warn':'ok'}"><i style="width:${n.gpuUtil*100}%"></i></div><span>${pct(n.gpuUtil)}</span></div></td>
        <td><div class="pbar"><div class="bar ${n.vramUtil>0.9?'err':'ok'}"><i style="width:${n.vramUtil*100}%"></i></div><span>${pct(n.vramUtil)}</span></div></td>
        <td><span style="color:${n.temp>80?'var(--err)':n.temp>70?'var(--warn)':'inherit'}">${n.temp}℃</span></td>
        <td class="mono">${n.deploy}</td><td>${n.tenant}</td>
        <td class="act"><button class="link" onclick="nodeDetail('${n.id}')">详情</button>${n.status==='error'?`<button class="link danger" onclick="confirmBox('隔离节点','确定将 <b>${n.name}</b> 从调度池摘除并重启？',()=>{closeModal();toast('节点隔离指令已下发','ok')},'确认隔离')">隔离</button>`:''}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function nodeDetail(id){
  const n=DB.nodes.find(x=>x.id===id);
  openDrawer({title:n.name,sub:n.cluster,body:`
    <div class="kv-grid mb16">
      <div><div class="k">芯片</div><div class="v" style="font-size:14px">${n.chip}</div></div>
      <div><div class="k">GPU 利用率</div><div class="v">${pct(n.gpuUtil)}</div></div>
      <div><div class="k">显存占用</div><div class="v">${pct(n.vramUtil)}</div></div>
      <div><div class="k">温度</div><div class="v">${n.temp}℃</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">近 24 小时 GPU 利用率</span></div><div class="card-b">
      ${lineChart([42,38,45,52,61,68,72,66,58,64,71,78,82,76,69,73,81,85,79,72,68,71,74,70],Array.from({length:24},(_,i)=>i+'时'),{h:180})}
    </div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">近 24 小时显存占用</span></div><div class="card-b">
      ${lineChart([50,48,52,58,62,66,70,68,60,64,69,74,78,72,66,70,76,80,75,70,66,68,71,68],Array.from({length:24},(_,i)=>i+'时'),{h:180,color:'#7a5af8'})}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">承载的推理服务</span></div><div class="card-b">
      <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">🔌</div>
        <div class="li-t"><div class="t">${n.deploy}</div><div class="d">归属：${n.tenant}</div></div>
        <button class="btn sm" onclick="closeDrawer();go('model-endpoint')">查看服务</button></div>
    </div></div>`});
}

/* ---------- 模型仓库 ---------- */
PAGES['model-list'] = () => {
  const tab=sub('ml-tab','list');
  const kw=sub('ml-kw','');
  const st=sub('ml-st','all');
  const list=DB.models.filter(m=>(st==='all'||m.status===st)&&(!kw||m.name.toLowerCase().includes(kw.toLowerCase())||m.vendor.includes(kw)));
  return `
  <div class="page-head"><div><div class="ph-t">模型仓库</div>
    <div class="ph-d">S02 模型工厂 · 统一管理模型资源、版本、授权与 Tokenizer，是 Token 工厂的上游生产系统</div></div>
    <div class="ph-a"><button class="btn" onclick="openTokenizerModal()">🔤 Tokenizer 管理</button>
      <button class="btn pri" onclick="openModelModal()">＋ 注册模型</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('模型总数',DB.models.length,'个','开源 7 · 自研 0','')}
    ${kpi('已部署',DB.models.filter(m=>m.status==='deployed').length,'个','承载 5 个推理服务','')}
    ${kpi('平均 TTFT','0.31','秒','首 Token 延迟',sparkline([0.42,0.38,0.35,0.33,0.32,0.31,0.31],'#12a150'))}
    ${kpi('平均吞吐','86.3','Tokens/s','',sparkline([70,74,78,81,83,85,86]))}
  </div>

  <div class="tabs">
    <button class="${tab==='list'?'on':''}" onclick="setSub('ml-tab','list')">模型列表<span class="cnt">${DB.models.length}</span></button>
    <button class="${tab==='tokenizer'?'on':''}" onclick="setSub('ml-tab','tokenizer')">Tokenizer 管理</button>
    <button class="${tab==='flow'?'on':''}" onclick="setSub('ml-tab','flow')">模型生命周期</button>
  </div>

  ${tab==='list'? card('','模型 ≠ 商品：一个模型可部署多个 Endpoint，也可被多个 Token 商品引用',`
    <div class="toolbar">
      <input class="inp w" id="mlKw" placeholder="搜索模型名称 / 厂商" value="${kw}" oninput="setSubLive('ml-kw',this.value,'mlKw')">
      <select class="sel" onchange="setSub('ml-st',this.value)">
        <option value="all" ${st==='all'?'selected':''}>全部状态</option>
        <option value="deployed" ${st==='deployed'?'selected':''}>已部署</option>
        <option value="verified" ${st==='verified'?'selected':''}>已验证</option>
        <option value="draft" ${st==='draft'?'selected':''}>草稿</option></select>
      <select class="sel"><option>全部模态</option><option>文本</option><option>向量</option><option>多模态</option></select>
      <div class="sp"></div><span class="sub">共 ${list.length} 个模型</span>
    </div>
    <div class="tbl-wrap" id="modelTbl"><table class="tbl">
      <thead><tr><th>模型</th><th>厂商 / 来源</th><th>架构 / 参数</th><th>上下文</th><th>精度</th><th>模态</th><th>Tokenizer</th><th>部署数</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(m=>`<tr>
        <td><div class="cell-main">${m.name}</div><div class="cell-sub">${m.ver} · ${m.license}</div></td>
        <td><div>${m.vendor}</div><div class="cell-sub">${m.source}</div></td>
        <td><div>${m.arch}</div><div class="cell-sub">${m.params}</div></td>
        <td>${m.ctx}</td><td>${m.quant}</td><td><span class="tag ${m.modal==='向量'?'info':m.modal==='多模态'?'warn':''}">${m.modal}</span></td>
        <td class="mono">${m.tokenizer}</td><td class="num">${m.deploys}</td>
        <td>${statusTag(m.status)}</td>
        <td class="act"><button class="link" onclick="modelDetail('${m.id}')">详情</button>
          ${m.status!=='draft'?`<button class="link" onclick="go('model-eval')">评测</button>`:''}
          ${m.status!=='deployed'?`<button class="link" onclick="openDeployModal('${m.id}')">部署</button>`:''}</td>
      </tr>`).join('')||'<tr><td colspan="10">'+emptyState('🔍','未找到匹配的模型','请调整筛选条件')+'</td></tr>'}</tbody></table></div>`,'','np'):''}

  ${tab==='tokenizer'? card('Tokenizer 管理中心','不同模型使用不同的 Tokenizer，不能用同一套分词规则计量所有模型的 Token',`
    <div class="alert info"><span class="ai">ℹ️</span><div>Token 计量必须以 <b>模型服务端返回的 Usage</b> 为准，Tokenizer 计算仅用于<b>预估与校验</b>。平台会定期比对两者偏差，偏差超过阈值时告警。</div></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Tokenizer</th><th>关联模型</th><th>版本</th><th>词表大小</th><th>特殊 Token</th><th>计量口径</th><th>Usage 偏差</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>
        ${[['deepseek-v3','DeepSeek-V3','v3.2','129,280','16','input+output+reasoning','0.02%','ok'],
           ['qwen3','Qwen3-72B / 32B / 14B','v3.0','151,936','24','input+output+cached','0.01%','ok'],
           ['bge','BGE-M3','v1.5','250,002','5','input only','0.00%','ok'],
           ['qwen3-vl','Qwen3-VL-72B','v1.0','151,936','32','input+image_tokens','0.48%','warn'],
           ['llama3','Llama-3.3-70B','v3.3','128,256','18','input+output','-','ghost']
          ].map(r=>`<tr><td class="mono cell-main">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td>
            <td class="mono">${r[5]}</td><td class="num" style="color:${r[7]==='warn'?'var(--warn)':'var(--ok)'}">${r[6]}</td>
            <td>${statusTag(r[7])}</td><td class="act"><button class="link" onclick="openTokenizerCalc()">Token 计算</button><button class="link" onclick="openTokenizerModal()">配置</button></td></tr>`).join('')}
      </tbody></table></div>`,'','np'):''}

  ${tab==='flow'? card('模型生命周期','从注册到下线的完整状态流转',`
    <div class="steps" style="justify-content:center;margin:24px 0">
      <div class="step done"><span class="sn">1</span>草稿</div><div class="step-line done"></div>
      <div class="step done"><span class="sn">2</span>已验证</div><div class="step-line done"></div>
      <div class="step on"><span class="sn">3</span>可部署</div><div class="step-line"></div>
      <div class="step"><span class="sn">4</span>已部署</div><div class="step-line"></div>
      <div class="step"><span class="sn">5</span>已下线</div>
    </div>
    <div class="grid3">
      <div class="card"><div class="card-b"><div class="cell-main mb8">① 草稿</div><div class="sub">模型信息已登记，尚未通过验证。<br>可编辑元数据、授权、Tokenizer 绑定。</div></div></div>
      <div class="card"><div class="card-b"><div class="cell-main mb8">② 已验证</div><div class="sub">通过基础推理能力验证与 Tokenizer 兼容性验证，模型文件完整性校验通过。</div></div></div>
      <div class="card"><div class="card-b"><div class="cell-main mb8">③ 可部署 → ④ 已部署</div><div class="sub">通过评测准入门槛后可部署。部署成功并发布 Endpoint 后进入已部署状态。</div></div></div>
    </div>`,''):''}`;
};

function filterModels(){ render(); }
function modelDetail(id){
  const m=DB.models.find(x=>x.id===id);
  const deps=DB.deployments.filter(d=>d.model===m.name);
  const eps=DB.endpoints.filter(e=>e.model===m.name);
  const prods=DB.products.filter(p=>p.model.includes(m.name));
  openDrawer({title:m.name,sub:m.ver+' · '+m.vendor,body:`
    <div class="kv-grid mb16">
      <div><div class="k">架构</div><div class="v" style="font-size:15px">${m.arch}</div></div>
      <div><div class="k">参数规模</div><div class="v" style="font-size:15px">${m.params}</div></div>
      <div><div class="k">上下文</div><div class="v" style="font-size:15px">${m.ctx}</div></div>
      <div><div class="k">精度</div><div class="v" style="font-size:15px">${m.quant}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">基础信息</span></div><div class="card-b">
      <div class="dl">
        <dt>模型 ID</dt><dd class="mono">${m.id}</dd>
        <dt>来源</dt><dd>${m.source} · ${m.vendor}</dd>
        <dt>授权协议</dt><dd>${m.license}</dd>
        <dt>模态</dt><dd>${m.modal}</dd>
        <dt>Tokenizer</dt><dd class="mono">${m.tokenizer}</dd>
        <dt>能力标签</dt><dd><div class="pill-row">${m.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div></dd>
        <dt>状态</dt><dd>${statusTag(m.status)}</dd>
      </div></div></div>
    ${m.eval?`<div class="card mb16"><div class="card-h"><span class="ct">最新评测</span><span class="ca"><button class="link" onclick="closeDrawer();go('model-eval')">查看全部</button></span></div><div class="card-b">
      <div class="kv-grid"><div><div class="k">TTFT</div><div class="v">${m.eval.ttft}<span style="font-size:12px;font-weight:400"> s</span></div></div>
      <div><div class="k">吞吐</div><div class="v">${m.eval.tps}<span style="font-size:12px;font-weight:400"> tok/s</span></div></div>
      <div><div class="k">质量分</div><div class="v">${m.eval.score}</div></div></div></div></div>`:''}
    <div class="card mb16"><div class="card-h"><span class="ct">部署实例</span><span class="cd">${deps.length} 个</span></div><div class="card-b np">
      ${deps.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>部署</th><th>集群</th><th>规格</th><th>副本</th><th>状态</th></tr></thead>
      <tbody>${deps.map(d=>`<tr><td class="mono">${d.id}</td><td>${d.cluster}</td><td>${d.gpu}</td><td class="num">${d.replicas}</td><td>${statusTag(d.status)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="sub center" style="padding:20px">暂无部署实例</div>'}</div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">推理 Endpoint</span><span class="cd">${eps.length} 个</span></div><div class="card-b np">
      ${eps.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Endpoint</th><th>协议</th><th>状态</th><th>已发布</th></tr></thead>
      <tbody>${eps.map(e=>`<tr><td class="mono">${e.id}</td><td>${e.protocol}</td><td>${statusTag(e.status)}</td><td>${e.published?'<span class="tag ok">已发布</span>':'<span class="tag ghost">未发布</span>'}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="sub center" style="padding:20px">暂无 Endpoint</div>'}</div></div>
    <div class="card"><div class="card-h"><span class="ct">引用该模型的 Token 商品</span><span class="cd">${prods.length} 个</span></div><div class="card-b">
      ${prods.length?prods.map(p=>`<div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">🏷️</div>
        <div class="li-t"><div class="t">${p.name}</div><div class="d">${p.code} · ¥${p.inPrice} / ¥${p.outPrice} 每百万 Token</div></div>
        <button class="btn sm" onclick="closeDrawer();go('goods-list')">查看</button></div>`).join('')
      :'<div class="sub center" style="padding:12px">暂无商品引用该模型</div>'}</div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>
      ${m.status!=='deployed'?`<button class="btn pri" onclick="closeDrawer();openDeployModal('${m.id}')">部署该模型</button>`:''}`});
}
function openModelModal(){
  openModal({title:'注册模型',w:'lg',body:`
    <div class="form-grid">
      ${field('模型名称','<input class="inp w-full" placeholder="如 Qwen3-72B">',true)}
      ${field('模型来源','<div class="radio-row"><label><input type="radio" name="ms" checked>开源模型</label><label><input type="radio" name="ms">自研模型</label><label><input type="radio" name="ms">企业授权</label></div>',true)}
      ${field('厂商','<input class="inp w-full" placeholder="如 通义千问">',true)}
      ${field('模型仓库','<div class="flex gap8"><input class="inp f1 mono" placeholder="hf:// 或 s3://"><button class="btn" onclick="toast(\'已校验模型仓库地址\',\'ok\')">校验</button></div>',true,'支持 HuggingFace / 对象存储 / 本地上传')}
      ${field('参数规模','<input class="inp w-full" placeholder="如 72B">')}
      ${field('架构','<select class="sel w-full"><option>Dense</option><option>MoE</option><option>Encoder</option></select>')}
      ${field('上下文长度','<input class="inp w-full" value="128K">')}
      ${field('精度','<select class="sel w-full"><option>BF16</option><option>FP8</option><option>INT8</option><option>INT4</option></select>')}
      ${field('模态','<div class="chk-row"><label><input type="checkbox" checked>文本</label><label><input type="checkbox">向量</label><label><input type="checkbox">图像</label><label><input type="checkbox">音频</label></div>',true)}
      ${field('Tokenizer','<select class="sel w-full"><option>qwen3</option><option>deepseek-v3</option><option>bge</option><option>llama3</option></select>',true,'决定 Token 预估与校验口径')}
      ${field('授权协议','<input class="inp w-full" value="Apache-2.0">',true,'需记录商用许可范围')}
      ${field('能力标签','<input class="inp w-full" placeholder="通用, 中文, 代码（逗号分隔）">')}
    </div>`,okText:'注册并验证',onOk:()=>{closeModal();toast('模型已注册，正在执行基础验证…');
      setTimeout(()=>{DB.models.unshift({id:'m-new-'+Date.now().toString(36),name:'Qwen3-110B',ver:'v3.0',vendor:'通义千问',source:'开源',arch:'MoE',params:'110B',ctx:'128K',quant:'BF16',modal:'文本',tokenizer:'qwen3',status:'verified',license:'Apache-2.0',tags:['通用','长文本'],deploys:0,eval:null});render();toast('模型验证通过，可部署','ok')},1000)}});
}
function openTokenizerModal(){
  openModal({title:'Tokenizer 配置',w:'lg',body:`
    <div class="form-grid">
      ${field('Tokenizer','<select class="sel w-full"><option>deepseek-v3</option><option>qwen3</option><option>bge</option></select>',true)}
      ${field('版本','<input class="inp w-full" value="v3.2">',true)}
      ${field('词表文件','<input class="inp w-full mono" value="tokenizer.json">',true)}
      ${field('计量口径','<div class="chk-row"><label><input type="checkbox" checked>Input</label><label><input type="checkbox" checked>Output</label><label><input type="checkbox" checked>Cached</label><label><input type="checkbox">Reasoning</label></div>',true)}
      ${field('特殊 Token','<input class="inp w-full mono" value="&lt;|im_start|&gt; &lt;|im_end|&gt; &lt;|endoftext|&gt;">',true,'影响消息模板与计量规则')}
      ${field('Usage 偏差阈值','<input class="inp w-full" value="0.5%">',false,'服务端 Usage 与 Tokenizer 计算偏差超过阈值时告警')}
      ${field('兼容性验证','<div class="flex-c gap8"><button class="btn" onclick="toast(\'正在比对服务端 Usage…\')">立即验证</button><span class="sub">上次验证：偏差 0.02% · 通过</span></div>')}
    </div>`,okText:'保存',onOk:()=>{closeModal();toast('Tokenizer 配置已保存','ok')}});
}
function openTokenizerCalc(){
  openModal({title:'Token 计算器',w:'lg',body:`
    <div class="form-grid">
      ${field('Tokenizer','<select class="sel w-full" id="tkSel"><option value="deepseek">deepseek-v3</option><option value="qwen">qwen3</option><option value="bge">bge</option></select>',true)}
      ${field('输入文本','<textarea class="inp" rows="5" id="tkText" oninput="calcTok()">分析一下这份季度财报的核心风险，并给出三条应对建议。</textarea>',true)}
    </div>
    <div class="hr"></div>
    <div class="kv-grid">
      <div><div class="k">预估 Input Tokens</div><div class="v" id="tkIn">-</div></div>
      <div><div class="k">预估 Output Tokens</div><div class="v" id="tkOut">-</div></div>
      <div><div class="k">字符数</div><div class="v" id="tkCh">-</div></div>
      <div><div class="k">Token / 字符</div><div class="v" id="tkRatio">-</div></div>
    </div>
    <div class="hint mt12">预估结果仅用于成本预估与任务规划，<b>实际计量以模型服务端返回的 Usage 为准</b>。</div>`,
    footer:`<button class="btn" onclick="closeModal()">关闭</button>`,onOk:null});
  setTimeout(calcTok,50);
}
function calcTok(){
  const t=document.getElementById('tkText'); if(!t) return;
  const s=t.value, ch=s.length;
  const ratio = s.match(/[\u4e00-\u9fa5]/g)?.length/ch > 0.3 ? 1.55 : 0.28;
  const inTok=Math.max(1,Math.round(ch*ratio));
  document.getElementById('tkIn').textContent=fmt(inTok);
  document.getElementById('tkOut').textContent=fmt(Math.round(inTok*1.8));
  document.getElementById('tkCh').textContent=fmt(ch);
  document.getElementById('tkRatio').textContent=(inTok/ch).toFixed(2);
}

/* ---------- 模型部署 ---------- */
PAGES['model-deploy'] = () => {
  return `
  <div class="page-head"><div><div class="ph-t">模型部署</div>
    <div class="ph-d">选择模型、推理框架与资源配置，向资源底座提交部署申请，自动完成容器创建与服务启动</div></div>
    <div class="ph-a"><button class="btn pri" onclick="openDeployModal()">＋ 新建部署</button></div></div>

  ${alert_('info','部署流程：<b>选择模型 → 配置推理参数 → 申请资源底座资源 → 容器启动 → 模型加载 → 健康检查 → 发布 Endpoint</b>。资源不足时进入排队状态。')}

  <div class="kpi-grid mb16">
    ${kpi('部署实例',DB.deployments.length,'个','运行中 5 · 部署中 1','')}
    ${kpi('占用算力','46','卡','生产池 30 · 共享池 8 · 专属池 8','')}
    ${kpi('平均启动耗时','8.4','分钟','',sparkline([11,10,9.5,9,8.8,8.5,8.4],'#12a150'))}
    ${kpi('部署成功率','96.2','%','近 30 天','')}
  </div>

  ${card('','部署实例关联资源底座节点与资源池',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>部署 ID</th><th>模型 / 版本</th><th>推理框架</th><th>集群 / 节点</th><th>资源规格</th><th>并行策略</th><th>精度</th><th>副本</th><th>Endpoint</th><th>归属</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.deployments.map(d=>`<tr>
        <td class="mono">${d.id}</td>
        <td><div class="cell-main">${d.model}</div><div class="cell-sub">${d.ver}</div></td>
        <td>${d.engine}</td>
        <td><div>${d.cluster}</div><div class="cell-sub mono">${d.node}</div></td>
        <td>${d.gpu}</td><td class="mono">TP${d.tp} · PP${d.pp}</td><td>${d.quant}</td>
        <td class="num">${d.replicas}</td>
        <td class="mono">${d.endpoint==='-'?'<span class="sub">待发布</span>':d.endpoint}</td>
        <td>${d.owner}</td>
        <td>${statusTag(d.status)}</td>
        <td class="act"><button class="link" onclick="deployDetail('${d.id}')">详情</button>
          ${d.status==='running'?`<button class="link" onclick="openScaleModal('${d.id}')">扩缩容</button><button class="link danger" onclick="confirmBox('下线部署','确定下线 <b>${d.id}</b>？将停止服务并释放 ${d.gpu} 资源。',()=>{closeModal();toast('下线指令已下发，资源将在 2 分钟内释放','ok')},'确认下线')">下线</button>`:''}
          ${d.status==='deploying'?`<button class="link" onclick="toast('部署日志已刷新')">日志</button>`:''}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function openDeployModal(modelId){
  const m = modelId? DB.models.find(x=>x.id===modelId) : null;
  openModal({title:'新建模型部署',w:'xl',body:`
    <div class="steps" id="depSteps">
      <div class="step on"><span class="sn">1</span>选择模型</div><div class="step-line"></div>
      <div class="step"><span class="sn">2</span>推理配置</div><div class="step-line"></div>
      <div class="step"><span class="sn">3</span>资源配置</div><div class="step-line"></div>
      <div class="step"><span class="sn">4</span>确认提交</div>
    </div>
    <div id="depBody">
      <div class="form-grid">
        ${field('模型','<select class="sel w-full" id="depModel">'+DB.models.filter(x=>x.status!=='draft').map(x=>`<option ${m&&m.id===x.id?'selected':''}>${x.name} · ${x.ver}</option>`).join('')+'</select>',true)}
        ${field('推理框架','<select class="sel w-full"><option>vLLM 0.7.3（推荐）</option><option>SGLang 0.4</option><option>TensorRT-LLM</option><option>TEI 1.4（Embedding）</option></select>',true)}
        ${field('推理镜像','<input class="inp w-full mono" value="registry.resource-hub.example/infer/vllm:0.7.3-py310">',true)}
        ${field('量化精度','<select class="sel w-full"><option>BF16</option><option>FP8</option><option>INT8</option><option>INT4</option></select>',true)}
        ${field('张量并行 TP','<select class="sel w-full"><option>1</option><option>2</option><option>4</option><option selected>8</option></select>',true,'TP × 单卡显存需满足模型权重 + KV Cache')}
        ${field('流水线并行 PP','<select class="sel w-full"><option selected>1</option><option>2</option><option>4</option></select>')}
        ${field('最大上下文','<input class="inp w-full" value="128K">')}
        ${field('GPU 型号','<select class="sel w-full"><option>H20（96GB）</option><option>A800（80GB）</option><option>昆仑芯 P800</option></select>',true)}
        ${field('GPU 数量','<input class="inp w-full" type="number" value="8" min="1" max="64">',true)}
        ${field('资源池','<select class="sel w-full">'+DB.pools.map(p=>`<option>${p.name}（可用 ${p.avail}）</option>`).join('')+'</select>',true,'专属资源池仅服务指定企业客户')}
        ${field('副本数','<input class="inp w-full" type="number" value="2" min="1" max="16">',true,'副本数决定该部署的并发承载能力')}
        ${field('自动扩缩容','<div class="chk-row"><label><input type="checkbox" checked>按负载自动扩缩容</label></div>','false','目标利用率 70%，副本范围 1~6')}
        ${field('环境变量','<textarea class="inp mono" rows="3">VLLM_WORKER_MULTIPROC_METHOD=spawn\nCUDA_VISIBLE_DEVICES=0,1,2,3,4,5,6,7</textarea>')}
        ${field('归属','<select class="sel w-full"><option>平台自营</option><option>国信证券（专属）</option></select>',true)}
      </div>
      <div class="alert warn mt16"><span class="ai">⚠️</span><div><b>资源预估：</b>H20 ×8 × 2 副本 = 16 卡。当前「生产资源池」可用 22 卡，部署后剩余 6 卡。<br>预计启动耗时 8~12 分钟（含模型加载）。</div></div>
    </div>`,okText:'提交部署申请',onOk:()=>{
      closeModal(); toast('部署申请已提交至资源底座…');
      setTimeout(()=>{
        DB.deployments.unshift({id:'dep-00'+(DB.deployments.length+1),model:(document.getElementById('depModel')||{}).value?.split(' · ')[0]||'Qwen3-72B',ver:'v3.0',engine:'vLLM 0.7.3',cluster:'杭州·异构集群A',node:'hz-a-node-03',gpu:'H20 ×8',tp:8,pp:1,quant:'BF16',replicas:2,status:'deploying',created:new Date().toISOString().slice(0,16).replace('T',' '),endpoint:'-',owner:'平台自营'});
        go('model-deploy'); toast('资源底座已分配资源，容器启动中','ok');
      },1000);
    }});
}
function deployDetail(id){
  const d=DB.deployments.find(x=>x.id===id);
  openDrawer({title:'部署详情 · '+d.id,sub:d.model,body:`
    <div class="card mb16"><div class="card-h"><span class="ct">部署进度</span><span class="ca">${statusTag(d.status)}</span></div><div class="card-b">
      <div class="tl">
        <div class="tl-i ok"><div class="tt">提交部署申请</div><div class="td">${d.created} · 运营-王芳</div></div>
        <div class="tl-i ok"><div class="tt">资源底座分配资源</div><div class="td">${d.cluster} · ${d.node} · ${d.gpu}</div></div>
        <div class="tl-i ok"><div class="tt">容器创建成功</div><div class="td">镜像 ${d.engine} 拉取完成</div></div>
        <div class="tl-i ok"><div class="tt">模型加载完成</div><div class="td">权重加载 ${d.quant}，KV Cache 初始化</div></div>
        <div class="tl-i ${d.status==='running'?'ok':'on'}"><div class="tt">健康检查</div><div class="td">${d.status==='running'?'推理服务可用':'进行中…'}</div></div>
        <div class="tl-i ${d.endpoint!=='-'?'ok':''}"><div class="tt">发布 Endpoint</div><div class="td">${d.endpoint!=='-'?d.endpoint:'待发布'}</div></div>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">配置信息</span></div><div class="card-b">
      <div class="dl">
        <dt>模型</dt><dd>${d.model} · ${d.ver}</dd>
        <dt>推理框架</dt><dd>${d.engine}</dd>
        <dt>并行策略</dt><dd class="mono">TP${d.tp} · PP${d.pp}</dd>
        <dt>量化精度</dt><dd>${d.quant}</dd>
        <dt>资源规格</dt><dd>${d.gpu}</dd>
        <dt>副本数</dt><dd>${d.replicas}</dd>
        <dt>归属</dt><dd>${d.owner}</dd>
        <dt>创建时间</dt><dd>${d.created}</dd>
      </div></div></div>
    <div class="card"><div class="card-h"><span class="ct">启动日志</span><span class="ca"><button class="btn sm" onclick="toast('日志已刷新')">刷新</button></span></div>
      <div class="card-b np"><div class="code" style="border-radius:0;max-height:260px;overflow-y:auto">${d.status==='deploying'?`[17:40:02] Submitting deploy request to resource hub...
[17:40:05] Resource allocated: hz-a-node-01, GPU x8 (H20 96GB)
[17:40:08] Pulling image registry.resource-hub.example/infer/vllm:0.7.3-py310
[17:41:36] Image ready, creating container...
[17:42:10] Container started, loading model weights...
[17:43:02] Loading ${d.model} (${d.quant}) ... 12%
[17:43:48] Loading ${d.model} (${d.quant}) ... 58%
[17:44:21] Loading ${d.model} (${d.quant}) ... 100%
[17:44:26] Initializing KV Cache: 64GB
[17:44:30] Uvicorn running on http://0.0.0.0:8000
[17:44:31] Health check pending...`:`[${d.created.split(' ')[1]}] Deploy request submitted
[+00:05] Resource allocated: ${d.node}, ${d.gpu}
[+01:36] Image pulled
[+02:10] Container started
[+03:02] Model weights loaded (${d.quant})
[+03:26] KV Cache initialized
[+03:30] Uvicorn running on http://0.0.0.0:8000
[+03:31] Health check passed ✓
[+03:33] Endpoint ${d.endpoint} published`}</div></div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>${d.endpoint!=='-'?`<button class="btn pri" onclick="closeDrawer();go('model-endpoint')">查看 Endpoint</button>`:''}`});
}
function openScaleModal(id){
  const d=DB.deployments.find(x=>x.id===id);
  openModal({title:'扩缩容 · '+d.id,w:'sm',body:`
    <div class="form-grid">
      ${field('当前副本',`<div class="stat-big">${d.replicas}</div>`)}
      ${field('目标副本','<input class="inp w-full" type="number" id="scaleN" value="'+(d.replicas+1)+'" min="1" max="16">',true,'范围 1~16，受资源池可用容量限制')}
      ${field('扩容策略','<div class="radio-row"><label><input type="radio" name="sp" checked>滚动扩容</label><label><input type="radio" name="sp">立即扩容</label></div>')}
    </div>
    <div class="alert warn mt12"><span class="ai">⚠️</span><div>滚动扩容期间不中断现有请求。新增副本需加载模型，预计 3~5 分钟。</div></div>`,
    okText:'确认扩容',onOk:()=>{const n=parseInt(document.getElementById('scaleN').value)||d.replicas;d.replicas=n;closeModal();render();toast(`副本数已调整为 ${n}，扩容中…`,'ok')}});
}

/* ---------- Endpoint ---------- */
PAGES['model-endpoint'] = () => {
  const tab=sub('me-tab','list');
  return `
  <div class="page-head"><div><div class="ph-t">推理服务 Endpoint</div>
    <div class="ph-d">模型工厂的最终产出：把部署实例发布为标准化、可发现、可调用的推理服务端点，供 Token 生产工厂接入</div></div>
    <div class="ph-a"><button class="btn" onclick="openServiceTest()">🧪 在线测试</button>
      <button class="btn pri" onclick="openEndpointModal()">＋ 发布 Endpoint</button></div></div>

  ${alert_('info','<b>模型工厂与 Token 生产工厂的边界：</b>模型工厂负责把模型部署好、评测好、发布成可调用的 Endpoint；Token 生产工厂负责基于 Endpoint 调度、生成、计量与交付。')}

  <div class="kpi-grid mb16">
    ${kpi('Endpoint 总数',DB.endpoints.length,'个','已发布 5 个','')}
    ${kpi('实时 QPS','324','/s','容量 470/s',sparkline([260,280,295,310,305,318,324]))}
    ${kpi('平均 TTFT','0.25','秒','<span class="up">优于 SLA</span>',sparkline([0.31,0.29,0.28,0.27,0.26,0.25,0.25],'#12a150'))}
    ${kpi('平均错误率','0.43','%','广州实例偏高','')}
    ${kpi('OpenAI 兼容','100','%','全部 Endpoint','')}
  </div>

  <div class="tabs">
    <button class="${tab==='list'?'on':''}" onclick="setSub('me-tab','list')">Endpoint 列表</button>
    <button class="${tab==='protocol'?'on':''}" onclick="setSub('me-tab','protocol')">协议与适配</button>
    <button class="${tab==='health'?'on':''}" onclick="setSub('me-tab','health')">健康检查</button>
  </div>

  ${tab==='list'? card('','Endpoint 是 Token 生产的唯一生产资源',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Endpoint</th><th>模型 / 版本</th><th>服务地址</th><th>协议</th><th>资源池</th><th>QPS</th><th>TTFT</th><th>P95 延迟</th><th>错误率</th><th>关联商品</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.endpoints.map(e=>`<tr>
        <td><div class="cell-main mono">${e.name}</div><div class="cell-sub mono">${e.id}</div></td>
        <td><div>${e.model}</div><div class="cell-sub">${e.ver}</div></td>
        <td><span class="mono" style="font-size:11.5px">${e.url.replace('https://','')}</span> <span class="copy" onclick="copyText('${e.url}')" title="复制">⧉</span></td>
        <td><span class="tag brand">${e.protocol}</span></td>
        <td>${e.pool}</td>
        <td class="num">${e.qps}<span class="sub">/${e.maxQps}</span></td>
        <td class="num">${e.ttft}s</td><td class="num">${e.p95}s</td>
        <td class="num" style="color:${e.errRate>1?'var(--err)':'inherit'}">${e.errRate}%</td>
        <td>${e.products.map(p=>`<span class="tag ghost" style="margin-right:4px">${p}</span>`).join('')}</td>
        <td>${statusTag(e.status)}</td>
        <td class="act"><button class="link" onclick="endpointDetail('${e.id}')">详情</button>
          <button class="link" onclick="openServiceTest('${e.id}')">测试</button>
          ${e.published?`<button class="link danger" onclick="confirmBox('下线 Endpoint','确定下线 <b>${e.name}</b>？新请求将被拒绝，关联商品将无法生产。',()=>{closeModal();toast('Endpoint 已摘除流量','warn')},'确认下线')">下线</button>`:`<button class="link" onclick="toast('已发布到生产资源目录','ok')">发布</button>`}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='protocol'? card('Model Adapter 协议适配层','屏蔽不同推理框架的协议差异，业务层不直接依赖任何推理引擎',`
    <div class="grid2">
      <div>
        <div class="sub mb8">已适配的推理服务协议</div>
        ${[['OpenAI-compatible','vLLM / SGLang / TGI','已适配','ok'],['OpenAI-compatible','云厂商模型 API','已适配','ok'],['TEI Native','Text Embeddings Inference','已适配','ok'],['自定义协议','企业自建推理服务','按需适配','ghost']].map(r=>`
          <div class="list-row"><div class="li-ic" style="background:var(--brand2);color:var(--brand)">🔌</div>
            <div class="li-t"><div class="t">${r[0]}</div><div class="d">${r[1]}</div></div>${statusTag(r[3])}</div>`).join('')}
      </div>
      <div>
        <div class="sub mb8">对外统一的 OpenAI 兼容接口</div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>接口</th><th>用途</th><th>支持</th></tr></thead><tbody>
          <tr><td class="mono">GET /v1/models</td><td>查询可用模型</td><td>${statusTag('success')}</td></tr>
          <tr><td class="mono">POST /v1/chat/completions</td><td>对话推理</td><td>${statusTag('success')}</td></tr>
          <tr><td class="mono">POST /v1/completions</td><td>文本补全</td><td>${statusTag('success')}</td></tr>
          <tr><td class="mono">POST /v1/embeddings</td><td>向量生成</td><td>${statusTag('success')}</td></tr>
          <tr><td class="mono">POST /v1/responses</td><td>统一响应接口</td><td>${statusTag('review')}</td></tr>
          <tr><td class="mono">POST /v1/batches</td><td>批量推理任务</td><td>${statusTag('success')}</td></tr>
        </tbody></table></div>
      </div>
    </div>`,''):''}

  ${tab==='health'? card('健康检查','每 10 秒探测一次，连续 3 次失败自动熔断并从调度池摘除',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Endpoint</th><th>检查方式</th><th>检查间隔</th><th>连续失败</th><th>最近检查</th><th>可用率（24h）</th><th>熔断状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.endpoints.map((e,i)=>`<tr>
        <td class="mono">${e.name}</td><td class="mono">GET /health</td><td>10s</td>
        <td class="num">${e.status==='degraded'?2:0}</td><td>${now()}</td>
        <td><div class="pbar"><div class="bar ${e.status==='degraded'?'warn':'ok'}"><i style="width:${e.status==='degraded'?97.2:99.9}%"></i></div><span>${e.status==='degraded'?'97.2%':'99.9%'}</span></div></td>
        <td>${e.status==='degraded'?statusTag('warn'):statusTag('success')}</td>
        <td class="act"><button class="link" onclick="toast('已手动触发健康检查','ok')">立即检查</button>
          ${e.status==='degraded'?`<button class="link" onclick="toast('已重置熔断状态，Endpoint 重新加入调度','ok')">重置熔断</button>`:''}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}`;
};

function endpointDetail(id){
  const e=DB.endpoints.find(x=>x.id===id);
  openDrawer({title:e.name,sub:e.model,body:`
    <div class="kv-grid mb16">
      <div><div class="k">实时 QPS</div><div class="v">${e.qps}<span style="font-size:12px;font-weight:400">/${e.maxQps}</span></div></div>
      <div><div class="k">TTFT</div><div class="v">${e.ttft}<span style="font-size:12px;font-weight:400"> s</span></div></div>
      <div><div class="k">P95 延迟</div><div class="v">${e.p95}<span style="font-size:12px;font-weight:400"> s</span></div></div>
      <div><div class="k">错误率</div><div class="v">${e.errRate}<span style="font-size:12px;font-weight:400"> %</span></div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">接入信息</span></div><div class="card-b">
      <div class="dl">
        <dt>Endpoint ID</dt><dd class="mono">${e.id}</dd>
        <dt>服务地址</dt><dd><span class="mono" style="font-size:12px">${e.url}</span> <span class="copy" onclick="copyText('${e.url}')">⧉ 复制</span></dd>
        <dt>协议</dt><dd>${e.protocol}</dd>
        <dt>资源池</dt><dd>${e.pool}</dd>
        <dt>状态</dt><dd>${statusTag(e.status)}</dd>
        <dt>已发布</dt><dd>${e.published?'是':'否'}</dd>
        <dt>关联商品</dt><dd><div class="pill-row">${e.products.map(p=>`<span class="tag brand">${p}</span>`).join('')}</div></dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">近 1 小时 QPS</span></div><div class="card-b">
      ${lineChart([180,195,210,232,248,262,271,290,305,312,298,310,322,318,330,324],Array.from({length:16},(_,i)=>i*4+'分'),{h:170})}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">调用示例</span><span class="ca"><button class="btn sm" onclick="openServiceTest('${e.id}')">在线测试</button></span></div>
      <div class="card-b np"><div class="code" style="border-radius:0">${codeSample(e.model,'sk-••••••••',e.name)}</div></div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn pri" onclick="closeDrawer();go('prod-realtime')">查看生产请求</button>`});
}
function openEndpointModal(){
  openModal({title:'发布 Endpoint',w:'lg',body:`
    <div class="form-grid">
      ${field('部署实例','<select class="sel w-full"><option>dep-006 · Qwen3-VL-72B · 专属集群D</option><option>dep-001 · DeepSeek-V3 · 杭州集群A</option></select>',true,'仅运行中的部署实例可发布')}
      ${field('Endpoint 名称','<input class="inp w-full mono" placeholder="如 qwen3-vl-gx">',true,'将作为对外模型标识 model 参数')}
      ${field('协议','<select class="sel w-full"><option>OpenAI-compatible</option><option>TEI Native</option></select>',true)}
      ${field('服务地址','<input class="inp w-full mono" value="https://infer-hz.resource-hub.internal/v1/qwen3-vl-gx">',true)}
      ${field('最大 QPS','<input class="inp w-full" type="number" value="40">',true)}
      ${field('并发上限','<input class="inp w-full" type="number" value="64">')}
      ${field('健康检查','<div class="radio-row"><label><input type="radio" name="hc" checked>启用（10 秒）</label><label><input type="radio" name="hc">关闭</label></div>')}
      ${field('发布给','<div class="chk-row"><label><input type="checkbox" checked>Token 生产工厂</label><label><input type="checkbox">商品供应平台</label></div>',true)}
    </div>`,okText:'发布',onOk:()=>{closeModal();toast('Endpoint 已发布，Token 生产工厂可发现该服务','ok')}});
}
function openServiceTest(id){
  const e = id? DB.endpoints.find(x=>x.id===id) : DB.endpoints[0];
  openModal({title:'在线服务测试',w:'lg',body:`
    <div class="form-grid">
      ${field('Endpoint','<select class="sel w-full" id="testEp">'+DB.endpoints.map(x=>`<option ${x.id===e.id?'selected':''}>${x.name}（${x.model}）</option>`).join('')+'</select>',true)}
      ${field('请求内容','<textarea class="inp" rows="3" id="testMsg">用三句话说明什么是 Token 工厂。</textarea>',true)}
      ${field('参数','<div class="flex gap8"><input class="inp w2" value="temperature 0.7"><input class="inp w2" value="max_tokens 512"><label class="flex-c gap6 sub"><input type="checkbox" checked>流式</label></div>')}
    </div>
    <div class="hr"></div>
    <div class="sub mb8">响应</div>
    <div class="code" id="testOut" style="min-height:120px"><span class="c">点击「发送请求」查看结果</span></div>
    <div class="kv-grid mt12" id="testUsage" style="display:none">
      <div><div class="k">Input Tokens</div><div class="v" id="tu1">-</div></div>
      <div><div class="k">Output Tokens</div><div class="v" id="tu2">-</div></div>
      <div><div class="k">TTFT</div><div class="v" id="tu3">-</div></div>
      <div><div class="k">总耗时</div><div class="v" id="tu4">-</div></div>
    </div>`,
    footer:`<button class="btn" onclick="closeModal()">关闭</button><button class="btn pri" onclick="runServiceTest()">发送请求</button>`});
}
function runServiceTest(){
  const out=document.getElementById('testOut'); if(!out) return;
  const text='Token 工厂是把算力转化为可计量、可调度、可交易的 Token 服务的平台。\n它向下对接资源底座的异构算力，向上为企业提供标准化推理 API。\n核心能力包括模型管理、智能调度、Token 计量与商业结算。';
  out.innerHTML='<span class="c"># 流式响应中…</span>\n';
  let i=0;
  const iv=setInterval(()=>{
    i+=4; out.textContent=text.slice(0,i);
    if(i>=text.length){
      clearInterval(iv);
      document.getElementById('testUsage').style.display='grid';
      document.getElementById('tu1').textContent='18';
      document.getElementById('tu2').textContent='92';
      document.getElementById('tu3').textContent='0.31s';
      document.getElementById('tu4').textContent='1.84s';
      toast('请求成功，Usage 已上报计量中心','ok');
    }
  },30);
}

/* ---------- 模型评测 ---------- */
PAGES['model-eval'] = () => {
  const tab=sub('mv-tab','perf');
  return `
  <div class="page-head"><div><div class="ph-t">模型评测</div>
    <div class="ph-d">性能压测、质量评测与上架准入。评测结果是商品定价（单位成本）与产能发布（有效吞吐）的依据</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('已导出评测报告 PDF','ok')">⬇ 导出报告</button>
      <button class="btn pri" onclick="openEvalModal()">＋ 新建评测</button></div></div>

  ${alert_('warn','<b>产能发布原则：</b>平台对外发布的产能必须经过压测验证，不能使用 GPU 理论算力。实际吞吐受并发、输入输出长度、KV Cache、量化精度与批处理策略共同影响。')}

  <div class="kpi-grid mb16">
    ${kpi('评测任务','5','个','通过 4 · 待复核 1','')}
    ${kpi('最优 TTFT','0.12','秒','Qwen3-14B','')}
    ${kpi('最高吞吐','15,168','Tokens/s','Qwen3-14B @ 128 并发','')}
    ${kpi('最低单位成本','¥0.41','/百万Token','Qwen3-14B','')}
  </div>

  <div class="tabs">
    <button class="${tab==='perf'?'on':''}" onclick="setSub('mv-tab','perf')">性能压测</button>
    <button class="${tab==='quality'?'on':''}" onclick="setSub('mv-tab','quality')">质量评测</button>
    <button class="${tab==='compare'?'on':''}" onclick="setSub('mv-tab','compare')">模型对比</button>
    <button class="${tab==='gate'?'on':''}" onclick="setSub('mv-tab','gate')">上架准入</button>
  </div>

  ${tab==='perf'? card('','压测条件：输入 2K / 输出 1K（Embedding 除外）',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>评测 ID</th><th>模型</th><th>类型</th><th>并发</th><th>输入/输出</th><th>TTFT</th><th>TPS</th><th>总吞吐</th><th>错误率</th><th>单位成本</th><th>日期</th><th>结论</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.evals.map(e=>`<tr>
        <td class="mono">${e.id}</td><td><div class="cell-main">${e.model}</div><div class="cell-sub">${e.ver}</div></td>
        <td>${e.type}</td><td class="num">${e.concurrency}</td><td class="mono">${e.inLen} / ${e.outLen}</td>
        <td class="num">${e.ttft}s</td><td class="num">${e.tps}</td><td class="num">${fmt(e.throughput)}</td>
        <td class="num">${e.err}%</td><td class="num">${e.cost}</td><td>${e.date}</td>
        <td>${statusTag(e.result)}</td>
        <td class="act"><button class="link" onclick="evalDetail('${e.id}')">报告</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='quality'? card('质量评测','基于基准数据集评估模型效果，作为商品「高质量」定级依据',`
    <div class="grid2">
      <div>
        <div class="sub mb8">综合质量分</div>
        ${hbar([
          {k:'DeepSeek-V3',v:87.4,label:'87.4'},
          {k:'Qwen3-VL-72B',v:82.7,label:'82.7',cls:''},
          {k:'Qwen3-72B',v:84.1,label:'84.1'},
          {k:'Qwen3-32B',v:79.6,label:'79.6'},
          {k:'Qwen3-14B',v:73.2,label:'73.2',cls:'warn'}
        ])}
      </div>
      <div>
        <div class="sub mb8">分维度得分（DeepSeek-V3）</div>
        ${hbar([
          {k:'逻辑推理',v:91,label:'91'},{k:'代码生成',v:89,label:'89'},{k:'中文理解',v:88,label:'88'},
          {k:'长文本摘要',v:85,label:'85'},{k:'指令遵循',v:86,label:'86'},{k:'幻觉控制',v:78,label:'78',cls:'warn'}
        ])}
      </div>
    </div>
    <div class="hr"></div>
    <div class="sub mb8">评测数据集</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>数据集</th><th>用途</th><th>样本数</th><th>覆盖能力</th></tr></thead><tbody>
      <tr><td>C-Eval</td><td>中文综合知识</td><td class="num">13,948</td><td>语言理解、学科知识</td></tr>
      <tr><td>HumanEval</td><td>代码生成</td><td class="num">164</td><td>Python 代码正确性</td></tr>
      <tr><td>GSM8K</td><td>数学推理</td><td class="num">8,792</td><td>多步数值推理</td></tr>
      <tr><td>LongBench</td><td>长文本理解</td><td class="num">4,750</td><td>长上下文检索与摘要</td></tr>
      <tr><td>企业场景集</td><td>业务适配</td><td class="num">1,200</td><td>金融/能源/政务行业问答</td></tr>
    </tbody></table></div>`,''):''}

  ${tab==='compare'? card('模型对比','对比不同模型或部署配置的质量、时延与成本',`
    <div class="grid2 mb16">
      <div>
        <div class="sub mb8">吞吐 vs 质量</div>
        ${multiLineChart([
          {name:'DeepSeek-V3',color:'#2f6bff',data:[2470,2810,3120,3380,3520]},
          {name:'Qwen3-72B',color:'#12a150',data:[3334,3890,4210,4480,4620]},
          {name:'Qwen3-32B',color:'#e8912a',data:[2378,2890,3320,3640,3890]}
        ],['16 并发','32 并发','64 并发','96 并发','128 并发'],{h:200})}
        <div class="chart-legend"><span><i style="background:#2f6bff"></i>DeepSeek-V3</span><span><i style="background:#12a150"></i>Qwen3-72B</span><span><i style="background:#e8912a"></i>Qwen3-32B</span></div>
      </div>
      <div>
        <div class="sub mb8">成本 vs 质量散点</div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>模型</th><th>质量分</th><th>单位成本</th><th>TTFT</th><th>推荐场景</th></tr></thead><tbody>
          <tr><td class="cell-main">DeepSeek-V3</td><td class="num">87.4</td><td class="num">¥2.18</td><td class="num">0.42s</td><td>复杂分析 / 代码</td></tr>
          <tr><td class="cell-main">Qwen3-72B</td><td class="num">84.1</td><td class="num">¥1.42</td><td class="num">0.28s</td><td>通用企业场景</td></tr>
          <tr><td class="cell-main">Qwen3-32B</td><td class="num">79.6</td><td class="num">¥0.86</td><td class="num">0.19s</td><td>高性价比通用</td></tr>
          <tr><td class="cell-main">Qwen3-14B</td><td class="num">73.2</td><td class="num">¥0.41</td><td class="num">0.12s</td><td>批量 / 离线处理</td></tr>
        </tbody></table></div>
      </div>
    </div>`,''):''}

  ${tab==='gate'? card('上架准入门槛','模型必须通过全部准入项才允许发布为 Token 商品',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>准入项</th><th>门槛要求</th><th>DeepSeek-V3</th><th>Qwen3-72B</th><th>Qwen3-VL-72B</th></tr></thead>
      <tbody>
        <tr><td>基础推理能力</td><td>100% 样例返回正常</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td></tr>
        <tr><td>TTFT</td><td>≤ 0.8s</td><td>0.42s ${statusTag('pass')}</td><td>0.28s ${statusTag('pass')}</td><td>0.61s ${statusTag('pass')}</td></tr>
        <tr><td>错误率</td><td>≤ 0.5%</td><td>0.12% ${statusTag('pass')}</td><td>0.08% ${statusTag('pass')}</td><td>0.42% ${statusTag('pass')}</td></tr>
        <tr><td>Tokenizer 兼容性</td><td>Usage 偏差 ≤ 0.5%</td><td>0.02% ${statusTag('pass')}</td><td>0.01% ${statusTag('pass')}</td><td>0.48% ${statusTag('warn')}</td></tr>
        <tr><td>质量分</td><td>≥ 70</td><td>87.4 ${statusTag('pass')}</td><td>84.1 ${statusTag('pass')}</td><td>82.7 ${statusTag('pass')}</td></tr>
        <tr><td>授权合规</td><td>允许商用</td><td>MIT ${statusTag('pass')}</td><td>Apache-2.0 ${statusTag('pass')}</td><td>Apache-2.0 ${statusTag('pass')}</td></tr>
        <tr><td>压测产能</td><td>已建立产能基线</td><td>2,470 ${statusTag('pass')}</td><td>3,334 ${statusTag('pass')}</td><td>- ${statusTag('review')}</td></tr>
        <tr style="background:#fafbfc"><td class="cell-main">准入结论</td><td>-</td><td><span class="tag ok"><i class="dot"></i>可上架</span></td><td><span class="tag ok"><i class="dot"></i>可上架</span></td><td><span class="tag warn"><i class="dot"></i>待补充压测</span></td></tr>
      </tbody></table></div>`,'','np'):''}`;
};

function evalDetail(id){
  const e=DB.evals.find(x=>x.id===id);
  openDrawer({title:'评测报告 · '+e.id,sub:e.model,body:`
    <div class="kv-grid mb16">
      <div><div class="k">TTFT</div><div class="v">${e.ttft}<span style="font-size:12px;font-weight:400"> s</span></div></div>
      <div><div class="k">单请求 TPS</div><div class="v">${e.tps}</div></div>
      <div><div class="k">总吞吐</div><div class="v">${fmt(e.throughput)}</div></div>
      <div><div class="k">错误率</div><div class="v">${e.err}<span style="font-size:12px;font-weight:400"> %</span></div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">压测条件</span></div><div class="card-b">
      <div class="dl">
        <dt>评测类型</dt><dd>${e.type}</dd>
        <dt>并发数</dt><dd>${e.concurrency}</dd>
        <dt>输入长度</dt><dd>${e.inLen} Tokens</dd>
        <dt>输出长度</dt><dd>${e.outLen} Tokens</dd>
        <dt>评测日期</dt><dd>${e.date}</dd>
        <dt>单位成本</dt><dd>${e.cost}</dd>
        <dt>结论</dt><dd>${statusTag(e.result)}</dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">并发-吞吐曲线</span></div><div class="card-b">
      ${lineChart([e.throughput*0.28,e.throughput*0.52,e.throughput*0.74,e.throughput*0.9,e.throughput],['8','16','32','64','128'].map(c=>c+'并发'),{h:180})}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">成本测算</span><span class="cd">用于商品定价参考</span></div><div class="card-b">
      <div class="dl">
        <dt>GPU 规格</dt><dd>H20 ×8</dd>
        <dt>GPU 小时成本</dt><dd>¥342.4 / 小时</dd>
        <dt>每小时产出</dt><dd>${fmt(e.throughput*3600)} Tokens</dd>
        <dt>单位成本</dt><dd><b>${e.cost}</b></dd>
        <dt>建议售价</dt><dd>输入 ¥${(parseFloat(e.cost.replace(/[^\d.]/g,''))*1.8).toFixed(2)} / 输出 ¥${(parseFloat(e.cost.replace(/[^\d.]/g,''))*5.4).toFixed(2)}（毛利率约 45%）</dd>
      </div></div></div>`});
}
function openEvalModal(){
  openModal({title:'新建评测任务',w:'lg',body:`
    <div class="form-grid">
      ${field('模型','<select class="sel w-full">'+DB.models.map(m=>`<option>${m.name} · ${m.ver}</option>`).join('')+'</select>',true)}
      ${field('部署实例','<select class="sel w-full">'+DB.deployments.filter(d=>d.status==='running').map(d=>`<option>${d.id} · ${d.model}</option>`).join('')+'</select>',true)}
      ${field('评测类型','<div class="radio-row"><label><input type="radio" name="et" checked>性能压测</label><label><input type="radio" name="et">质量评测</label><label><input type="radio" name="et">上架准入</label></div>',true)}
      ${field('并发梯度','<div class="chk-row"><label><input type="checkbox" checked>8</label><label><input type="checkbox" checked>16</label><label><input type="checkbox" checked>32</label><label><input type="checkbox" checked>64</label><label><input type="checkbox" checked>128</label></div>',true)}
      ${field('输入长度','<select class="sel w-full"><option>512</option><option selected>2K</option><option>4K</option><option>8K</option><option>32K</option></select>',true)}
      ${field('输出长度','<select class="sel w-full"><option>256</option><option selected>1K</option><option>2K</option><option>4K</option></select>',true)}
      ${field('压测时长','<select class="sel w-full"><option>5 分钟</option><option selected>15 分钟</option><option>30 分钟</option></select>')}
      ${field('质量数据集','<select class="sel w-full"><option>不评测</option><option>C-Eval</option><option>HumanEval</option><option>企业场景集</option></select>')}
    </div>
    <div class="alert info mt16"><span class="ai">ℹ️</span><div>评测将占用该部署实例全部容量，评测期间该实例的在线请求会被限流。建议在低峰期执行。</div></div>`,
    okText:'开始评测',onOk:()=>{closeModal();toast('评测任务已创建，预计 20 分钟完成');}});
}
