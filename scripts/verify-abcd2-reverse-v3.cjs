#!/usr/bin/env node
/**
 * abcd2-reverse-v3 专项验证器
 *
 * 通用 verify-plan-report.cjs 只验六步模板与数据一致性；本脚本补验
 * 「反向校验 v3」这层新增内容：S1 截图六志愿顺序、两套新顺序、填报窗口
 * 已关闭、Outram 迁校与 2024 无 S1、区间左右端口径、六校三年 COP、
 * 与 v2 对照、以及「Outram 放第 1 成本为零」的口径修正。
 */
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..');
const file = path.join(BASE, 'docs/reports/abcd2-reverse-v3-s1-choice-2026.html');
if (!fs.existsSync(file)) { console.error('✗ 报告不存在:', file); process.exit(2); }
const html = fs.readFileSync(file, 'utf8');
const strip = s => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const text = strip(html);

const R = JSON.parse(fs.readFileSync(path.join(BASE, 'data/_recommend-abcd2-reverse-v3.json'), 'utf8'));
const RESEARCH = JSON.parse(fs.readFileSync(path.join(BASE, 'data/research/abcd2-reverse-v3.json'), 'utf8'));
const STU = JSON.parse(fs.readFileSync(path.join(BASE, 'data/students/abcd2-reverse-v3.json'), 'utf8'));
const { PLANS } = require(path.join(BASE, 'data/plans/abcd2-reverse-v3.js'));

let pass = 0, fail = 0; const fails = [];
const t = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  ✅ ' + name + (detail ? ' — ' + detail : '')); }
  else { fail++; fails.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + detail : '')); }
};
const group = s => console.log('\n══ ' + s);
const short = n => String(n).replace(/ Secondary School| \(Secondary\)/, '');

/* 「方案 B / C」在对照表里先出现过；用 <h3> 锚定真正的方案章节再切段。 */
const planSeg = title => {
  const a = html.indexOf('<h3>' + title);
  if (a < 0) return '';
  const b = html.indexOf('<h3>', a + 5);
  return html.slice(a, b > a ? b : html.length);
};
const allowed = new Set([
  ...Object.keys(RESEARCH.schools), ...Object.keys(RESEARCH.swapIn),
].map(short));
const orderIn = title => [...planSeg(title).matchAll(/<b>([^<]+)<\/b>/g)]
  .map(m => m[1].trim()).filter(n => allowed.has(n)).slice(0, 6);

group('一、结构');
t('8 个章节锚点仍在', (html.match(/id="s[1-8]"/g) || []).length === 8);
t('div 标签闭合', (html.match(/<div\b/g) || []).length === (html.match(/<\/div>/g) || []).length);
t('含 v3 反向校验专节', text.includes('00 反向校验 v3：S1 截图六志愿逐条核对'));
t('无模板变量残留', !/(undefined|NaN|\[object Object\]|\{\{[^}]+\}\})/.test(text));
t('无错字「挥稿」', !text.includes('挥稿'));
t('报告标注 v3 学生', html.includes('<meta name="student" content="abcd2-reverse-v3">'));
t(`学生画像 AL 18 / PR / ${STU.home.postal} 一致`, STU.psle.al === 18 && STU.citizenship.status === 'PR' && html.includes(STU.home.postal));

group('二、三套顺序');
const expectA = Object.entries(RESEARCH.schools).sort((a, b) => a[1].familyRank - b[1].familyRank).map(([n]) => short(n));
const expectB = RESEARCH.alternativeOrders.B.order.map(short);
const expectC = RESEARCH.alternativeOrders.C.order.map(short);
const gotA = orderIn(PLANS.A.title), gotB = orderIn(PLANS.B.title), gotC = orderIn(PLANS.C.title);
t('方案 A = 截图顺序', JSON.stringify(gotA) === JSON.stringify(expectA), gotA.join(' → '));
t('方案 B = 六校不换的新顺序', JSON.stringify(gotB) === JSON.stringify(expectB), gotB.join(' → '));
t('方案 C = 换校新顺序', JSON.stringify(gotC) === JSON.stringify(expectC), gotC.join(' → '));
t('B/C 与原顺序不同', JSON.stringify(gotB) !== JSON.stringify(gotA) && JSON.stringify(gotC) !== JSON.stringify(gotA));
t('B/C 都把 Outram 留在第 1', gotB[0] === 'Outram' && gotC[0] === 'Outram');
t('B 把 Punggol 提到第 3、Springfield 提到第 5', gotB[2] === 'Punggol' && gotB[4] === 'Springfield');
t('C 新增 Hougang + Junyuan', gotC.includes('Hougang') && gotC.includes('Junyuan') && !gotC.includes('North Vista') && !gotC.includes('Naval Base'));
t('C 有三个余量 ≥2 的缓冲位', ['Hougang', 'Springfield', 'Junyuan'].every(n => {
  const x = [...R.pool, ...R.outOfReach].find(y => short(y.name) === n);
  return x && x.margin >= 2;
}));

group('三、填报时间与大盘');
t('写明窗口已关闭', /11-30 16:30，现已关闭|填报已结束/.test(text));
t('放榜暂定 12-18', text.includes('12-18'));
t('2026 考生数 40,906', text.includes('40,906'));
t('2024 龙年考生数 40,894', text.includes('40,894'));
t('两年差 12 人', /[+多差]\s*12\s*人/.test(text));
t('适合升读 98.5%', text.includes('98.5%'));
t('141 校参与 S1', text.includes('141'));
t('2–3 个较宽松志愿建议出现', /2–3\s*个/.test(text));
t('写明逐校学额不公开', /逐校 S1 学额.{0,20}没有|没有逐校 S1 学额|逐校学额不存在公开来源/.test(text));
t('全市均值 292 人/校且非承诺', text.includes('292 人/校') && text.includes('不是任何一所学校的承诺名额'));
t('Springfield 星号只写低位段', text.includes('PG1 低位段未招满') && text.includes('不能读成'));

group('四、区间左右端与六校事实');
t('写明右端才是 COP', /右端才是 COP|18 才是 COP/.test(text));
t('写明左端不是门槛', /不是门槛，只是去年恰好录到的最强分数|左端只是去年恰好录到的最好成绩/.test(text));
t('区间来自首位与末位录取学生', /第一和最后一名被派进该校的学生分数/.test(text));
for (const [name, rec] of Object.entries(RESEARCH.schools)) {
  const sn = short(name);
  const trend = rec.cop.map(c => c.status === 'no-s1'
    ? `${c.year} 无 S1 派位`
    : `${c.year} ${c.min}–${c.max}`).join(' → ');
  t(sn + ' COP 三年轨迹出现', html.includes(escHtml(trend)), trend);
  t(sn + ' 反向结论出现', text.includes(strip(rec.verdict).slice(0, 28)));
}
t('Outram 2024 无 S1 派位', text.includes('2024 无 S1 派位') && text.includes('不存在 COP'));
t('Outram 2025 PG3 9–17', text.includes('9–17'));
t('Outram 迁至 Anchorvale', text.includes('Anchorvale'));
t('Outram CCA 命中 3/5', /3\/5/.test(text));
t('Compassvale 2024/2025 14–18 稳定', text.includes('14–18 → 14–18') && text.includes('都稳定在 14–18'));
t('North Vista 2024 10–17 已写入', text.includes('2024 10–17'));
t('Punggol 13–19 两年相同', text.includes('13–19 → 13–19'));
t('Naval Base EAP 需中二校内选拔', /中二.{0,20}校内选拔|校内选拔.{0,20}中二/.test(text));
t('Springfield 10–22 且余量 +4', text.includes('10–22') && text.includes('+4'));
t('Mobile Robotics 是科目不是社团', /Mobile Robotics 是科目，不是机器人社团/.test(text));
t('AI 命中为科技类归类', /归为「AI\/科技」归类|归为「AI」命中/.test(text));
t('开放日节含已结束与未公布场次', text.includes('开放日（含已结束场次') && text.includes('Timing TBC'));

group('五、与 v2 对照与口径修正');
t('上一版报告名出现', text.includes('abcd2-reverse-v2-s1-choice-2026.html'));
t('上一版家长顺序六校齐全', RESEARCH.comparison.previousOrder.every(n => text.includes(n)));
t('对照表五列表头齐全', RESEARCH.comparison.heads.every(h => text.includes(h)));
t('给出更稳还是更险的明确判断', /合理但不算稳|更稳还是更险/.test(text));
t('更正 Outram 彩票位口径', /成本为零|梦想彩票位/.test(text) && /必输彩票位/.test(text));
t('更正 MOE 第 1 志愿先审口径', /第 1 志愿有学额就直接派入/.test(text));
t('不把稳校放梦想校前面', /把稳校放到梦想校前面/.test(text));

group('六、来源与负面断言');
t('来源条目数与研究数据一致', RESEARCH.sources.every(s => text.includes(s.title)));
t('不承诺录取', !/(一定|必然|百分之百)\s*(能进|录取)/.test(text));
t('不把 PR 写成与公民同权', /PR 同分输公民|PR 身份下|PR 下/.test(text));
t('不把扩招写成已确认', !/已确认扩招|确定扩招/.test(text));
t('迁校不等于扩招', /迁校不是扩招公告/.test(text));

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

console.log('\n══════════════════════════');
console.log(`${pass} 通过 / ${fail} 失败`);
if (fail) { console.log('失败项：' + fails.join('；')); process.exit(1); }
