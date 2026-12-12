'use strict';
// 测试公共部分：定位原型文件和 Chrome，并提供统一的汇总出口（有失败或 JS 报错时进程以非 0 退出）。
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');

function findPrototype() {
  if (process.env.PROTOTYPE_HTML) return path.resolve(process.env.PROTOTYPE_HTML);
  const dist = path.join(ROOT, 'dist');
  const html = fs.existsSync(dist) ? fs.readdirSync(dist).filter(f => f.endsWith('.html')) : [];
  if (html.length !== 1) {
    throw new Error(`dist/ 中应当恰好有 1 个 HTML 文件，实际为：${html.join(', ') || '无'}；也可以用环境变量 PROTOTYPE_HTML 指定`);
  }
  return path.join(dist, html[0]);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find(p => fs.existsSync(p));
  if (!found) throw new Error('未找到 Chrome/Chromium，请用环境变量 CHROME_PATH 指定浏览器可执行文件路径');
  return found;
}

// 打开原型页面，返回 browser/page 以及累计的 JS 报错（未捕获异常 + console.error）
async function open(opts = {}) {
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport(opts.viewport || { width: 1600, height: 1000 });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  await page.goto('file://' + findPrototype(), { waitUntil: 'networkidle0' });
  return { browser, page, errors };
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// 打印汇总并设置退出码
function finish(name, failures, total, errors) {
  console.log(`\n${name}：${total - failures}/${total} 通过，JS 报错 ${errors.length} 个`);
  if (errors.length) console.log(errors.slice(0, 10).join('\n'));
  if (failures > 0 || errors.length > 0) process.exitCode = 1;
}

module.exports = { open, sleep, finish, findPrototype };
