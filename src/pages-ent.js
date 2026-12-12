/* ============ S06 企业 Token 服务平台 ============ */

/* ---------- 商品市场 ---------- */
PAGES['ent-market'] = () => {
  const kw=sub('em-kw',''), cat=sub('em-cat','all');
  const list=DB.products.filter(p=>p.status==='on'&&(cat==='all'||p.cat===cat)&&(!kw||p.name.includes(kw)||p.desc.includes(kw)));
  return `
  <div class="page-head"><div><div class="ph-t">Token 商品市场</div>
    <div class="ph-d">浏览、对比与采购标准化 Token 商品。商品明确标注模型能力、服务规格、交付方式、计费规则与服务保障</div></div>
    <div class="ph-a"><button class="btn" onclick="openCompareModal()">⚖️ 商品对比</button>
      <button class="btn" onclick="go('ent-order')">📄 我的订单</button></div></div>

  ${alert_('info','<b>您当前企业：</b>国信证券（战略客户 · 已认证）· 可用余额 <b>¥486,200</b> · 已购商品 2 个 · 生效中订阅 2 个')}

  <div class="toolbar card mb16" style="border-radius:var(--r)">
    <input class="inp w" id="emKw" placeholder="搜索商品名称 / 能力" value="${kw}" oninput="setSubLive('em-kw',this.value,'emKw')">
    <div class="seg"><button class="${cat==='all'?'on':''}" onclick="setSub('em-cat','all')">全部</button>
      ${['通用','高性能','高质量','批量','Embedding','专属'].map(c=>`<button class="${cat===c?'on':''}" onclick="setSub('em-cat','${c}')">${c}</button>`).join('')}</div>
    <select class="sel"><option>按推荐排序</option><option>按价格升序</option><option>按价格降序</option><option>按销量排序</option></select>
    <div class="sp"></div><span class="sub">共 ${list.length} 个在售商品</span>
  </div>

  <div class="grid3">
    ${list.map(p=>`
      <div class="pcard" onclick="productDetail('${p.id}')">
        <div class="pt"><span>${p.name}</span>${p.cat==='专属'?'<span class="tag brand">专属</span>':p.hot&&p.hot<=2?'<span class="tag warn">热门</span>':''}</div>
        <div class="pd">${p.desc}</div>
        <div class="pspec">${p.specs.map(s=>`<span class="tag ghost">${s}</span>`).join('')}</div>
        <div class="sub" style="font-size:12px">
          <div>模型：<b style="color:var(--t1)">${p.model}</b></div>
          <div>上下文 ${p.ctx} · SLA ${p.sla} · ${p.pool}</div>
        </div>
        <div class="pp">
          <span class="p1">¥${p.inPrice.toFixed(2)}</span><span class="p2">/ 百万输入 Token</span>
          <span class="go">查看详情 →</span>
        </div>
      </div>`).join('')}
  </div>

  ${card('已购商品','当前生效中的订阅',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>商品</th><th>类型</th><th>订阅状态</th><th>生效时间</th><th>到期时间</th><th>用量</th><th>剩余额度</th><th class="act">操作</th></tr></thead>
      <tbody>
        <tr><td class="cell-main">百舸专属 Token · 国信证券</td><td>专属服务</td><td>${statusTag('active')}</td><td>2026-12-01</td><td>2027-12-01</td>
          <td><div class="pbar" style="width:160px"><div class="bar ok"><i style="width:46%"></i></div><span>46%</span></div></td>
          <td>1.08 亿 Token</td><td class="act"><button class="link" onclick="go('ent-usage')">用量</button><button class="link" onclick="go('ent-key')">API Key</button></td></tr>
        <tr><td class="cell-main">百舸向量 Token</td><td>按量</td><td>${statusTag('active')}</td><td>2026-10-20</td><td>长期</td>
          <td><div class="pbar" style="width:160px"><div class="bar"><i style="width:24%"></i></div><span>24%</span></div></td>
          <td>7.6 亿 Token</td><td class="act"><button class="link" onclick="go('ent-usage')">用量</button><button class="link" onclick="go('ent-key')">API Key</button></td></tr>
      </tbody></table></div>`,'','np')}`;
};

function openCompareModal(){
  openModal({title:'商品对比',w:'xl',body:`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>对比项</th><th>百舸旗舰推理 Token</th><th>百舸通用 Token</th><th>百舸高性能 Token</th><th>百舸批量 Token</th></tr></thead>
      <tbody>
        <tr><td class="sub">绑定模型</td><td>DeepSeek-V3</td><td>Qwen3-72B / 32B</td><td>Qwen3-72B</td><td>Qwen3-14B</td></tr>
        <tr><td class="sub">商品分类</td><td>高质量</td><td>通用</td><td>高性能</td><td>批量</td></tr>
        <tr><td class="sub">交付方式</td><td>在线推理</td><td>在线推理</td><td>在线推理</td><td>批量推理</td></tr>
        <tr><td class="sub">Input 单价</td><td class="num"><b>¥4.00</b></td><td class="num"><b>¥1.20</b></td><td class="num"><b>¥1.80</b></td><td class="num"><b>¥0.40</b></td></tr>
        <tr><td class="sub">Output 单价</td><td class="num"><b>¥12.00</b></td><td class="num"><b>¥3.60</b></td><td class="num"><b>¥5.40</b></td><td class="num"><b>¥1.20</b></td></tr>
        <tr><td class="sub">Cached 单价</td><td class="num">¥1.00</td><td class="num">¥0.30</td><td class="num">¥0.45</td><td class="num">¥0.10</td></tr>
        <tr><td class="sub">上下文</td><td>128K</td><td>128K</td><td>128K</td><td>32K</td></tr>
        <tr><td class="sub">TTFT</td><td>0.42s</td><td>0.28s</td><td><b style="color:var(--ok)">0.28s</b></td><td>0.35s</td></tr>
        <tr><td class="sub">质量分</td><td><b style="color:var(--ok)">87.4</b></td><td>84.1</td><td>84.1</td><td>73.2</td></tr>
        <tr><td class="sub">SLA</td><td>99.95%</td><td>99.9%</td><td>99.95%</td><td>99.5%</td></tr>
        <tr><td class="sub">资源池</td><td>生产资源池</td><td>生产资源池</td><td>生产资源池</td><td>共享资源池</td></tr>
        <tr><td class="sub">可售产能</td><td class="num">2,470</td><td class="num">5,712</td><td class="num">3,334</td><td class="num">15,168</td></tr>
        <tr><td class="sub">流式</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td><td>${statusTag('off')}</td></tr>
        <tr><td class="sub">工具调用</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td><td>${statusTag('success')}</td><td>${statusTag('off')}</td></tr>
        <tr><td class="sub">断点续跑</td><td>${statusTag('off')}</td><td>${statusTag('off')}</td><td>${statusTag('off')}</td><td>${statusTag('success')}</td></tr>
        <tr style="background:#fafbfc"><td class="sub">适用场景</td><td class="sub">复杂分析、代码生成</td><td class="sub">日常文本处理</td><td class="sub">实时对话、在线 Agent</td><td class="sub">离线批量处理</td></tr>
      </tbody></table></div>`,
    footer:`<button class="btn" onclick="closeModal()">关闭</button><button class="btn pri" onclick="closeModal();openBuyModal('sku-general')">采购通用 Token</button>`});
}

function openBuyModal(id){
  const p=DB.products.find(x=>x.id===id)||DB.products[1];
  const pkgs=DB.packages.filter(x=>x.product===p.name);
  openModal({title:'采购 Token 商品',w:'xl',body:`
    <div class="steps"><div class="step on"><span class="sn">1</span>选择商品</div><div class="step-line"></div>
      <div class="step"><span class="sn">2</span>选择计费方式</div><div class="step-line"></div>
      <div class="step"><span class="sn">3</span>确认订单</div><div class="step-line"></div>
      <div class="step"><span class="sn">4</span>开通服务</div></div>

    <div class="card mb16"><div class="card-h"><span class="ct">${p.name}</span><span class="cd">${p.code}</span><span class="ca">${statusTag(p.status)}</span></div><div class="card-b">
      <div class="sub mb12">${p.desc}</div>
      <div class="kv-grid">
        <div><div class="k">Input 单价</div><div class="v" style="font-size:16px">¥${p.inPrice.toFixed(2)}</div></div>
        <div><div class="k">Output 单价</div><div class="v" style="font-size:16px">¥${p.outPrice.toFixed(2)}</div></div>
        <div><div class="k">Cached 单价</div><div class="v" style="font-size:16px">¥${p.cachedPrice.toFixed(2)}</div></div>
        <div><div class="k">SLA</div><div class="v" style="font-size:16px">${p.sla}</div></div>
      </div>
    </div></div>

    <div class="sub mb8">选择计费方式</div>
    <div class="grid2 mb16">
      <label class="card" style="cursor:pointer;border-color:var(--brand);background:var(--brand2)">
        <div class="card-b"><div class="flex-c gap8 mb8"><input type="radio" name="buyType" checked><b>按量计费</b><span class="tag brand">推荐</span></div>
          <div class="sub">按实际 Token 消耗结算，无最低消费，随时可用</div>
          <div class="hint mt8">Input ¥${p.inPrice.toFixed(2)} / Output ¥${p.outPrice.toFixed(2)} 每百万 Token</div></div></label>
      <label class="card" style="cursor:pointer">
        <div class="card-b"><div class="flex-c gap8 mb8"><input type="radio" name="buyType"><b>套餐包</b></div>
          <div class="sub">预购 Token 额度，单价更优惠，适合稳定用量</div>
          <div class="hint mt8">${pkgs.length?pkgs.map(x=>`${x.name} ${x.price}`).join(' · '):'该商品暂无套餐'}</div></div></label>
    </div>

    <div class="form-grid">
      ${field('采购项目','<select class="sel w-full"><option>智能投研</option><option>知识库问答</option><option>智能客服</option></select>',true,'用量将按项目分别统计')}
      ${field('采购数量','<input class="inp w-full" value="2 亿 Token">',true)}
      ${field('服务周期','<select class="sel w-full"><option>1 个月</option><option selected>3 个月</option><option>6 个月</option><option>1 年</option></select>',true)}
      ${field('支付方式','<div class="radio-row"><label><input type="radio" name="pay" checked>账户余额</label><label><input type="radio" name="pay">对公转账</label><label><input type="radio" name="pay">线上支付</label></div>',true)}
      ${field('合同关联','<select class="sel w-full"><option>HT-2026-GX-001（框架协议）</option><option>新建合同</option></select>')}
      ${field('发票需求','<div class="chk-row"><label><input type="checkbox" checked>需要增值税专用发票</label></div>')}
    </div>

    <div class="card mt16"><div class="card-h"><span class="ct">订单摘要</span></div><div class="card-b">
      <div class="dl">
        <dt>商品</dt><dd>${p.name}</dd>
        <dt>计费方式</dt><dd>按量计费</dd>
        <dt>采购数量</dt><dd>2 亿 Token</dd>
        <dt>服务周期</dt><dd>3 个月</dd>
        <dt>预估金额</dt><dd><b style="font-size:16px">¥3,800.00</b></dd>
        <dt>可用余额</dt><dd>¥486,200.00</dd>
      </div>
    </div></div>`,
    okText:'提交采购申请',onOk:()=>{
      closeModal();
      DB.orders.unshift({id:'ORD-20261212-00'+(92+DB.orders.length),tenant:'国信证券',product:p.name,type:'按量',amount:'2 亿 Token',price:'¥3,800',status:'pending',created:'2026-12-12',expire:'-',pay:'待支付',contract:'HT-2026-GX-001'});
      toast('采购申请已提交，等待企业内审批','ok');
      setTimeout(()=>go('ent-order'),600);
    }});
}

/* ---------- 我的订单 ---------- */
PAGES['ent-order'] = () => {
  const st=sub('eo-st','all');
  const list=DB.orders.filter(o=>st==='all'||o.status===st);
  return `
  <div class="page-head"><div><div class="ph-t">我的订单</div>
    <div class="ph-d">采购申请、订单管理、订阅续费与退款。订单生效后自动开通服务并分配调用额度</div></div>
    <div class="ph-a"><button class="btn" onclick="go('ent-market')">🛒 继续采购</button>
      <button class="btn pri" onclick="openBuyModal('sku-general')">＋ 新建采购</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('全部订单',DB.orders.length,'笔','生效中 4 · 待处理 1 · 已过期 1','')}
    ${kpi('生效中订阅','4','个','专属 1 · 按量 2 · 套餐 1','')}
    ${kpi('累计采购','¥2.16','百万','','')}
    ${kpi('可用余额','¥486,200','','<span class="up">充足</span>','')}
  </div>

  ${card('','订单状态：待审批 → 待支付 → 开通中 → 生效中 → 已过期',`
    <div class="toolbar">
      <div class="seg"><button class="${st==='all'?'on':''}" onclick="setSub('eo-st','all')">全部</button>
        <button class="${st==='active'?'on':''}" onclick="setSub('eo-st','active')">生效中</button>
        <button class="${st==='pending'?'on':''}" onclick="setSub('eo-st','pending')">待处理</button>
        <button class="${st==='expired'?'on':''}" onclick="setSub('eo-st','expired')">已过期</button></div>
      <div class="sp"></div><span class="sub">共 ${list.length} 笔</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>订单号</th><th>Token 商品</th><th>类型</th><th>额度</th><th>金额</th><th>支付方式</th><th>合同</th><th>下单时间</th><th>到期时间</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${list.map(o=>`<tr>
        <td class="mono">${o.id}</td>
        <td class="cell-main">${o.product}</td>
        <td><span class="tag ${o.type==='专属服务'?'brand':o.type==='套餐'?'info':''}">${o.type}</span></td>
        <td>${o.amount}</td><td class="num">${o.price}</td><td>${o.pay}</td>
        <td class="mono sub">${o.contract}</td><td>${o.created}</td><td>${o.expire}</td>
        <td>${statusTag(o.status)}</td>
        <td class="act"><button class="link" onclick="orderDetail('${o.id}')">详情</button>
          ${o.status==='pending'?`<button class="link" onclick="payOrder('${o.id}')">支付</button>
            <button class="link danger" onclick="cancelOrder('${o.id}')">取消</button>`:''}
          ${o.status==='active'?`<button class="link" onclick="toast('续费申请已提交','ok')">续费</button>`:''}</td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}`;
};

function payOrder(id){
  const o=DB.orders.find(x=>x.id===id); if(!o) return;
  confirmBox('支付订单',`确认支付 <b>${o.price}</b>？支付后立即开通服务。`,()=>{
    closeModal(); o.status='active'; o.pay='账户余额'; o.expire='2027-03-12';
    render(); toast('支付成功，服务已开通','ok');
  },'确认支付');
}
function cancelOrder(id){
  const o=DB.orders.find(x=>x.id===id); if(!o) return;
  confirmBox('取消订单',`确定取消订单 <b>${o.id}</b>？`,()=>{
    closeModal(); o.status='expired'; render(); toast('订单已取消','warn');
  },'确认取消');
}

function orderDetail(id){
  const o=DB.orders.find(x=>x.id===id);
  openDrawer({title:'订单详情',sub:o.id,body:`
    <div class="card mb16"><div class="card-h"><span class="ct">订单进度</span><span class="ca">${statusTag(o.status)}</span></div><div class="card-b">
      <div class="tl">
        <div class="tl-i ok"><div class="tt">提交采购申请</div><div class="td">${o.created} · 张明远（国信证券）</div></div>
        <div class="tl-i ${o.status==='pending'?'on':'ok'}"><div class="tt">企业内部审批</div><div class="td">${o.status==='pending'?'待审批':'审批通过 · 财务负责人'}</div></div>
        <div class="tl-i ${o.status==='pending'?'':'ok'}"><div class="tt">支付</div><div class="td">${o.status==='pending'?'待支付':o.pay+' · 已完成'}</div></div>
        <div class="tl-i ${o.status==='active'?'ok':''}"><div class="tt">开通服务</div><div class="td">${o.status==='active'?'已分配租户额度与调用权限':'待支付后开通'}</div></div>
        <div class="tl-i ${o.status==='active'?'ok':''}"><div class="tt">服务交付中</div><div class="td">${o.status==='active'?'生效中 · 到期 '+o.expire:'待开通'}</div></div>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">订单信息</span></div><div class="card-b">
      <div class="dl">
        <dt>订单号</dt><dd class="mono">${o.id}</dd>
        <dt>Token 商品</dt><dd>${o.product}</dd>
        <dt>计费方式</dt><dd>${o.type}</dd>
        <dt>采购额度</dt><dd>${o.amount}</dd>
        <dt>订单金额</dt><dd><b>${o.price}</b></dd>
        <dt>支付方式</dt><dd>${o.pay}</dd>
        <dt>关联合同</dt><dd class="mono">${o.contract}</dd>
        <dt>下单时间</dt><dd>${o.created}</dd>
        <dt>到期时间</dt><dd>${o.expire}</dd>
      </div></div></div>
    <div class="card"><div class="card-h"><span class="ct">开通的服务</span></div><div class="card-b">
      ${o.status==='active'?`<div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">✓</div>
        <div class="li-t"><div class="t">${o.product}</div><div class="d">可创建 API Key 调用 · 按项目统计用量</div></div>
        <button class="btn sm pri" onclick="closeDrawer();go('ent-key')">创建 Key</button></div>`
      :'<div class="sub center" style="padding:12px">订单支付后自动开通服务</div>'}
    </div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button>${o.status==='pending'?`<button class="btn pri" onclick="closeDrawer();toast('支付成功，服务已开通','ok')">立即支付</button>`:''}`});
}

/* ---------- API Key 管理 ---------- */
PAGES['ent-key'] = () => {
  return `
  <div class="page-head"><div><div class="ph-t">API Key 管理</div>
    <div class="ph-d">密钥仅在创建时完整展示一次，平台只存储安全哈希。可按商品、项目、IP、有效期与配额精细控制</div></div>
    <div class="ph-a"><button class="btn" onclick="openDocModal()">📖 API 文档</button>
      <button class="btn pri" onclick="openKeyModal()">＋ 创建 API Key</button></div></div>

  ${alert_('warn','<b>安全提示：</b>完整密钥仅在创建时展示一次，请立即妥善保存。平台数据库仅保存安全哈希或等效不可逆凭证，无法恢复明文。密钥泄露时请立即禁用或重置。')}

  <div class="kpi-grid mb16">
    ${kpi('API Key',DB.apiKeys.length,'个','启用 3 · 停用 1','')}
    ${kpi('今日调用','48,204','次','',sparkline([32000,36500,39800,42100,44200,46300,48204]))}
    ${kpi('今日消耗','1.82','亿 Token','','')}
    ${kpi('限流触发','12','次','RPM/TPM 限流','')}
  </div>

  ${card('','密钥权限受商品订阅约束，只能调用已购商品授权的模型',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>密钥名称</th><th>密钥</th><th>所属项目</th><th>可调用商品</th><th class="num">RPM</th><th class="num">TPM</th><th>额度</th><th>已用</th><th>IP 白名单</th><th>有效期</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.apiKeys.map(k=>`<tr>
        <td class="cell-main">${k.name}</td>
        <td><span class="mono">${k.key}</span> <span class="copy" onclick="copyText('${k.key}')" title="复制">⧉</span></td>
        <td>${k.project}</td><td><span class="tag ghost">${k.product.replace('百舸','')}</span></td>
        <td class="num">${fmt(k.rpm)}</td><td class="num">${fmt(k.tpm)}</td>
        <td>${k.quota}</td><td class="num">${k.used}</td>
        <td class="mono sub">${k.ip}</td><td class="sub">${k.expire}</td>
        <td>${k.status==='on'?statusTag('success'):statusTag('off')}</td>
        <td class="act"><button class="link" onclick="keyDetail('${k.id}')">详情</button>
          <button class="link" onclick="confirmBox('重置密钥','重置后原密钥立即失效，使用原密钥的请求将被拒绝。确定重置 <b>${k.name}</b>？',()=>{closeModal();toast('密钥已重置，请重新保存新密钥','warn')},'确认重置')">重置</button>
          <button class="link ${k.status==='on'?'danger':''}" onclick="toggleKey('${k.id}')">${k.status==='on'?'禁用':'启用'}</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np')}

  <div class="grid2 mt16">
    ${card('快速接入','只需替换 Base URL 与 API Key',`
      <div class="sub mb8">Base URL</div>
      <div class="flex-c gap8 mb12"><input class="inp f1 mono" readonly value="https://api.baige.ai/v1"><button class="btn" onclick="copyText('https://api.baige.ai/v1')">复制</button></div>
      <div class="code" style="font-size:12px">${codeSample('Qwen3-72B','sk-baige-8f3a••••a91c','baige-general')}</div>`)}
    ${card('密钥安全策略','平台强制执行的安全约束',`
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">🔐</div>
        <div class="li-t"><div class="t">仅存储哈希</div><div class="d">完整密钥仅创建时展示一次</div></div>${statusTag('success')}</div>
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">🛡️</div>
        <div class="li-t"><div class="t">IP 白名单</div><div class="d">限制调用来源，支持 CIDR</div></div>${statusTag('success')}</div>
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">⏱️</div>
        <div class="li-t"><div class="t">有效期</div><div class="d">到期自动失效</div></div>${statusTag('success')}</div>
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">📊</div>
        <div class="li-t"><div class="t">配额与限流</div><div class="d">RPM / TPM / 总额度三重控制</div></div>${statusTag('success')}</div>
      <div class="list-row"><div class="li-ic" style="background:var(--ok2);color:var(--ok)">📝</div>
        <div class="li-t"><div class="t">操作审计</div><div class="d">创建、重置、禁用均记录审计日志</div></div>${statusTag('success')}</div>`)}
  </div>`;
};

function toggleKey(id){ const k=DB.apiKeys.find(x=>x.id===id); k.status=k.status==='on'?'off':'on'; render(); toast(`密钥「${k.name}」已${k.status==='on'?'启用':'禁用'}`,k.status==='on'?'ok':'warn'); }
function keyDetail(id){
  const k=DB.apiKeys.find(x=>x.id===id);
  openDrawer({title:k.name,sub:k.project,body:`
    <div class="kv-grid mb16">
      <div><div class="k">RPM 限制</div><div class="v" style="font-size:16px">${fmt(k.rpm)}</div></div>
      <div><div class="k">TPM 限制</div><div class="v" style="font-size:16px">${fmt(k.tpm)}</div></div>
      <div><div class="k">额度</div><div class="v" style="font-size:15px">${k.quota}</div></div>
      <div><div class="k">已用</div><div class="v" style="font-size:15px">${k.used}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">密钥配置</span><span class="ca">${k.status==='on'?statusTag('success'):statusTag('off')}</span></div><div class="card-b">
      <div class="dl">
        <dt>密钥</dt><dd class="mono">${k.key} <span class="copy" onclick="copyText('${k.key}')">⧉ 复制</span></dd>
        <dt>所属项目</dt><dd>${k.project}</dd>
        <dt>可调用商品</dt><dd>${k.product}</dd>
        <dt>IP 白名单</dt><dd class="mono">${k.ip}</dd>
        <dt>创建时间</dt><dd>${k.created}</dd>
        <dt>有效期至</dt><dd>${k.expire}</dd>
      </div></div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">近 7 天调用量</span></div><div class="card-b">
      ${barChart([6200,7100,7800,8200,7600,5900,4820],['周一','周二','周三','周四','周五','周六','周日'],{h:180})}
    </div></div>
    <div class="card"><div class="card-h"><span class="ct">调用示例</span></div><div class="card-b np">
      <div class="code" style="border-radius:0">${codeSample('DeepSeek-V3',k.key,'baige-exclusive-gx')}</div></div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn danger" onclick="closeDrawer();toggleKey('${k.id}')">${k.status==='on'?'禁用密钥':'启用密钥'}</button>`});
}
function openKeyModal(){
  openModal({title:'创建 API Key',w:'lg',body:`
    <div class="form-grid">
      ${field('密钥名称','<input class="inp w-full" placeholder="如 生产环境主密钥">',true)}
      ${field('所属项目','<select class="sel w-full"><option>智能投研</option><option>知识库问答</option><option>智能客服</option></select>',true,'用量按项目分别统计')}
      ${field('可调用商品','<div class="chk-row">'+DB.products.filter(p=>['sku-excl','sku-embed'].includes(p.id)).map(p=>`<label><input type="checkbox" checked>${p.name}</label>`).join('')+'</div>',true,'仅已购商品可勾选，决定可调用的模型范围')}
      ${field('RPM 限制','<input class="inp w-full" type="number" value="600">',true,'每分钟请求数上限')}
      ${field('TPM 限制','<input class="inp w-full" type="number" value="2000000">',true,'每分钟 Token 数上限')}
      ${field('总额度','<input class="inp w-full" placeholder="留空表示不限制">',false,'超出后自动拒绝请求')}
      ${field('IP 白名单','<input class="inp w-full mono" placeholder="10.24.0.0/16, 192.168.1.0/24">',false,'多个 CIDR 用逗号分隔，留空表示不限')}
      ${field('有效期','<select class="sel w-full"><option>永久</option><option>1 个月</option><option selected>1 年</option></select>')}
    </div>
    <div class="alert warn mt16"><span class="ai">⚠️</span><div>创建成功后<b>完整密钥仅展示一次</b>，平台只保存哈希，无法找回。请立即复制并妥善保管。</div></div>`,
    okText:'创建密钥',onOk:()=>{
      const newKey='sk-baige-'+Math.random().toString(36).slice(2,6)+'****'+Math.random().toString(36).slice(2,6);
      closeModal();
      openModal({title:'密钥创建成功',w:'sm',body:`
        <div class="alert ok"><span class="ai">✅</span><div>请立即复制并妥善保管，<b>关闭后无法再次查看</b>。</div></div>
        <div class="sub mb8">完整密钥</div>
        <div class="flex-c gap8"><input class="inp f1 mono" readonly id="newKeyVal" value="${newKey}"><button class="btn pri" onclick="copyText('${newKey}')">复制</button></div>`,
        footer:`<button class="btn pri" id="modalOk">我已保存</button>`,onOk:()=>{
          DB.apiKeys.unshift({id:'k'+(DB.apiKeys.length+1),name:'新建密钥',key:newKey.slice(0,16)+'****'+newKey.slice(-4),project:'智能投研',product:'百舸专属 Token · 国信证券',rpm:600,tpm:2000000,quota:'无限制',used:'0 Token',status:'on',created:'2026-12-12',expire:'2027-12-12',ip:'不限'});
          closeModal(); render(); toast('API Key 已创建','ok');
        }});
    }});
}
function openDocModal(){
  openModal({title:'API 接入文档',w:'xl',body:`
    <div class="sub mb12">优先兼容 OpenAI API 生态，开发者只需更换 Base URL 与 API Key</div>
    <div class="grid2 mb16">
      <div><div class="sub mb8">Base URL</div><div class="flex-c gap8"><input class="inp f1 mono" readonly value="https://api.baige.ai/v1"><button class="btn" onclick="copyText('https://api.baige.ai/v1')">复制</button></div></div>
      <div><div class="sub mb8">认证方式</div><input class="inp w-full mono" readonly value="Authorization: Bearer sk-baige-xxx"></div>
    </div>
    <div class="sub mb8">接口列表</div>
    <div class="tbl-wrap mb16"><table class="tbl"><thead><tr><th>接口</th><th>用途</th><th>支持</th></tr></thead><tbody>
      <tr><td class="mono">GET /v1/models</td><td>查询可用模型</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">POST /v1/chat/completions</td><td>对话推理（支持流式）</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">POST /v1/completions</td><td>文本补全</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">POST /v1/embeddings</td><td>向量生成</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">POST /v1/responses</td><td>统一响应接口</td><td>${statusTag('review')}</td></tr>
      <tr><td class="mono">POST /v1/batches</td><td>提交批量推理任务</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">GET /v1/batches/{id}</td><td>查询批量任务</td><td>${statusTag('success')}</td></tr>
      <tr><td class="mono">GET /v1/usage</td><td>查询用量</td><td>${statusTag('success')}</td></tr>
    </tbody></table></div>
    <div class="sub mb8">Python SDK 示例</div>
    <div class="code" style="font-size:12px">${codeSample('Qwen3-72B','sk-baige-8f3a••••a91c','baige-general')}</div>
    <div class="hr"></div>
    <div class="sub mb8">常见错误码</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>错误码</th><th>含义</th><th>处理建议</th></tr></thead><tbody>
      <tr><td class="mono">401</td><td>API Key 无效或已禁用</td><td>检查密钥状态与有效期</td></tr>
      <tr><td class="mono">403</td><td>无该商品调用权限</td><td>确认密钥绑定的商品与模型</td></tr>
      <tr><td class="mono">429</td><td>触发 RPM/TPM 限流</td><td>降低并发或申请提升配额</td></tr>
      <tr><td class="mono">402</td><td>额度不足或余额不足</td><td>充值或升级套餐</td></tr>
      <tr><td class="mono">503</td><td>推理服务暂时不可用</td><td>稍后重试，系统会自动故障转移</td></tr>
    </tbody></table></div>`,
    footer:`<button class="btn" onclick="closeModal()">关闭</button><button class="btn pri" onclick="closeModal();openApiTry()">在线调试</button>`});
}

/* ---------- 用量分析 ---------- */
PAGES['ent-usage'] = () => {
  const dim=sub('eu-dim','model');
  const dims={
    model:[['DeepSeek-V3',58.2,'1.06 亿'],['BGE-M3',24.1,'4,386 万'],['Qwen3-72B',12.4,'2,258 万'],['Qwen3-32B',5.3,'965 万']],
    product:[['百舸专属 Token · 国信证券',71.4,'1.30 亿'],['百舸向量 Token',24.1,'4,386 万'],['百舸通用 Token',4.5,'820 万']],
    project:[['智能投研',62.8,'1.14 亿'],['知识库问答',24.1,'4,386 万'],['智能客服',13.1,'2,386 万']],
    key:[['生产环境主密钥',52.4,'9,548 万'],['知识库检索',24.1,'4,386 万'],['投研 Agent 专用',18.2,'3,315 万'],['测试环境',5.3,'965 万']],
    dept:[['投研部',48.2,'8,778 万'],['技术部',31.4,'5,718 万'],['客服部',20.4,'3,716 万']]
  };
  const cur=dims[dim]||dims.model;
  return `
  <div class="page-head"><div><div class="ph-t">用量分析</div>
    <div class="ph-d">多维度 Token 消耗统计：按模型、商品、项目、API Key、部门与时间查看，支撑成本归因与预算管理</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('用量明细已导出 CSV','ok')">⬇ 导出明细</button>
      <button class="btn" onclick="go('ent-bill')">🧾 查看账单</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('本月消耗','1.82','亿 Token','<span class="up">▲ 8.4%</span> 较上月',sparkline([1.2,1.35,1.48,1.56,1.64,1.71,1.82]))}
    ${kpi('本月费用','¥92,180','','日均 ¥7,682','')}
    ${kpi('Input / Output','1.24 亿 / 3,180 万','Token','输入输出比 1:0.26','')}
    ${kpi('缓存命中率','12.9','%','节省 ¥3,840','')}
    ${kpi('调用成功率','99.72','%','超时 0.21% · 失败 0.07%','')}
    ${kpi('平均 TTFT','0.31','秒','','')}
  </div>

  <div class="grid2 mb16">
    <div>${card('每日 Token 消耗','近 30 天',lineChart([420,456,489,512,498,534,567,521,548,589,612,596,634,658,621,675,698,682,712,745,723,756,789,812,798,834,856,821,867,892],
      ['12/1','12/4','12/7','12/10','12/12'],{h:210}))}</div>
    <div>${card('每日费用','元 · 近 30 天',barChart([2140,2380,2510,2690,2480,2760,2930,2640,2890,3120,3340,3180,3520,3710,3390,3840,4020,3890,4150,4380,4120,4490,4760,4930,4710,5120,5340,4980,5460,5690],
      ['12/1','12/6','12/11','12/16','12/21','12/26'],{h:210,color:'#12a150'}))}</div>
  </div>

  <div class="grid-sb mb16">
    <div>${card('用量构成','按维度拆解',`
      <div class="tabs" style="margin-bottom:14px">
        ${[['model','模型'],['product','商品'],['project','项目'],['key','API Key'],['dept','部门']].map(d=>`<button class="${dim===d[0]?'on':''}" onclick="setSub('eu-dim','${d[0]}')">${d[1]}</button>`).join('')}
      </div>
      ${hbar(cur.map(c=>({k:c[0],v:c[1],label:`${c[2]} · ${c[1]}%`})))}
      <div class="hr"></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>${['模型','商品','项目','API Key','部门'][['model','product','project','key','dept'].indexOf(dim)]}</th><th class="num">Token 用量</th><th class="num">占比</th><th class="num">费用</th><th class="num">请求数</th></tr></thead>
      <tbody>${cur.map((c,i)=>`<tr><td class="cell-main">${c[0]}</td><td class="num">${c[2]}</td><td class="num">${c[1]}%</td>
        <td class="num">¥${(92180*c[1]/100).toLocaleString('zh-CN',{maximumFractionDigits:0})}</td>
        <td class="num">${fmt(Math.round(48204*c[1]/100))}</td></tr>`).join('')}</tbody></table></div>`)}</div>
    <div>
      ${card('输入输出比例','本月',`<div class="flex-c gap12">
        ${donut([{v:79.6,c:'#2f6bff'},{v:20.4,c:'#12a150'}],{size:140,center:'1.82亿',sub:'Token'})}
        <div class="f1">
          <div class="list-row" style="padding:8px 0"><span class="tag brand">Input</span><div class="f1"></div><b>1.24 亿</b></div>
          <div class="list-row" style="padding:8px 0"><span class="tag ok">Output</span><div class="f1"></div><b>3,180 万</b></div>
          <div class="list-row" style="padding:8px 0"><span class="tag info">Cached</span><div class="f1"></div><b>2,350 万</b></div>
        </div></div>`)}
      <div class="mt16">${card('额度与预算','实时监控',`
        <div class="sub mb8">专属 Token 额度</div>
        <div class="pbar mb12"><div class="bar ok"><i style="width:46%"></i></div><span>46%</span></div>
        <div class="sub mb8">向量 Token 额度</div>
        <div class="pbar mb12"><div class="bar"><i style="width:24%"></i></div><span>24%</span></div>
        <div class="sub mb8">本月预算 ¥120,000</div>
        <div class="pbar mb12"><div class="bar warn"><i style="width:77%"></i></div><span>77%</span></div>
        <div class="hint">预算使用率 77%，预计月底达到 96%。建议提前扩容预算。</div>`)}</div>
    </div>
  </div>`;
};

/* ---------- 账单与充值 ---------- */
PAGES['ent-bill'] = () => {
  const tab=sub('eb-tab','bill');
  return `
  <div class="page-head"><div><div class="ph-t">账单与充值</div>
    <div class="ph-d">账单可关联原始请求与用量流水，支持三方对账（请求日志 / Usage / 账单）。Token 额度与账户金额是两种独立资产</div></div>
    <div class="ph-a"><button class="btn" onclick="toast('账单已导出 PDF','ok')">⬇ 导出账单</button>
      <button class="btn pri" onclick="openRechargeModal()">＋ 账户充值</button></div></div>

  <div class="kpi-grid mb16">
    ${kpi('账户余额','¥486,200','','可用余额','')}
    ${kpi('冻结金额','¥12,000','','预授权冻结','')}
    ${kpi('本月应付','¥92,180','','<span class="dn">待支付</span>','')}
    ${kpi('上月实付','¥186,420','','已支付','')}
    ${kpi('Token 额度','1.84','亿 Token','购买 + 赠送','')}
  </div>

  <div class="tabs">
    <button class="${tab==='bill'?'on':''}" onclick="setSub('eb-tab','bill')">账单列表</button>
    <button class="${tab==='detail'?'on':''}" onclick="setSub('eb-tab','detail')">费用明细</button>
    <button class="${tab==='recon'?'on':''}" onclick="setSub('eb-tab','recon')">对账中心</button>
    <button class="${tab==='invoice'?'on':''}" onclick="setSub('eb-tab','invoice')">发票管理</button>
    <button class="${tab==='flow'?'on':''}" onclick="setSub('eb-tab','flow')">账户流水</button>
  </div>

  ${tab==='bill'? card('','账单锁定后不可修改，如需调整需走审批流程',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>账单号</th><th>账期</th><th>类型</th><th class="num">Input</th><th class="num">Output</th><th class="num">Cached</th><th class="num">应付金额</th><th>出账日期</th><th>状态</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.bills.map(b=>`<tr>
        <td class="mono">${b.id}</td><td>${b.period}</td><td>${b.type}</td>
        <td class="num">${b.in}</td><td class="num">${b.out}</td><td class="num">${b.cached}</td>
        <td class="num"><b>${b.amount}</b></td><td>${b.date}</td>
        <td>${statusTag(b.status)}</td>
        <td class="act"><button class="link" onclick="billDetail('${b.id}')">明细</button>
          <button class="link" onclick="toast('账单已下载','ok')">下载</button>
          ${b.status==='unpaid'?`<button class="link" onclick="payBill('${b.id}')">支付</button>`:''}
          <button class="link" onclick="setSub('eb-tab','recon')">对账</button></td>
      </tr>`).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='detail'? card('费用明细','每条计费明细可追溯到原始请求与用量流水',`
    <div class="toolbar">
      <input class="inp w" placeholder="搜索请求 ID / 商品">
      <select class="sel"><option>全部商品</option>${DB.products.map(p=>`<option>${p.name}</option>`).join('')}</select>
      <select class="sel"><option>全部项目</option><option>智能投研</option><option>知识库问答</option></select>
      <div class="sp"></div><span class="sub">共 48,204 条</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>请求 ID</th><th>时间</th><th>商品</th><th>模型</th><th>项目</th><th class="num">Input</th><th class="num">Output</th><th class="num">Cached</th><th class="num">单价版本</th><th class="num">金额</th><th class="act">操作</th></tr></thead>
      <tbody>${DB.requests.slice(0,8).map(r=>{
        const p=DB.products.find(x=>x.name===r.product)||DB.products[0];
        const amt=r.in/1e6*p.inPrice+r.out/1e6*p.outPrice+r.cached/1e6*p.cachedPrice;
        return `<tr>
          <td class="mono">${r.id}</td><td class="mono sub">${r.time}</td>
          <td>${r.product}</td><td>${r.model}</td><td>${r.project}</td>
          <td class="num">${fmt(r.in)}</td><td class="num">${fmt(r.out)}</td><td class="num">${r.cached?fmt(r.cached):'-'}</td>
          <td class="num mono sub">v1.2</td><td class="num">${yuan(amt)}</td>
          <td class="act"><button class="link" onclick="requestDetail('${r.id}')">追溯</button></td>
        </tr>`}).join('')}</tbody></table></div>`,'','np'):''}

  ${tab==='recon'? card('三方对账','请求日志 / Usage / 账单三方核对，确保计量准确、计费无误',`
    <div class="alert ok"><span class="ai">✅</span><div><b>本月对账结果：一致。</b>请求日志 48,204 条 · Usage 记录 48,204 条 · 账单明细 48,204 条，差异 0 条。</div></div>
    <div class="kpi-grid mb16">
      ${kpi('请求日志','48,204','条','服务端执行记录','')}
      ${kpi('Usage 记录','48,204','条','模型上报用量','')}
      ${kpi('账单明细','48,204','条','计费结果','')}
      ${kpi('差异','0','条','<span class="up">完全一致</span>','')}
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>对账项</th><th>请求日志</th><th>Usage 记录</th><th>账单明细</th><th>差异</th><th>结论</th></tr></thead>
      <tbody>
        <tr><td class="cell-main">记录条数</td><td class="num">48,204</td><td class="num">48,204</td><td class="num">48,204</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr><td class="cell-main">Input Tokens</td><td class="num">124,180,420</td><td class="num">124,180,420</td><td class="num">124,180,420</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr><td class="cell-main">Output Tokens</td><td class="num">31,802,110</td><td class="num">31,802,110</td><td class="num">31,802,110</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr><td class="cell-main">Cached Tokens</td><td class="num">23,504,800</td><td class="num">23,504,800</td><td class="num">23,504,800</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr><td class="cell-main">超时请求</td><td class="num">101</td><td class="num">101</td><td class="num">0（不计费）</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr><td class="cell-main">冲正记录</td><td class="num">3</td><td class="num">3</td><td class="num">3</td><td class="num">0</td><td>${statusTag('success')}</td></tr>
        <tr style="background:#fafbfc"><td class="cell-main">对账结论</td><td colspan="3" class="center">三方数据完全一致</td><td class="num"><b>0</b></td><td><span class="tag ok"><i class="dot"></i>通过</span></td></tr>
      </tbody></table></div>`,'','np'):''}

  ${tab==='invoice'? card('发票管理','增值税专用发票申请与开具',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>申请单号</th><th>关联账单</th><th>金额</th><th>发票类型</th><th>抬头</th><th>申请时间</th><th>开具状态</th><th class="act">操作</th></tr></thead>
      <tbody>
        <tr><td class="mono">INV-202612-001</td><td class="mono">BILL-202611-GX</td><td class="num">¥186,420.00</td><td>增值税专用发票</td><td>国信证券股份有限公司</td><td>2026-12-02</td><td>${statusTag('success')}</td><td class="act"><button class="link" onclick="toast('发票已下载','ok')">下载</button></td></tr>
        <tr><td class="mono">INV-202612-002</td><td class="mono">BILL-202612-GX</td><td class="num">¥92,180.00</td><td>增值税专用发票</td><td>国信证券股份有限公司</td><td>2026-12-12</td><td>${statusTag('review')}</td><td class="act"><button class="link" onclick="toast('已催办开票','ok')">催办</button></td></tr>
      </tbody></table></div>
    <div class="mt16"><button class="btn pri" onclick="openInvoiceModal()">＋ 申请发票</button></div>`,'','np'):''}

  ${tab==='flow'? card('账户流水','所有余额与额度变化可追溯',`
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>时间</th><th>类型</th><th>说明</th><th class="num">变动金额</th><th class="num">变动额度</th><th class="num">余额</th><th>关联单据</th></tr></thead>
      <tbody>
        <tr><td class="mono sub">2026-12-12 18:42</td><td><span class="tag">消费扣减</span></td><td>Token 消耗（智能投研）</td><td class="num">-¥1,284.20</td><td class="num">-2,140 万</td><td class="num">¥486,200.00</td><td class="mono sub">BILL-202612-GX</td></tr>
        <tr><td class="mono sub">2026-12-12 12:10</td><td><span class="tag warn">额度冻结</span></td><td>批量任务预授权</td><td class="num">-¥12,000.00</td><td class="num">-</td><td class="num">¥487,484.20</td><td class="mono sub">bat-20261212-01</td></tr>
        <tr><td class="mono sub">2026-12-11 09:30</td><td><span class="tag ok">充值</span></td><td>对公转账到账</td><td class="num">+¥500,000.00</td><td class="num">-</td><td class="num">¥499,484.20</td><td class="mono sub">PAY-20261211-003</td></tr>
        <tr><td class="mono sub">2026-12-01 10:00</td><td><span class="tag brand">额度发放</span></td><td>专属 Token 年度额度</td><td class="num">-¥2,160,000.00</td><td class="num">+2 亿</td><td class="num">-</td><td class="mono sub">ORD-20261212-0091</td></tr>
        <tr><td class="mono sub">2026-11-30 23:59</td><td><span class="tag info">账单支付</span></td><td>11 月账单</td><td class="num">-¥186,420.00</td><td class="num">-</td><td class="num">-</td><td class="mono sub">BILL-202611-GX</td></tr>
      </tbody></table></div>`,'','np'):''}`;
};

function payBill(id){
  const b=DB.bills.find(x=>x.id===id); if(!b) return;
  confirmBox('支付账单',`确认支付 <b>${b.amount}</b>？将从账户余额扣除。`,()=>{
    closeModal(); b.status='paid'; b.date='2026-12-12';
    render(); toast('账单已支付','ok');
  },'确认支付');
}

function billDetail(id){
  const b=DB.bills.find(x=>x.id===id);
  openDrawer({title:'账单明细 · '+b.id,sub:b.period,body:`
    <div class="kv-grid mb16">
      <div><div class="k">Input</div><div class="v" style="font-size:15px">${b.in}</div></div>
      <div><div class="k">Output</div><div class="v" style="font-size:15px">${b.out}</div></div>
      <div><div class="k">Cached</div><div class="v" style="font-size:15px">${b.cached}</div></div>
      <div><div class="k">应付金额</div><div class="v" style="font-size:15px">${b.amount}</div></div>
    </div>
    <div class="card mb16"><div class="card-h"><span class="ct">费用构成</span></div><div class="card-b">
      ${hbar([
        {k:'Input Tokens 费用',v:62.4,label:'¥57,520'},
        {k:'Output Tokens 费用',v:31.2,label:'¥28,760'},
        {k:'Cached Tokens 费用',v:4.1,label:'¥3,780'},
        {k:'专属资源服务费',v:2.3,label:'¥2,120'}
      ])}
    </div></div>
    <div class="card mb16"><div class="card-h"><span class="ct">按商品汇总</span></div><div class="card-b np">
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>商品</th><th class="num">Input</th><th class="num">Output</th><th class="num">金额</th></tr></thead><tbody>
        <tr><td class="cell-main">百舸专属 Token · 国信证券</td><td class="num">8,420 万</td><td class="num">2,180 万</td><td class="num">¥86,120.00</td></tr>
        <tr><td class="cell-main">百舸向量 Token</td><td class="num">4,000 万</td><td class="num">-</td><td class="num">¥4,000.00</td></tr>
        <tr><td class="cell-main">百舸通用 Token</td><td class="num">-</td><td class="num">-</td><td class="num">¥2,060.00</td></tr>
        <tr style="background:#fafbfc"><td class="cell-main">合计</td><td class="num">1.24 亿</td><td class="num">2,180 万</td><td class="num"><b>${b.amount}</b></td></tr>
      </tbody></table></div></div></div>
    <div class="card"><div class="card-h"><span class="ct">账单信息</span><span class="ca">${statusTag(b.status)}</span></div><div class="card-b">
      <div class="dl">
        <dt>账单号</dt><dd class="mono">${b.id}</dd>
        <dt>账期</dt><dd>${b.period}</dd>
        <dt>账单类型</dt><dd>${b.type}</dd>
        <dt>出账日期</dt><dd>${b.date}</dd>
        <dt>对账状态</dt><dd>${statusTag('success')} 三方一致</dd>
      </div></div></div>`,
    footer:`<button class="btn" onclick="closeDrawer()">关闭</button><button class="btn" onclick="toast('账单已下载','ok')">下载 PDF</button>${b.status==='unpaid'?`<button class="btn pri" onclick="closeDrawer();toast('账单已支付','ok')">立即支付</button>`:''}`});
}
function openRechargeModal(){
  openModal({title:'账户充值',w:'sm',body:`
    <div class="kv-grid mb16"><div><div class="k">当前可用余额</div><div class="v">¥486,200</div></div><div><div class="k">冻结金额</div><div class="v">¥12,000</div></div></div>
    <div class="form-grid">
      ${field('充值金额','<input class="inp w-full" type="number" value="500000">',true,'元')}
      ${field('支付方式','<div class="radio-row"><label><input type="radio" name="rc" checked>对公转账</label><label><input type="radio" name="rc">线上支付</label></div>',true)}
      ${field('付款凭证','<div style="border:1.5px dashed var(--line);border-radius:8px;padding:18px;text-align:center;background:#fafbfc;cursor:pointer" onclick="toast(&quot;已选择凭证文件&quot;,&quot;ok&quot;)"><div style="font-size:22px;opacity:.5">📎</div><div class="sub mt8">点击上传付款凭证</div></div>',false,'对公转账需上传凭证，财务确认后到账')}
      ${field('备注','<input class="inp w-full" placeholder="如 2027 年 Q1 预算">')}
    </div>
    <div class="alert info mt12"><span class="ai">ℹ️</span><div>充值金额进入<b>账户余额</b>，与 Token 额度是两种独立资产。消费时按商品价格规则从余额扣减。</div></div>`,
    okText:'提交充值',onOk:()=>{closeModal();toast('充值申请已提交，财务确认后到账','ok')}});
}
function openInvoiceModal(){
  openModal({title:'申请发票',w:'sm',body:`
    <div class="form-grid">
      ${field('关联账单','<select class="sel w-full"><option>BILL-202612-GX · ¥92,180.00</option><option>BILL-202611-GX · ¥186,420.00</option></select>',true)}
      ${field('发票类型','<div class="radio-row"><label><input type="radio" name="it" checked>增值税专用发票</label><label><input type="radio" name="it">普通发票</label></div>',true)}
      ${field('发票抬头','<input class="inp w-full" value="国信证券股份有限公司">',true)}
      ${field('税号','<input class="inp w-full mono" value="91440300192235XXXX">',true)}
      ${field('接收邮箱','<input class="inp w-full" value="finance@guosen.com.cn">',true)}
    </div>`,okText:'提交申请',onOk:()=>{closeModal();toast('发票申请已提交','ok')}});
}
