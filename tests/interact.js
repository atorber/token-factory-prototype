'use strict';
// 交互回归测试：弹窗、抽屉、Tab 与筛选、角色切换、闭环引导、实时数据流、变更操作、搜索输入、流式响应等。
// 所有操作只修改页面内存中的模拟数据，刷新即还原，不产生任何持久化副作用。
const { open, sleep, finish } = require('./lib');

const modalCases = [
  ['res-cluster', 'openConnectModal()', '平台连接配置'],
  ['res-cluster', "openPoolModal('pool-prod')", '资源池配置'],
  ['model-list', 'openModelModal()', '注册模型'],
  ['model-list', 'openTokenizerModal()', 'Tokenizer 配置'],
  ['model-list', 'openTokenizerCalc()', 'Token 计算器'],
  ['model-deploy', 'openDeployModal()', '新建模型部署'],
  ['model-deploy', "openScaleModal('dep-001')", '扩缩容'],
  ['model-endpoint', 'openEndpointModal()', '发布 Endpoint'],
  ['model-endpoint', 'openServiceTest()', '在线服务测试'],
  ['model-eval', 'openEvalModal()', '新建评测任务'],
  ['prod-realtime', 'openPipelineModal()', '在线 Token 生产流水线'],
  ['prod-realtime', 'openApiTry()', '在线调用'],
  ['prod-batch', 'openBatchModal()', '新建批量任务'],
  ['prod-route', 'openRouteModal()', '新建路由规则'],
  ['prod-capacity', "openReserveModal('ep-ds-v3-hz')", '产能预留'],
  ['prod-capacity', 'openCapTestModal()', '产能压测'],
  ['goods-list', 'openProductModal()', '创建 Token 商品'],
  ['goods-list', 'openSkuConcept()', 'Token 商品模型'],
  ['goods-price', "openPriceModal('sku-general')", '调整价格'],
  ['goods-price', 'openCostModal()', '单位成本测算'],
  ['goods-package', 'openPackageModal()', '创建套餐'],
  ['ent-market', 'openCompareModal()', '商品对比'],
  ['ent-market', "openBuyModal('sku-general')", '采购 Token 商品'],
  ['ent-key', 'openKeyModal()', '创建 API Key'],
  ['ent-key', 'openDocModal()', 'API 接入文档'],
  ['ent-bill', 'openRechargeModal()', '账户充值'],
  ['ent-bill', 'openInvoiceModal()', '申请发票'],
  ['ops-tenant', 'openTenantModal()', '新增企业客户'],
  ['ops-tenant', "openQuotaModal('t-gx')", '发放额度'],
];

const drawerCases = [
  ['res-cluster', "clusterDetail('cls-hz-01')"],
  ['res-node', "nodeDetail('node-hz-01')"],
  ['model-list', "modelDetail('m-ds-v3')"],
  ['model-deploy', "deployDetail('dep-001')"],
  ['model-endpoint', "endpointDetail('ep-ds-v3-hz')"],
  ['model-eval', "evalDetail('ev-01')"],
  ['prod-realtime', "requestDetail('req-8f3a21')"],
  ['prod-batch', "batchDetail('bat-20261212-01')"],
  ['prod-capacity', "capDetail('ep-ds-v3-hz')"],
  ['goods-list', "productDetail('sku-general')"],
  ['ent-order', "orderDetail('ORD-20261212-0091')"],
  ['ent-key', "keyDetail('k1')"],
  ['ent-bill', "billDetail('BILL-202611-GX')"],
  ['ops-tenant', "tenantDetail('t-gx')"],
  ['ops-alert', "alertDetail('al-01')"],
];

// 这些片段只会出现在失败信息里；返回值含其中任意一个即判定为失败
const FAILURE_MARKS = ['NOT OPEN', 'undefined', 'EXCEPTION', '!BAD', 'too short', 'NO CHANGE', 'mismatch', 'false'];

(async () => {
  const { browser, page, errors } = await open();
  const results = [];
  const check = async (name, fn) => {
    const before = errors.length;
    let detail;
    try {
      detail = await fn();
    } catch (e) {
      detail = 'EXCEPTION: ' + e.message;
    }
    const jsErrors = errors.slice(before);
    const text = String(detail);
    const ok = jsErrors.length === 0 && !FAILURE_MARKS.some(mark => text.includes(mark));
    results.push({ name, ok, text, jsErrors });
  };

  const isModalOpen = () => page.evaluate(() => document.getElementById('mask').classList.contains('show'));
  const isDrawerOpen = () => page.evaluate(() => document.getElementById('drawer').classList.contains('show'));
  const closeAll = () => page.evaluate(() => { closeModal(); closeDrawer(); });
  // 回到干净状态并跳转，保证每个用例的起点一致
  const nav = route => page.evaluate(r => { S.flowOn = false; S.sub = {}; go(r); }, route);
  const call = expr => page.evaluate(e => { (0, eval)(e); }, expr);
  const clickModalOk = () => page.evaluate(() => document.getElementById('modalOk').click());
  const pageTextHasBadValue = () => page.evaluate(() => {
    const text = document.getElementById('content').innerText;
    return text.includes('undefined') || text.includes('NaN');
  });

  // ---------- 弹窗 ----------
  for (const [route, fn, title] of modalCases) {
    await check(`弹窗 ${fn}`, async () => {
      await nav(route); await sleep(120);
      await call(fn); await sleep(180);
      const opened = await isModalOpen();
      const info = await page.evaluate(() => {
        const modal = document.querySelector('#mask .modal');
        if (!modal) return { title: '', bad: false, len: 0, fields: 0 };
        const text = modal.innerText;
        return {
          title: (modal.querySelector('.mt') || {}).innerText || '',
          bad: text.includes('undefined') || text.includes('NaN'),
          len: text.length,
          fields: modal.querySelectorAll('input,select,textarea').length,
        };
      });
      await closeAll();
      if (!opened) return 'NOT OPEN';
      if (info.bad) return 'undefined/NaN in modal';
      if (info.len < 80) return 'too short: ' + info.len;
      if (!info.title.startsWith(title)) return `title mismatch: got "${info.title}" want prefix "${title}"`;
      return `OK "${info.title}" 表单字段=${info.fields}`;
    });
  }

  // ---------- 抽屉 ----------
  for (const [route, fn] of drawerCases) {
    await check(`抽屉 ${fn}`, async () => {
      await nav(route); await sleep(120);
      await call(fn); await sleep(330);
      const opened = await isDrawerOpen();
      const info = await page.evaluate(() => {
        const drawer = document.getElementById('drawer');
        const text = drawer.innerText;
        return {
          title: (drawer.querySelector('.mt') || {}).innerText || '',
          bad: text.includes('undefined') || text.includes('NaN'),
          len: text.length,
        };
      });
      await closeAll();
      if (!opened) return 'NOT OPEN';
      if (info.bad) return 'undefined/NaN';
      if (info.len < 150) return 'too short: ' + info.len;
      return `OK "${info.title}"（${info.len} 字符）`;
    });
  }

  // ---------- Tab 切换 ----------
  for (const route of ['res-cluster', 'model-list', 'model-endpoint', 'model-eval', 'prod-route', 'goods-price', 'ent-usage', 'ent-bill']) {
    await check(`Tab 切换 ${route}`, async () => {
      await nav(route); await sleep(150);
      const tabs = await page.evaluate(() => [...document.querySelectorAll('.tabs button')].map(b => b.innerText.replace(/[\d\s]+$/, '').trim()));
      const out = [];
      for (let i = 0; i < tabs.length; i++) {
        await page.evaluate(i => { document.querySelectorAll('.tabs button')[i].click(); }, i);
        await sleep(110);
        const bad = await pageTextHasBadValue() || await page.evaluate(() => document.getElementById('content').innerText.length < 200);
        out.push(tabs[i] + (bad ? '!BAD' : ''));
      }
      return out.join(' | ');
    });
  }

  await check('分段筛选', async () => {
    const out = [];
    for (const [route, selector] of [['ops-alert', '.seg button'], ['prod-batch', '.seg button'], ['prod-realtime', '.seg button'], ['res-node', '.seg button'], ['model-list', '.seg button']]) {
      await nav(route); await sleep(120);
      const count = await page.evaluate(s => document.querySelectorAll(s).length, selector);
      for (let i = 0; i < count; i++) {
        await page.evaluate((s, i) => { document.querySelectorAll(s)[i].click(); }, selector, i);
        await sleep(90);
        const bad = await pageTextHasBadValue() || await page.evaluate(() => document.getElementById('content').innerText.length < 150);
        if (bad) out.push(`${route}[${i}]!BAD`);
      }
      out.push(`${route}:${count}个`);
    }
    return out.join(' ');
  });

  await check('切换到企业视角', async () => {
    await page.evaluate(() => setRole('ent')); await sleep(200);
    const r = await page.evaluate(() => ({ route: S.route, nav: document.querySelectorAll('.nav-item').length }));
    return `route=${r.route} 导航项=${r.nav}`;
  });
  await check('切换到运营视角', async () => {
    await page.evaluate(() => setRole('ops')); await sleep(200);
    const r = await page.evaluate(() => ({ route: S.route, nav: document.querySelectorAll('.nav-item').length }));
    return `route=${r.route} 导航项=${r.nav}`;
  });
  await check('闭环引导条', async () => {
    await page.evaluate(() => { S.sub = {}; S.flowOn = true; go('res-cluster', { flowStep: true }); }); await sleep(200);
    const steps = await page.evaluate(() => document.querySelectorAll('.flowbar .fs').length);
    await page.evaluate(() => { document.querySelectorAll('.flowbar .fs')[4].click(); }); await sleep(200);
    const r = await page.evaluate(() => ({ route: S.route, done: S.flowDone.size }));
    return `步骤=${steps} 点击第5步→${r.route} 已完成=${r.done}`;
  });
  await check('实时数据流', async () => {
    await nav('prod-realtime'); await page.evaluate(() => { S.live = true; });
    const before = await page.evaluate(() => DB.requests.length);
    await sleep(9000);
    const after = await page.evaluate(() => DB.requests.length);
    // 后续用例需要稳定的页面，这里把实时刷新关掉
    await page.evaluate(() => { S.live = false; });
    return `${before}→${after} ${after > before ? 'OK' : 'NO CHANGE'}`;
  });

  // ---------- 变更操作（确认后模拟数据应发生变化）----------
  const confirmAndRead = async (route, openExpr, readExpr) => {
    await nav(route); await sleep(150);
    await call(openExpr); await sleep(180);
    await clickModalOk(); await sleep(250);
    return page.evaluate(readExpr);
  };
  await check('支付订单 payOrder', async () => {
    await nav('ent-order'); await page.evaluate(() => setSub('eo-st', 'pending')); await sleep(180);
    const before = await page.evaluate(() => DB.orders.filter(o => o.status === 'pending').length);
    await call("payOrder('ORD-20261211-0089')"); await sleep(180);
    await clickModalOk(); await sleep(250);
    const after = await page.evaluate(() => DB.orders.filter(o => o.status === 'pending').length);
    return `待支付 ${before}→${after}`;
  });
  await check('取消订单 cancelOrder', async () =>
    `status=${await confirmAndRead('ent-order', "cancelOrder('ORD-20261209-0083')", "DB.orders.find(o => o.id === 'ORD-20261209-0083').status")}`);
  await check('支付账单 payBill', async () =>
    `status=${await confirmAndRead('ent-bill', "payBill('BILL-202612-GX')", "DB.bills.find(b => b.id === 'BILL-202612-GX').status")}`);
  await check('取消批量任务 cancelBatch', async () => {
    const b = await confirmAndRead('prod-batch', "cancelBatch('bat-20261212-01')", "DB.batches.find(x => x.id === 'bat-20261212-01')");
    return `status=${b.status} eta=${b.eta}`;
  });
  await check('重试批量任务 retryBatch', async () => {
    const b = await confirmAndRead('prod-batch', "retryBatch('bat-20261209-03')", "DB.batches.find(x => x.id === 'bat-20261209-03')");
    return `status=${b.status} eta=${b.eta}`;
  });
  await check('商品下架 offShelfProduct', async () =>
    `status=${await confirmAndRead('goods-list', "offShelfProduct('sku-perf')", "DB.products.find(p => p.id === 'sku-perf').status")}`);
  await check('企业客户审核通过 approveTenant', async () => {
    const t = await confirmAndRead('ops-tenant', "approveTenant('t-zj')", "DB.tenants.find(x => x.id === 't-zj')");
    return `status=${t.status} cert=${t.cert}`;
  });
  await check('企业客户审核驳回 rejectTenant', async () => {
    await nav('ops-tenant'); await sleep(150);
    await call("rejectTenant('t-zj')"); await sleep(180);
    const opened = await isModalOpen();
    await clickModalOk(); await sleep(250);
    return `弹窗已打开=${opened}`;
  });
  await check('创建 API Key（两步弹窗）', async () => {
    await nav('ent-key'); await sleep(150);
    const before = await page.evaluate(() => DB.apiKeys.length);
    await call('openKeyModal()'); await sleep(160);
    await clickModalOk(); await sleep(300);
    const keyShown = await page.evaluate(() => !!document.getElementById('newKeyVal'));
    await clickModalOk(); await sleep(300);
    const after = await page.evaluate(() => DB.apiKeys.length);
    return `Key 数量 ${before}→${after} 已展示新密钥=${keyShown}`;
  });
  await check('部署模型', async () => {
    await nav('model-deploy'); await sleep(150);
    const before = await page.evaluate(() => DB.deployments.length);
    await call('openDeployModal()'); await sleep(160);
    await clickModalOk(); await sleep(1500);
    const after = await page.evaluate(() => DB.deployments.length);
    return `部署数 ${before}→${after}`;
  });
  await check('注册模型', async () => {
    await nav('model-list'); await sleep(150);
    const before = await page.evaluate(() => DB.models.length);
    await call('openModelModal()'); await sleep(160);
    await clickModalOk(); await sleep(1400);
    const after = await page.evaluate(() => DB.models.length);
    return `模型数 ${before}→${after}`;
  });
  await check('新建批量任务', async () => {
    await nav('prod-batch'); await sleep(150);
    const before = await page.evaluate(() => DB.batches.length);
    await call('openBatchModal()'); await sleep(160);
    await clickModalOk(); await sleep(1200);
    const after = await page.evaluate(() => DB.batches.length);
    return `任务数 ${before}→${after}`;
  });
  await check('采购商品生成订单', async () => {
    await nav('ent-market'); await sleep(150);
    const before = await page.evaluate(() => DB.orders.length);
    await call("openBuyModal('sku-general')"); await sleep(160);
    await clickModalOk(); await sleep(900);
    const after = await page.evaluate(() => DB.orders.length);
    return `订单数 ${before}→${after}`;
  });
  await check('确认告警 ackAlert', async () => {
    await nav('ops-alert'); await sleep(150);
    const before = await page.evaluate(() => DB.alerts.filter(a => a.status === 'open').length);
    await call("ackAlert('al-02')"); await sleep(220);
    const after = await page.evaluate(() => DB.alerts.filter(a => a.status === 'open').length);
    return `未处理 ${before}→${after}`;
  });
  await check('启停路由规则', async () => {
    await nav('prod-route'); await sleep(150);
    await call("r_toggle('rt-05')"); await sleep(220);
    return `state=${await page.evaluate(() => DB.routes.find(r => r.id === 'rt-05').state)}`;
  });
  await check('启停 API Key', async () => {
    await nav('ent-key'); await sleep(150);
    await call("toggleKey('k1')"); await sleep(220);
    return `status=${await page.evaluate(() => DB.apiKeys.find(k => k.id === 'k1').status)}`;
  });

  // ---------- 搜索输入（输入框不能因页面重绘而丢失焦点或内容）----------
  const typeInto = async (route, inputId, text) => {
    await nav(route); await sleep(200);
    await page.click('#' + inputId);
    await page.keyboard.type(text, { delay: 80 });
    await sleep(250);
    return page.evaluate(id => ({
      value: document.getElementById(id).value,
      rows: document.querySelectorAll('table.tbl tbody tr').length,
      focus: document.activeElement.id,
    }), inputId);
  };
  await check('搜索-模型仓库', async () => {
    const r = await typeInto('model-list', 'mlKw', 'Qwen');
    return `输入="${r.value}" 结果行=${r.rows} 焦点=${r.focus}`;
  });
  await check('搜索-商品管理', async () => {
    const r = await typeInto('goods-list', 'glKw', '批量');
    return `输入="${r.value}" 结果行=${r.rows}`;
  });
  await check('搜索-企业客户', async () => {
    const r = await typeInto('ops-tenant', 'otKw', '招商');
    return `输入="${r.value}" 结果行=${r.rows}`;
  });

  // ---------- 流式响应 ----------
  await check('Token 计算器', async () => {
    await nav('model-list'); await sleep(120);
    await call('openTokenizerCalc()'); await sleep(250);
    const tokens = await page.evaluate(() => document.getElementById('tkIn').textContent);
    await closeAll();
    return `inputTokens=${tokens}`;
  });
  await check('在线服务测试-流式输出', async () => {
    await nav('model-endpoint'); await sleep(120);
    await call('openServiceTest()'); await sleep(160);
    await call('runServiceTest()'); await sleep(2600);
    const info = await page.evaluate(() => ({
      len: document.getElementById('testOut').textContent.length,
      usage: document.getElementById('testUsage').style.display,
      inputTokens: document.getElementById('tu1').textContent,
    }));
    await closeAll();
    return `响应长度=${info.len} 用量区块=${info.usage} 输入Token=${info.inputTokens}`;
  });
  await check('在线调用-流式输出', async () => {
    await nav('prod-realtime'); await sleep(120);
    await call('openApiTry()'); await sleep(160);
    await call('runApiTry()'); await sleep(2600);
    const info = await page.evaluate(() => ({
      len: document.getElementById('tryOut').textContent.length,
      meta: !!document.getElementById('tryMeta').innerText,
    }));
    await closeAll();
    return `响应长度=${info.len} 元信息已显示=${info.meta}`;
  });

  // ---------- 全局交互 ----------
  await check('Esc 同时关闭弹窗和抽屉', async () => {
    await nav('model-list'); await sleep(120);
    await call("modelDetail('m-ds-v3')"); await sleep(300);
    await call('openTokenizerModal()'); await sleep(200);
    const state = () => page.evaluate(() => ({
      modal: document.getElementById('mask').classList.contains('show'),
      drawer: document.getElementById('drawer').classList.contains('show'),
    }));
    const before = await state();
    await page.keyboard.press('Escape'); await sleep(300);
    const after = await state();
    const ok = before.modal && before.drawer && !after.modal && !after.drawer;
    return ok ? '两者均已关闭' : `before=${JSON.stringify(before)} after=${JSON.stringify(after)}`;
  });
  await check('侧边栏折叠', async () => {
    await nav('ops-overview'); await sleep(150);
    const before = await page.evaluate(() => document.getElementById('side').offsetWidth);
    await call('toggleSide()'); await sleep(250);
    const collapsed = await page.evaluate(() => document.getElementById('side').offsetWidth);
    await call('toggleSide()'); await sleep(250);
    return `宽度 ${before}→${collapsed}`;
  });

  for (const r of results) {
    console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name.padEnd(36)} ${r.text}${r.jsErrors.length ? '  JS: ' + r.jsErrors.join(' | ') : ''}`);
  }
  await browser.close();
  finish('交互回归', results.filter(r => !r.ok).length, results.length, errors);
})();
