import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('index.html', 'utf8');
const fail = (message) => { console.error('FAIL:', message); process.exitCode = 1; };
const assert = (condition, message) => condition || fail(message);

assert(/<html lang="zh-Hant">/.test(html), '頁面語系應為 zh-Hant');
assert(/<meta name="viewport"/.test(html), '缺少 viewport');
for (const id of ['top', 'ingredients', 'recipes', 'recent', 'timer', 'notes']) {
  assert(html.includes('id="' + id + '"'), '缺少必要區塊：' + id);
}
assert(html.includes('localStorage'), '找不到本機儲存功能');
assert(html.includes('資料可能不會保留'), '缺少本機資料保存說明');

const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
assert(scripts.length > 0, '找不到 inline JavaScript');
for (const [index, match] of scripts.entries()) {
  try { new vm.Script(match[1], { filename: 'index.html:inline-script-' + (index + 1) }); }
  catch (error) { fail('JavaScript 語法錯誤：' + error.message + '；位置：' + (error.stack || '').split('\\n').slice(0,3).join(' | ')); }
}

const names = [...html.matchAll(/^\['([^']+)'/gm)].map(match => match[1]);
assert(names.length >= 50, '食譜資料筆數少於預期：' + names.length);
assert(new Set(names).size === names.length, '食譜名稱有重複');
console.log('Ruby Kitchen QA:', process.exitCode ? 'failed' : 'passed', '| recipes:', names.length);
