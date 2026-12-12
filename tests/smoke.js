'use strict';
// 冒烟测试：逐个打开全部路由，检查能否正常渲染、页面文本有无 undefined/NaN、有无 JS 报错。
const { open, sleep, finish } = require('./lib');

const ROUTES = ['ops-overview', 'ops-flow', 'res-cluster', 'res-node', 'model-list', 'model-deploy', 'model-endpoint', 'model-eval',
  'prod-realtime', 'prod-batch', 'prod-route', 'prod-capacity', 'goods-list', 'goods-price', 'goods-package',
  'ent-market', 'ent-order', 'ent-key', 'ent-usage', 'ent-bill', 'ops-tenant', 'ops-alert', 'ops-audit'];

(async () => {
  const { browser, page, errors } = await open();
  let failures = 0;
  await sleep(800);
  for (const route of ROUTES) {
    const before = errors.length;
    await page.evaluate(id => { S.flowOn = false; go(id); }, route);
    await sleep(180);
    const info = await page.evaluate(() => {
      const content = document.getElementById('content');
      const text = content.innerText || '';
      return {
        len: text.length,
        kpis: content.querySelectorAll('.kpi').length,
        rows: content.querySelectorAll('table.tbl tbody tr').length,
        svg: content.querySelectorAll('svg').length,
        badText: text.includes('undefined') || text.includes('NaN'),
      };
    });
    const newErrors = errors.slice(before);
    const bad = newErrors.length > 0 || info.len < 200 || info.badText;
    if (bad) failures++;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${route.padEnd(16)} text=${String(info.len).padStart(6)} kpi=${String(info.kpis).padStart(2)} rows=${String(info.rows).padStart(3)} svg=${String(info.svg).padStart(2)}${info.badText ? ' [undefined/NaN]' : ''}${newErrors.length ? ' ' + newErrors.join(' | ') : ''}`);
  }
  await browser.close();
  finish('路由冒烟', failures, ROUTES.length, errors);
})();
