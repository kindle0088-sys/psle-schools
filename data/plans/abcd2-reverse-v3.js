/**
 * abcd2-reverse-v3：S1 Portal 截图六志愿的反向校验（第三版）
 *
 * 画像与 abcd2 / v2 完全一致（AL 18 / PG3 / PR / Twin Waterfalls 65431
 * 不换乘公交 / 60 分钟 / 7 门学术兴趣 + 5 项 CCA）。截图顺序：
 *   Outram → Compassvale → North Vista → Punggol → Naval Base → Springfield
 * 本配置不改评分口径，只校验这组选择与顺序，和 v2 对照，给出 B/C 两套方案。
 *
 * 🔑 与 v2 的口径修正：余量 -1 的梦想校放第 1 是「免费彩票」，进不去会顺延到第 2，
 *    不会伤害后续；真正不能做的是把稳校放到梦想校前面——MOE 第 1 志愿有学额就直接派入。
 *    所以「Outram 是必输彩票位」应改成「Outram 概率很低，但放第 1 成本为零」。
 *
 * 事实源：data/research/abcd2-reverse-v3.json、data/psle-cohort.json、
 *         data/_recommend-abcd2-reverse-v3.json、data/cca-catalog.json
 * 判断层：本文件。改画像时这些文字必须重新人工核对。
 */
const R = require('../_recommend-abcd2-reverse-v3.json');
const RESEARCH = require('../research/abcd2-reverse-v3.json');
const COHORT = require('../psle-cohort.json');
const ALL = [...R.pool, ...R.outOfReach, ...R.singleSex];

const get = n => ALL.find(x => x.name === n);
const short = n => String(n).replace(/ Secondary School| \(Secondary\)/, '');
const fmt = m => (m == null ? '—' : m > 0 ? '+' + m : String(m));
const mOf = n => { const x = get(n); return x ? fmt(x.margin) : '—'; };
const cOf = n => { const x = get(n); return x && x.cop ? `${x.cop.min}–${x.cop.max}` : '—'; };
const gateOf = n => { const x = get(n); return x ? x.minutes : '—'; };
const fitOf = n => { const x = get(n); return x ? `${x.subjectFit}/7` : '—'; };
const totalOf = n => get(n) ? get(n).total : '—';
const researchOf = n => RESEARCH.schools[n] || (RESEARCH.swapIn || {})[n] || null;
const trendOf = n => {
  const rec = researchOf(n);
  if (!rec) return '—';
  return rec.cop.map(c => c.status === 'no-s1'
    ? `${c.year} 无 S1 派位`
    : `${c.year} ${c.min}–${c.max}`).join(' → ');
};
const namesOf = arr => arr.map(short).join(' → ');

const FAMILY = Object.entries(RESEARCH.schools)
  .sort((a, b) => a[1].familyRank - b[1].familyRank)
  .map(([name]) => name);
const OPT_B = RESEARCH.alternativeOrders.B.order;
const OPT_C = RESEARCH.alternativeOrders.C.order;
const ADDED_C = OPT_C.filter(n => !FAMILY.includes(n));
const DROPPED_C = FAMILY.filter(n => !OPT_C.includes(n));
const FAMILY_THICK = FAMILY.filter(n => { const x = get(n); return x && x.margin >= 2; });
const TIER = n => {
  const x = get(n);
  if (!x || x.margin <= 2) return '冲刺';
  return '匹配';
};

/** 方案 A = 截图顺序；B/C = 两套新顺序。逐条理由见 picks[].why。 */
const A = FAMILY, B = OPT_B, C = OPT_C;

const WHY = {
  'Outram Secondary School': '迁校后 19 分钟、CCA 命中 3/5（戏剧 + 游泳 + 设计创新），是兴趣最贴的一所；放第 1 当梦想彩票位，进不去自然顺延。',
  'Compassvale Secondary School': '现实首选：21 分钟、6/7 科目、机器人 + 戏剧双命中，2024/2025 PG3 都稳定在 14–18。',
  'North Vista Secondary School': '18 项 CCA、戏剧 + 科技类双命中、26 分钟；但 2024/2025 上限 17/18，AL 18 压线。',
  'Punggol Secondary School': '21 分钟、6/7 科目、英语戏剧社，Mobile Robotics 是全岛稀缺科目；第 4 位稍后。',
  'Naval Base Secondary School': 'Enhanced Art Programme 是 MOE 九校之一；但艺术不在孩子兴趣清单，EAP 还要中二校内选拔。',
  'Springfield Secondary School': '唯一真兜底：7/7 + 明确 Computing、余量 +4，当前 MOE 页面也有 English Drama。',
  'Hougang Secondary School': '7/7 命中且明确列 Computing，Speech and Drama 扎实、余量 +2；用它换掉第二个踩线位。',
  'Junyuan Secondary School': '余量 +3、综合分 79 最高，ALP 正是 Food Science；与 Springfield 搭成双缓冲。',
};
const RISK = {
  'Outram Secondary School': '2025 PG3 9–17，AL 18 比最后一名还差 1 分；2024 整年无 S1 派位，历史样本极短。PR 同分输公民。',
  'Compassvale Secondary School': '余量 0，AL 18 正好压在 2025 区间上端；Computing 只有 G1，G2/G3 组合要向学校确认。',
  'North Vista Secondary School': '2024 PG3 10–17、2025 11–18，连续两年压线；没有 Computing、没有机器人社团，DSA 十项全是体艺。',
  'Punggol Secondary School': '余量 +1；Mobile Robotics 是科目不是机器人社团；戏剧来自语言辩论社团。',
  'Naval Base Secondary School': '余量 +1、综合 70 为六校最低；EAP 中二校内选拔，S1 填报不等于进 EAP。',
  'Springfield Secondary School': '32 分钟公交；本地快照未登记 English Drama（当前 MOE 页面有）；PG1 星号不能读成 PG3 会降分。',
  'Hougang Secondary School': '32 分钟公交、步行 47 分钟；PG3 学生能否选 G3 Computing 要向学校确认。',
  'Junyuan Secondary School': 'Computing 只有 G1；余量 +3 是全池相对较稳，不是「稳录」。',
};
const makePicks = arr => arr.map((name, i) => ({
  name,
  slot: i + 1,
  tier: TIER(name),
  why: WHY[name] || (() => {
    const x = get(name);
    if (!x) return '';
    return `科目 ${fitOf(name)} 命中、余量 ${mOf(name)}、${gateOf(name)} 分钟。`;
  })(),
  risk: RISK[name] || `余量 ${mOf(name)}，PR 下不能当稳位。`,
}));

const PLANS = {
  hero: () => 'AL <b>18</b> · PG3 · PR · 邮编 <b>828765</b> · Twin Waterfalls（65431）不换乘公交 / 纯步行 ≤60 分钟。\n'
    + '这是<b>反向校验第三版</b>：校验 S1 Portal 截图的最终六志愿（Outram → Compassvale → North Vista → Punggol → Naval Base → Springfield）。\n'
    + '结论先说：<b>截图顺序不算错，但不算稳</b>——Outram 放第 1 是成本为零的梦想彩票，Compassvale 是现实首选；'
    + '真正的问题是整张表只有 <b>Springfield（+4）一所</b>余量 ≥2，头部三所都是 0/-1 的踩线位。'

  , intro: () => '这份报告沿用 abcd2 的全部画像与评分口径：分数、路网、科目匹配权重都不变。变的是问题：不是「系统推荐哪六所」，'
    + '而是「截图里这六所和这个顺序，在 MOE 规则与 2026 大盘下站不站得住」。<br>'
    + '① <b>时间</b>：2026 S1 填报窗口 11-24 11:30 至 <b>11-30 16:30，现已关闭</b>；放榜暂定 12-18。本报告用于提交后的复盘与放榜前风险预判，<b>不能再改志愿</b>。<br>'
    + '② <b>大盘</b>：2026 考生 40,906 人，与 2024 龙年 40,894 人几乎持平（+12），比 2025 多 3,980 人。<br>'
    + '③ <b>派位规则</b>：MOE 先看第 1 志愿，有学额就直接派入，后面不再看；同分 tie-breaker 是公民 > PR > 国际学生，再看志愿顺序，最后抽签。<br>'
    + '④ <b>区间口径</b>：MOE 写明 PSLE 区间是「上一年首位与末位录取学生的分数」，<b>右端才是 COP</b>；左端只是去年恰好录到的最好成绩，不是门槛。'

  , step2Note: () => '候选池仍是 <b>' + R.pool.length + ' 所</b>（公交入池 ' + R.stats.busInPool + '、纯步行 ' + R.stats.walkInPool
    + '，地铁不计）。截图六所里 <b>Outram 不在池内</b>（余量 -1，被算作 out-of-reach），其余五所都在池内。'
    + '但「在池内」不等于稳：Compassvale 与 North Vista 余量都是 0，Punggol / Naval Base 只有 +1。'

  , step3Note: () => '把 COP 拉到三年来看：Compassvale（15–19 → 14–18 → 14–18）与 Punggol（14–20 → 13–19 → 13–19）稳定；'
    + 'North Vista（13–18 → 10–17 → 11–18）2024 收紧后 2025 略松，但 AL 18 仍在两年区间上端；'
    + 'Naval Base 2024 13–18、2025 放宽到 13–19；Springfield 三年上限都是 22，2025 左端从 11 拉到 10。'
    + '<b>Outram：2023 9–22 → 2024 无 S1 派位 → 2025 9–17</b>，2024 那一年不存在 COP；9–22 与 9–17 都是宽区间，说明录取分布很散，不能用单点推断今年。'
    + '<b>数值更小 = 门槛更紧</b>；PR 踩线还要让公民，0/1 余量不能当兜底。'

  , step4Note: () => '<b>逐校核对后，最该改的不是「谁在第 1」，而是「≥2 分的缓冲位只有一个」。</b><br>'
    + '① <b>Outram 放第 1 不伤后面</b>：余量 -1 的梦想校放首位，进不去就顺延到第 2 志愿；v2 把它称作「必输彩票位」太绝对，'
    + '概率低与成本为零是两件事。<br>'
    + '② <b>Compassvale 是现实首选</b>：21 分钟、机器人 + 戏剧双命中，但余量 0。<br>'
    + '③ <b>North Vista 仍是踩线校</b>：18 项 CCA 很吸引人，但 2024/2025 上限 17/18，且没有 Computing / 机器人。<br>'
    + '④ <b>Springfield 被放第 6</b>：+4、7/7、明确 Computing，是六校里唯一能承接戏剧 + 学科的稳位；只要前五所有学额，派位就不会看到它。<br>'
    + '⑤ <b>「AI 命中」要打折看</b>：North Vista / Naval Base 的命中来自资讯科技 / 媒体制作归类；Mobile Robotics 是科目，不是机器人社团。'

  , step5Note: () => '主池 ' + R.pool.length + ' 所的档位：冲刺（余量 0–2）' + R.pool.filter(x => x.margin >= 0 && x.margin <= 2).length
    + ' 所、匹配（3–5）' + R.pool.filter(x => x.margin >= 3 && x.margin <= 5).length + ' 所、稳妥（≥6）'
    + R.pool.filter(x => x.margin >= 6).length + ' 所。<b>SEAB 官方建议 6 个志愿里放 2–3 个往年 COP 较宽松的学校</b>——'
    + '截图里余量 ≥2 的只有 Springfield 一所（+4）；Punggol / Naval Base 的 +1 只能算「边际」，不是兜底。'
    + 'Outram 是 -1，不能计入。'

  , audit: ({ esc }) => {
    const years = COHORT.years.filter(y => y.year >= 2022 && y.year <= 2026);
    const cohortRows = years.map((y, i) => {
      const prev = years[i - 1];
      const delta = prev ? y.psleCandidates - prev.psleCandidates : null;
      return `<tr><td class="num">${y.year}</td><td class="num"><b>${y.psleCandidates.toLocaleString('en-US')}</b></td>`
        + `<td class="num">${delta == null ? '—' : (delta > 0 ? '+' : '') + delta.toLocaleString('en-US')}</td>`
        + `<td class="num">${y.suitablePct ? y.suitablePct + '%' : '—'}</td>`
        + `<td class="soft">${esc(y.note || '')}</td></tr>`;
    }).join('\n');

    const schoolRows = FAMILY.map((name, i) => {
      const x = get(name);
      const rec = researchOf(name);
      const trend = trendOf(name);
      return `<tr>
  <td class="num"><b>${i + 1}</b></td>
  <td><b>${esc(short(name))}</b><br><span class="soft">综合 ${totalOf(name)} · 余量 ${mOf(name)}</span></td>
  <td class="soft" style="font-size:12.2px">${esc(trend)}</td>
  <td class="num">${cOf(name)}</td>
  <td class="num">${fitOf(name)}${x && (x.subjectHits || []).includes('Computing') ? '<br><b>明确 Computing</b>' : '<br><span class="soft">Computing 仅 G1 / 无</span>'}</td>
  <td class="soft" style="font-size:12.2px">${esc((x && x.ccaHits || []).join('+') || '零命中')}<br>${esc(x && x.busService ? x.busService + ' 路' : '—')} ${gateOf(name)} 分</td>
  <td class="soft" style="font-size:12.2px">${esc(rec ? rec.verdict : '—')}</td>
</tr>`;
    }).join('\n');

    const expansionRows = FAMILY.map(name => {
      const rec = researchOf(name);
      return `<tr><td>${esc(short(name))}</td><td class="soft" style="font-size:12.2px">${esc(rec ? rec.expansionNote : '—')}</td></tr>`;
    }).join('\n');

    const openHouseRows = FAMILY.map(name => {
      const rec = researchOf(name);
      return `<tr><td>${esc(short(name))}</td><td class="soft" style="font-size:12.2px">${esc(rec && rec.openHouseNote ? rec.openHouseNote : '未见可核实场次')}</td></tr>`;
    }).join('\n');

    const CMP = RESEARCH.comparison;
    const compareHead = `<thead><tr>${CMP.heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>`;
    const compareRows = CMP.rows.map(row => `<tr>${row.map((v, i) => i === 0
      ? `<td class="soft">${esc(v)}</td>`
      : `<td class="${i === 3 || i === 4 ? 'mid' : ''}">${esc(v)}</td>`).join('')}</tr>`).join('\n');

    const altRows = [1, 2, 3, 4, 5, 6].map(i => `<tr><td class="num">${i}</td><td>${esc(short(A[i - 1]))}</td><td>${esc(short(B[i - 1]))}</td><td>${esc(short(OPT_C[i - 1]))}</td></tr>`).join('\n');

    return `<h2 style="margin-top:26px">00 反向校验 v3：S1 截图六志愿逐条核对</h2>
<p class="lead">这一节是本次报告的新增内容。六校事实来自 <b>MOE SchoolFinder 当前页（2026-11-30/12-01）</b>、Wayback 存档、SEAB 2026 文告与项目数据层；判断在灰框与第六步中明确标出。</p>

<div class="warnbox">
<b>⏰ 时间口径先说清：</b>${esc(RESEARCH.cohort.choiceWindow)}。截至 ${RESEARCH.checkedAt}，填报已结束，放榜暂定 ${esc(RESEARCH.cohort.postingResults)}。
本报告用于<b>复盘这份截图是否合理、并对放榜结果做风险预判</b>，不是可以修改的志愿表。
</div>

<h3>① 2026 大盘：与 2024 龙年几乎同量</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th>年份</th><th>PSLE 考生</th><th>同比</th><th>适合升读</th><th>官方备注</th></tr></thead>
<tbody>${cohortRows}</tbody>
</table>
</div>
<div class="note">
<b>判断：</b>2026 的 ${RESEARCH.cohort.candidates2026.toLocaleString('en-US')} 人比 2024 龙年只多 ${RESEARCH.cohort.deltaVs2024} 人（+0.03%），但比 2025 多 ${RESEARCH.cohort.deltaVs2025.toLocaleString('en-US')} 人（约 +10.5%）。
<b>这说明总体回到 2024 的竞争量级，不能证明这六校今年一定收紧或放松</b>——COP 还取决于同届家长怎么填。SEAB 的官方建议仍是：6 个志愿里放 2–3 个往年 COP 较宽松的学校。
</div>

<h3>② 区间怎么读：右端才是门槛，左端只是去年谁来了</h3>
<div class="note">
MOE《Understand PSLE score ranges》原文：区间显示的是「<b>上一年第一和最后一名被派进该校的学生分数</b>」。
所以 14–18 的意思是「去年 PG3 录取从 14 分排到 18 分」，<b>18 才是 COP</b>；14 不是门槛，只是去年恰好录到的最强分数。
Outram 的 9–17 与 Springfield 的 10–22 都属宽区间，说明填这类学校的考生分数跨度大，<b>不代表「分数跨度大 = 更容易进」</b>——对 AL 18 的孩子，唯一可比的仍是右端 17 / 22。
</div>

<h3>③ 六校三年 COP、科目、社团与通勤核对</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th>截图序位</th><th>学校 / 余量</th><th>PG3 COP 2023 → 2024 → 2025</th><th>2025 区间</th><th>科目</th><th>社团 / 通勤</th><th>反向核对结论</th></tr></thead>
<tbody>${schoolRows}</tbody>
</table>
</div>
<p class="soft" style="font-size:12.4px">口径：COP 只取 PG3 非附属行，数值越小越难；「余量」= 2025 区间上端 − 18。兴趣模型把 Infocomm Technology / Media Production 归为「AI」命中，<b>不等于学校有名为 AI 的社团</b>；Mobile Robotics 是科目，不是机器人社团。Outram 2024 为「无 S1 派位」，不存在 COP；其 2023 数据为 Wayback 存档（B 级）。</p>

<h3>④ Outram 的两个特殊事实</h3>
<div class="note">
${esc(RESEARCH.capacity.outramSpecial)}
<b>这对判定意味着：</b>19 分钟通勤与 3/5 的 CCA 命中是真的，但 2025 PG3 9–17 的余量 -1 也是真的；
迁校后的首个可核实年度里，AL 18 仍比最后一名差 1 分。放第 1 的动作成本为零，但把它当「稳妥志愿」是误判。
</div>

<h3>⑤ 扩招：没有能支撑「某校会松」的官方证据</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th style="width:18%">学校</th><th>公开资料核对结果</th></tr></thead>
<tbody>${expansionRows}</tbody>
</table>
</div>
<div class="note">
截至 ${RESEARCH.checkedAt}，MOE / SEAB 的 2026 PSLE 文告、S1 Posting 页面、SchoolFinder 与六校官网<b>都没有逐校 S1 学额字段，也没有这六所（及备选 Hougang / Junyuan）的扩招计划</b>。
能严谨给的只有全市均值约 ${RESEARCH.capacity.cityAverageSec1PerSchool} 人/校（2025 学年 Sec 1 在册 41,144 ÷ 141 所），<b>这不是任何一所学校的承诺名额</b>。
${esc(RESEARCH.capacity.starNote)}
</div>

<h3>⑥ 开放日（含已结束场次，照实列）</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th style="width:18%">学校</th><th>2026 开放日记录</th></tr></thead>
<tbody>${openHouseRows}</tbody>
</table>
</div>

<h3>⑦ 与 abcd2-reverse-v2 对照：这一版更稳还是更险？</h3>
<p class="soft" style="font-size:12.4px">对照对象：<b>${esc(CMP.previousReport)}</b>。上一版结论：${esc(CMP.previousRecommendation)}</p>
<div style="overflow-x:auto">
<table>
${compareHead}
<tbody>${compareRows}</tbody>
</table>
</div>
<div class="note"><b>${esc(CMP.verdict)}</b></div>
<div class="warnbox"><b>⚠ v2 口径修正：</b>${esc(CMP.correction)}</div>

<h3>⑧ 两套新顺序，一眼对照</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th>志愿位</th><th>截图顺序（方案 A）</th><th>方案 B · 六校不换</th><th>方案 C · 换两校</th></tr></thead>
<tbody>${altRows}</tbody>
</table>
</div>
<p class="soft">方案 B 把 Punggol 提到第 3、Springfield 提到第 5；方案 C 再把 North Vista 换 Hougang、Naval Base 换 Junyuan，让余量 ≥2 的学校从 1 所变 3 所。<br><b>取舍：</b>${esc(RESEARCH.alternativeOrders.B.tradeoff)} ${esc(RESEARCH.alternativeOrders.C.tradeoff)} 完整理由与风险见第六步。</p>

<h3>⑨ 主要来源与等级</h3>
<div style="overflow-x:auto">
<table>
<thead><tr><th>等级</th><th>来源</th><th>用途</th></tr></thead>
<tbody>${RESEARCH.sources.map(s => `<tr><td class="num"><span class="tag ${s.grade === 'A' ? 'a' : 'b'}">${esc(s.grade)}</span></td><td>${esc(s.title)}<br><span class="soft" style="font-size:11.8px">${esc(s.url)}</span></td><td class="soft" style="font-size:12.2px">${esc(s.usedFor)}</td></tr>`).join('\n')}</tbody>
</table>
</div>

<div class="warnbox">
<b>一句话：</b>截图顺序<b>合理但不算稳</b>——Outram 的梦想位成本为零，Compassvale 归位现实首选，Springfield 提供真兜底；
问题是余量 ≥2 的学校只有一所，头部三所都是 0/-1。不换校选 B，愿意换两校选 C；两者都比截图顺序更稳。
</div>`;
  },

  A: {
    title: '方案 A · 截图顺序（反向校验基准）',
    desc: 'Outram → Compassvale → North Vista → Punggol → Naval Base → Springfield；六所里只有 Springfield 余量 ≥2',
    picks: makePicks(A),
  },
  B: {
    title: '方案 B · 六校不换，按真实偏好与缓冲重排',
    desc: 'Punggol 提到第 3、Springfield 提到第 5；Outram 仍留第 1 当梦想彩票位',
    picks: makePicks(B),
  },
  C: {
    title: '方案 C · 换两校，补成三个缓冲位',
    desc: 'North Vista 换 Hougang、Naval Base 换 Junyuan；余量 ≥2 从 1 所变 3 所',
    picks: makePicks(C),
  },

  focusPair: ['Hougang Secondary School', 'Junyuan Secondary School'],

  finalAdvice: ({ esc }) => {
    const bSwap = FAMILY.map((n, i) => n === B[i] ? '' : `${i + 1}位 ${short(n)}→${short(B[i])}`).filter(Boolean);
    const cSwap = FAMILY.map((n, i) => n === OPT_C[i] ? '' : `${i + 1}位 ${short(n)}→${short(OPT_C[i] || '')}`).filter(Boolean);
    return `<h3>如果这是我的孩子，我会这样填</h3>
<p><b>先回答「截图这一版是否合理稳妥」：合理，但不算稳。</b>Outram 放在第 1 并不是错误——它是 -1 的梦想彩票位，进不去会顺延到第 2，成本为零；Compassvale 放在第 2 也是现实首选。
真正的问题是：六所里余量 ≥2 的只有 Springfield 一所，North Vista（0）、Punggol（+1）、Naval Base（+1）都不足以在 PR 身份下承担兜底。</p>
<ul>
<li><b>第 1 位 Outram：保持，但心里有数。</b>19 分钟、戏剧 + 游泳 + 设计创新三项命中，是全表兴趣最贴的一所；但 2025 PG3 9–17，AL 18 比最后一名差 1 分，2024 还整年没有 S1 派位。</li>
<li><b>第 2 位 Compassvale：保持。</b>21 分钟、机器人 + 戏剧双命中，余量 0——既是首选也是风险位，放第 2 才能拿到最想去的结果。</li>
<li><b>第 3–4 位：这是最该动的地方。</b>Punggol（稀缺 Mobile Robotics 科目 + 21 分钟 + 余量 +1）应排在 North Vista（18 项 CCA、26 分钟、余量 0，但无 Computing / 机器人）之前。</li>
<li><b>第 5–6 位：Springfield 该往前提。</b>7/7 + 明确 Computing、余量 +4、当前 MOE 页面也有 English Drama，是六校里唯一真正的缓冲；Naval Base 的 EAP 不在孩子兴趣清单，且中二校内选拔才决定能否进。</li>
</ul>
<p><b>我推荐：</b>不动学校就选<b>方案 B</b>（${esc(namesOf(B))}）；愿意把 CCA 广度换成 Computing 与更厚缓冲就选<b>方案 C</b>（${esc(namesOf(OPT_C))}）。
两者都保留了 Outram 的梦想位，也把 ≥2 分缓冲的学校放到了能被派位看到的位置。</p>
<p class="soft">相对截图顺序：方案 B 改动 ${bSwap.length} 个位置（${esc(bSwap.join('；'))}）；方案 C 改动 ${cSwap.length} 个位置，并新增 ${esc(namesOf(ADDED_C))}、移出 ${esc(namesOf(DROPPED_C))}。综合分衡量适配度，志愿顺序衡量「先看哪所、同分谁优先」，两者不能互相替代。</p>
<p class="soft">提醒：S1 窗口已于 11-30 16:30 关闭，${esc(RESEARCH.cohort.postingResults)} 放榜。若这份截图就是已提交版本，以上是复盘与风险预判，请以 MOE 最终派位结果为准。</p>`;
  },

  todo: () => {
    const near = R.pool.filter(x => x.busMinutes >= R.student.maxCommute - 5);
    return `<b>放榜前后要做的四件事：</b><br>
① <b>12-18 放榜后核对实际派位</b>：若落到第 6 志愿 Springfield 或被分配到未填学校，记录真实 COP 与志愿位，用于下一版复盘；<br>
② <b>确认科目组合</b>：Springfield / Hougang 明确列 Computing，但 PG3 学生能否选 G3 Computing、Higher Chinese 与 A-Maths 能否同时修，需向学校确认；Compassvale / Punggol / Naval Base 的 Computer Applications 只等于 G1；<br>
③ <b>确认社团入场规则</b>：Compassvale Robotics 与 English Drama、Outram English Drama / Swimming / Design and Innovation、Springfield English Drama 的 Sec 1 名额与是否选拔；<br>
④ <b>公交口径复核</b>：65431 单向、不换乘，候车 ${R.stats.busParams.waitMin} 分 + 车内 ${R.stats.busParams.rideMinPerStop} 分/站是模型值；${near.length ? escShort(near.slice(0, 2).map(x => x.name)) + ' 已接近 60 分钟上限。' : ''}实地早高峰通勤可能再差 5–10 分钟。`;
  },
};

function escShort(arr) { return arr.map(short).join('、'); }

/** 逐校卡片：事实从 research / _recommend 反查，不手写 COP 与命中数。 */
const DETAIL = {};
for (const name of [...new Set([...A, ...B, ...C, ...PLANS.focusPair])]) {
  const x = get(name);
  const rec = researchOf(name);
  if (!x && !rec) continue;
  const hits = (x && x.ccaHits) || [];
  DETAIL[name] = {
    feature: (rec
      ? `${escPlain(rec.programmeNote || '')} ${escPlain(rec.ccaNote || '')}`
      : (hits.length ? '兴趣命中：<b>' + hits.join(' / ') + '</b>。' : '五项 CCA 兴趣没有直接命中。'))
      + ` 科目命中 ${fitOf(name)}${x && (x.subjectHits || []).includes('Computing') ? '（明确 Computing）' : '（Computing 仅 G1 / 无）'}。`,
    profile: `${short(name)}，PG3 ${cOf(name)}，${x && x.busService ? x.busService + ' 路' : '—'} ${gateOf(name)} 分；COP 轨迹 ${trendOf(name)}。`
      + (x ? `全程纯步行 ${x.walkMinutes != null ? x.walkMinutes + ' 分钟' : '无数据'}。` : ''),
    verdict: `<b>反向判断：</b>${escPlain(rec ? rec.verdict : (x && x.margin >= 3 ? '余量相对较宽，可作为兜底。' : '余量偏薄，PR 下不能当稳位。'))}<br>`
      + `<b>余量：</b>${mOf(name)} · <b>通勤：</b>${gateOf(name)} 分 · <b>科目：</b>${fitOf(name)} · <b>综合：</b>${totalOf(name)}。`,
  };
}
function escPlain(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

module.exports = { PLANS, DETAIL };
