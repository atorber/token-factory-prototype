'use strict';
// 视觉布局审计：逐页检查元素越界、字号过小、空卡片、尺寸异常的图表、文字被裁切、KPI 卡片重叠。
const { open, sleep, finish } = require('./lib');

const ROUTES = ['ops-overview', 'ops-flow', 'res-cluster', 'res-node', 'model-list', 'model-deploy', 'model-endpoint', 'model-eval',
  'prod-realtime', 'prod-batch', 'prod-route', 'prod-capacity', 'goods-list', 'goods-price', 'goods-package',
  'ent-market', 'ent-order', 'ent-key', 'ent-usage', 'ent-bill', 'ops-tenant', 'ops-alert', 'ops-audit'];

(async () => {
  const { browser, page, errors } = await open({ viewport: { width: 1680, height: 1050 } });
  let failedPages = 0;
  await sleep(600);
  await page.evaluate(() => { S.live = false; }); // 关闭实时刷新，保证测量稳定

  for (const route of ROUTES) {
    await page.evaluate(r => { S.flowOn = false; S.sub = {}; go(r); }, route);
    await sleep(350);
    const report = await page.evaluate(() => {
      const out = { overlaps: [], offscreen: [], tiny: [], emptyCards: [], zeroSvg: [], cramped: [] };
      const content = document.getElementById('content');
      const box = content.getBoundingClientRect();
      const visible = [...content.querySelectorAll('*')].filter(el => {
        const style = getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0;
      });
      const describe = el => el.tagName + '.' + String(el.className).slice(0, 30);

      // 1) 超出内容区右边界、且自身并不能横向滚动的元素
      visible.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        if (rect.right > box.right + 2 && !el.closest('.tbl-wrap') && !el.closest('.code') && el.scrollWidth <= el.clientWidth + 1) {
          out.offscreen.push({ el: describe(el), over: Math.round(rect.right - box.right) });
        }
      });
      // 2) 过小的字号
      visible.forEach(el => {
        if (el.children.length === 0 && el.textContent.trim()) {
          const fontSize = parseFloat(getComputedStyle(el).fontSize);
          if (fontSize < 10.5) out.tiny.push({ el: describe(el), fontSize, text: el.textContent.trim().slice(0, 22) });
        }
      });
      // 3) 没有内容的卡片
      content.querySelectorAll('.card').forEach(card => {
        const body = card.querySelector('.card-b');
        if (body && body.innerText.trim().length < 4 && !body.querySelector('svg,input,table')) {
          out.emptyCards.push(String((card.querySelector('.ct') || {}).innerText || '(无标题)').slice(0, 30));
        }
      });
      // 4) 尺寸异常的图表
      content.querySelectorAll('svg.chart').forEach(svg => {
        const rect = svg.getBoundingClientRect();
        if (rect.width < 50 || rect.height < 40) out.zeroSvg.push({ width: Math.round(rect.width), height: Math.round(rect.height) });
      });
      // 5) 数值超出 KPI 卡片宽度
      content.querySelectorAll('.kpi').forEach(card => {
        const value = card.querySelector('.kv');
        if (value && value.scrollWidth > card.clientWidth + 2) out.cramped.push(value.textContent.trim().slice(0, 28));
      });
      // 6) 同一行的 KPI 卡片互相重叠
      const kpis = [...content.querySelectorAll('.kpi-grid > .kpi')];
      for (let i = 0; i < kpis.length; i++) {
        for (let j = i + 1; j < kpis.length; j++) {
          const a = kpis[i].getBoundingClientRect(), b = kpis[j].getBoundingClientRect();
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) {
            out.overlaps.push(`kpi${i} 与 kpi${j}`);
          }
        }
      }
      // 7) 不换行的文字被裁切
      content.querySelectorAll('.nowrap,.cell-main,.tag').forEach(el => {
        if (el.scrollWidth > el.clientWidth + 3) {
          const style = getComputedStyle(el);
          if (style.textOverflow !== 'ellipsis' && style.overflow !== 'hidden') out.cramped.push('裁切: ' + el.textContent.trim().slice(0, 28));
        }
      });
      out.stats = {
        elements: visible.length,
        tables: content.querySelectorAll('table.tbl').length,
        rows: content.querySelectorAll('table.tbl tbody tr').length,
        kpis: content.querySelectorAll('.kpi').length,
        svgs: content.querySelectorAll('svg').length,
        height: Math.round(content.scrollHeight),
      };
      return out;
    });

    const { stats, ...problems } = report;
    const problemCount = Object.values(problems).reduce((sum, list) => sum + list.length, 0);
    if (problemCount) {
      failedPages++;
      console.log(`\nFAIL ${route}`);
      for (const [kind, list] of Object.entries(problems)) {
        if (list.length) console.log(`  ${kind}: ${JSON.stringify(list.slice(0, 6))}`);
      }
    } else {
      console.log(`ok   ${route.padEnd(16)} 元素=${stats.elements} KPI=${stats.kpis} 表格=${stats.tables} 行=${stats.rows} SVG=${stats.svgs} 高度=${stats.height}`);
    }
  }

  console.log(`\n存在布局问题的页面：${failedPages} / ${ROUTES.length}`);
  await browser.close();
  finish('视觉布局审计', failedPages, ROUTES.length, errors);
})();
