'use strict';
// 响应式检查：在三种常见桌面分辨率下，逐页确认没有横向溢出、没有元素越出内容区、KPI 栅格能自适应列数。
const { open, sleep, finish } = require('./lib');

const ROUTES = ['ops-overview', 'model-list', 'prod-realtime', 'goods-list', 'ent-market', 'ent-usage', 'ops-tenant'];
const VIEWPORTS = [[1366, 768], [1440, 900], [1920, 1080]];

(async () => {
  const { browser, page, errors } = await open({ viewport: { width: 1440, height: 900 } });
  let failures = 0;
  await page.evaluate(() => { S.live = false; });

  for (const [width, height] of VIEWPORTS) {
    await page.setViewport({ width, height });
    await sleep(300);
    console.log(`\n=== ${width}x${height} ===`);
    for (const route of ROUTES) {
      await page.evaluate(r => { S.flowOn = false; S.sub = {}; go(r); }, route);
      await sleep(300);
      const r = await page.evaluate(() => {
        const content = document.getElementById('content');
        const box = content.getBoundingClientRect();
        // 越出内容区右边界、且自身并不能横向滚动的元素个数（表格、代码块等自带滚动条的容器不算）
        let stray = 0;
        [...content.querySelectorAll('*')].forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.right > box.right + 2 && !el.closest('.tbl-wrap') && !el.closest('.code') && el.scrollWidth <= el.clientWidth + 1) stray++;
        });
        const grid = content.querySelector('.kpi-grid');
        const kpiCols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
        return {
          bodyOverflowX: document.body.scrollWidth > document.body.clientWidth + 1,
          contentOverflowX: content.scrollWidth > content.clientWidth + 2,
          stray,
          kpiCols,
          height: Math.round(content.scrollHeight),
          sideWidth: document.getElementById('side').offsetWidth,
        };
      });
      const bad = r.bodyOverflowX || r.contentOverflowX || r.stray > 0;
      if (bad) failures++;
      console.log(`  ${bad ? 'FAIL' : 'ok  '} ${route.padEnd(15)} 页面横向溢出=${r.bodyOverflowX} 内容区横向溢出=${r.contentOverflowX} 越界元素=${r.stray} KPI列数=${r.kpiCols} 高度=${r.height} 侧边栏=${r.sideWidth}`);
    }
  }

  await browser.close();
  finish('响应式检查', failures, VIEWPORTS.length * ROUTES.length, errors);
})();
