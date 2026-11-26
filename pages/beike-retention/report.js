(() => {
  'use strict';

  // C1, C13, C15: Desensitized simulation data from 流失率.xlsx (Sheet1, Sheet2, Sheet3) for interactive demonstration.
  const sheet1 = [
    { label: '2023.01', hires: 949, leavers: 1040, a0: 624, a1: 301, a24: 104, a57: 11, a8p: 0, t03: 728, t36: 156, hc: 23076, rate: 4.51, rate03: 9.01 },
    { label: '2023.02', hires: 866, leavers: 1028, a0: 616, a1: 302, a24: 102, a57: 8, a8p: 0, t03: 730, t36: 154, hc: 22914, rate: 4.49, rate03: 8.96 },
    { label: '2023.03', hires: 989, leavers: 1162, a0: 708, a1: 314, a24: 126, a57: 14, a8p: 0, t03: 820, t36: 162, hc: 22741, rate: 5.11, rate03: 10.38 },
    { label: '2023.04', hires: 1038, leavers: 853, a0: 512, a1: 271, a24: 65, a57: 4, a8p: 1, t03: 596, t36: 127, hc: 22926, rate: 3.72, rate03: 7.44 },
    { label: '2023.05', hires: 1349, leavers: 914, a0: 593, a1: 203, a24: 105, a57: 13, a8p: 0, t03: 641, t36: 138, hc: 23361, rate: 3.91, rate03: 8.46 },
    { label: '2023.06', hires: 1585, leavers: 845, a0: 581, a1: 141, a24: 104, a57: 19, a8p: 0, t03: 595, t36: 115, hc: 24101, rate: 3.51, rate03: 8.04 },
    { label: '2023.07', hires: 1955, leavers: 816, a0: 534, a1: 189, a24: 82, a57: 11, a8p: 0, t03: 572, t36: 122, hc: 25240, rate: 3.23, rate03: 7.05 },
    { label: '2023.08', hires: 1277, leavers: 751, a0: 509, a1: 156, a24: 75, a57: 11, a8p: 0, t03: 525, t36: 112, hc: 25766, rate: 2.91, rate03: 6.58 },
    { label: '2023.09', hires: 1055, leavers: 934, a0: 634, a1: 203, a24: 93, a57: 4, a8p: 0, t03: 658, t36: 140, hc: 25887, rate: 3.61, rate03: 8.16 },
    { label: '2023.10', hires: 872, leavers: 1289, a0: 855, a1: 291, a24: 129, a57: 12, a8p: 2, t03: 902, t36: 193, hc: 25470, rate: 5.06, rate03: 11.19 },
    { label: '2023.11', hires: 804, leavers: 1456, a0: 1007, a1: 304, a24: 135, a57: 10, a8p: 0, t03: 1048, t36: 198, hc: 24818, rate: 5.87, rate03: 13.53 },
    { label: '2023.12', hires: 867, leavers: 1223, a0: 865, a1: 223, a24: 122, a57: 13, a8p: 0, t03: 867, t36: 189, hc: 24462, rate: 5.00, rate03: 11.79 },
    { label: '2024.01', hires: 651, leavers: 832, a0: 501, a1: 243, a24: 75, a57: 13, a8p: 0, t03: 593, t36: 134, hc: 24281, rate: 3.43, rate03: 6.88 },
    { label: '2024.02', hires: 948, leavers: 965, a0: 640, a1: 213, a24: 96, a57: 16, a8p: 0, t03: 691, t36: 134, hc: 24264, rate: 3.98, rate03: 8.79 },
    { label: '2024.03', hires: 883, leavers: 920, a0: 631, a1: 184, a24: 92, a57: 13, a8p: 0, t03: 644, t36: 138, hc: 24227, rate: 3.80, rate03: 8.68 },
    { label: '2024.04', hires: 1091, leavers: 1248, a0: 886, a1: 224, a24: 124, a57: 14, a8p: 0, t03: 889, t36: 180, hc: 24070, rate: 5.18, rate03: 12.27 },
    { label: '2024.05', hires: 1558, leavers: 1227, a0: 862, a1: 233, a24: 122, a57: 10, a8p: 0, t03: 863, t36: 182, hc: 24401, rate: 5.03, rate03: 11.78 },
    { label: '2024.06', hires: 1640, leavers: 1349, a0: 901, a1: 311, a24: 125, a57: 11, a8p: 1, t03: 985, t36: 201, hc: 24692, rate: 5.46, rate03: 12.16 },
    { label: '2024.07', hires: 1860, leavers: 1491, a0: 1025, a1: 332, a24: 119, a57: 15, a8p: 0, t03: 1086, t36: 217, hc: 25061, rate: 5.95, rate03: 13.63 },
    { label: '2024.08', hires: 1206, leavers: 1282, a0: 903, a1: 254, a24: 108, a57: 17, a8p: 0, t03: 903, t36: 190, hc: 24985, rate: 5.13, rate03: 12.05 },
    { label: '2024.09', hires: 861, leavers: 917, a0: 603, a1: 213, a24: 91, a57: 10, a8p: 0, t03: 672, t36: 126, hc: 24929, rate: 3.68, rate03: 8.06 },
    { label: '2024.10', hires: 924, leavers: 1254, a0: 895, a1: 234, a24: 115, a57: 10, a8p: 0, t03: 892, t36: 183, hc: 24599, rate: 5.10, rate03: 12.13 },
    { label: '2024.11', hires: 974, leavers: 1330, a0: 923, a1: 266, a24: 133, a57: 8, a8p: 0, t03: 939, t36: 205, hc: 24243, rate: 5.49, rate03: 12.69 },
    { label: '2024.12', hires: 573, leavers: 920, a0: 672, a1: 153, a24: 92, a57: 3, a8p: 0, t03: 644, t36: 138, hc: 23896, rate: 3.85, rate03: 9.37 }
  ];

  const sheet2Monthly = [
    { label: '1月', hires: 534, leavers: 431, hc: 16852, rate: 5.23 },
    { label: '2月', hires: 686, leavers: 506, hc: 17032, rate: 6.13 },
    { label: '3月', hires: 848, leavers: 563, hc: 17317, rate: 6.78 },
    { label: '4月', hires: 1030, leavers: 599, hc: 17748, rate: 7.13 },
    { label: '5月', hires: 1480, leavers: 631, hc: 18597, rate: 7.42 },
    { label: '6月', hires: 1568, leavers: 741, hc: 19424, rate: 8.32 },
    { label: '7月', hires: 1718, leavers: 815, hc: 20327, rate: 8.78 },
    { label: '8月', hires: 1430, leavers: 809, hc: 20948, rate: 8.25 },
    { label: '9月', hires: 1398, leavers: 733, hc: 21613, rate: 7.24 },
    { label: '10月', hires: 994, leavers: 681, hc: 21926, rate: 6.45 },
    { label: '11月', hires: 930, leavers: 573, hc: 22283, rate: 5.34 },
    { label: '12月', hires: 618, leavers: 501, hc: 22400, rate: 4.56 }
  ];

  const tenureRows = [
    { name: '0–3 个月', leavers: 3488, share: 46.0, rate: 12.80, focus: true },
    { name: '3–6 个月', leavers: 2502, share: 33.0, rate: 9.83, focus: true },
    { name: '6–12 个月', leavers: 910, share: 12.0, rate: 5.66 },
    { name: '1–2 年', leavers: 607, share: 8.0, rate: 0.33, low: true },
    { name: '2–3 年', leavers: 76, share: 1.0, rate: 0.01, low: true },
    { name: '3 年以上', leavers: 0, share: 0.0, rate: 0.00, low: true }
  ];

  const cohorts = [
    { name: '1月入职', rates: [1.35, 5.06, 29.33, 1.25, 8.23, 18.54, 8.87, 6.04, 5.15, 4.17, 4.08, 4.78] },
    { name: '2月入职', rates: [2.68, 7.81, 28.33, 1.31, 6.23, 17.58, 8.10, 7.66, 5.26, 5.02, 3.49, null] },
    { name: '3月入职', rates: [2.57, 6.86, 27.16, 1.29, 7.84, 16.33, 7.64, 7.65, 6.71, 5.66, null, null] },
    { name: '4月入职', rates: [2.11, 6.15, 29.72, 2.52, 7.15, 12.79, 8.27, 7.60, 5.50, null, null, null] },
    { name: '5月入职', rates: [1.57, 8.89, 28.34, 1.78, 8.45, 16.73, 8.13, 6.55, null, null, null, null] },
    { name: '6月入职', rates: [2.50, 6.98, 26.59, 2.70, 8.61, 15.83, 8.15, null, null, null, null, null] },
    { name: '7月入职', rates: [1.37, 7.90, 27.28, 2.48, 7.69, 14.60, null, null, null, null, null, null] },
    { name: '8月入职', rates: [1.92, 8.35, 29.43, 1.05, 8.40, null, null, null, null, null, null, null] },
    { name: '9月入职', rates: [1.03, 8.80, 26.47, 1.47, null, null, null, null, null, null, null, null] },
    { name: '10月入职', rates: [2.08, 6.86, 29.49, null, null, null, null, null, null, null, null, null] },
    { name: '11月入职', rates: [1.03, 6.84, null, null, null, null, null, null, null, null, null, null] },
    { name: '12月入职', rates: [2.64, null, null, null, null, null, null, null, null, null, null, null] }
  ];

  const fmtInt = n => Math.round(n).toLocaleString('zh-CN');

  // 1. Structure chart (Tenure vs Rank)
  const structureBars = document.getElementById('structureBars');
  const structureTitle = document.getElementById('structureTitle');
  const structureSubtitle = document.getElementById('structureSubtitle');
  const structureTakeaway = document.getElementById('structureTakeaway');
  const structButtons = [...document.querySelectorAll('[data-struct-mode]')];

  const totalS1Leavers = sheet1.reduce((acc, d) => acc + d.leavers, 0);
  const rankRows = [
    { name: 'A0 入门', leavers: sheet1.reduce((a, d) => a + d.a0, 0), focus: true },
    { name: 'A1 初级', leavers: sheet1.reduce((a, d) => a + d.a1, 0), focus: true },
    { name: 'A2–A4', leavers: sheet1.reduce((a, d) => a + d.a24, 0) },
    { name: 'A5–A7', leavers: sheet1.reduce((a, d) => a + d.a57, 0), low: true },
    { name: 'A8+ 资深', leavers: sheet1.reduce((a, d) => a + d.a8p, 0), low: true }
  ].map(r => ({ ...r, share: +(r.leavers / totalS1Leavers * 100).toFixed(r.leavers < 50 ? 2 : 1) }));

  function renderStructure(mode) {
    structButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.structMode === mode)));
    const rows = mode === 'tenure' ? tenureRows : rankRows;
    const maxShare = Math.max(...rows.map(r => r.share));
    if (mode === 'tenure') {
      structureTitle.textContent = '按司龄拆分：离职人数占比与对应流失率';
      structureSubtitle.textContent = '演示口径：模拟全年离职样本 7,583 人（按在职时长分组）';
      structureTakeaway.textContent = '结论：0–3 个月（46.0%、流失率 12.80%）与 3–6 个月（33.0%、流失率 9.83%）合计占总离职 79.0%；入职满 1 年后流失率断崖式回落至 0.33% 以下。';
    } else {
      structureTitle.textContent = '按职级拆分：A0 与 A1 集中了近九成离职';
      structureSubtitle.textContent = `演示口径：24 个月模拟离职样本 ${fmtInt(totalS1Leavers)} 人（按职级分组）`;
      structureTakeaway.textContent = '结论：A0（67.1%）与 A1（22.1%）两个入门职级合计占总离职 89.2%，A5 及以上资深经纪人合计仅占 1.0%。这与同口径下 0–3 个月离职占比 71.0% 互相印证。';
    }

    structureBars.innerHTML = rows.map(row => {
      const width = maxShare ? Math.max(row.share > 0 ? 1.5 : 0, (row.share / maxShare) * 100) : 0;
      const attrs = row.focus ? ' data-focus' : row.low ? ' data-low' : '';
      const extra = mode === 'tenure'
        ? `<strong>${row.share.toFixed(1)}%</strong><span>流失率 ${row.rate.toFixed(2)}%</span>`
        : `<strong>${row.share}%</strong><span>${fmtInt(row.leavers)} 人</span>`;
      return `<div class="struct-row"${attrs}>
        <span class="struct-label">${row.name}</span>
        <div class="struct-bar-track"><i class="struct-bar-fill" style="--w:${width.toFixed(1)}%"></i></div>
        <div class="struct-nums">${extra}</div>
      </div>`;
    }).join('');
  }
  structButtons.forEach(btn => btn.addEventListener('click', () => renderStructure(btn.dataset.structMode)));
  renderStructure('tenure');

  // 2. Cohort Heatmap & Survival Curve (Sheet3)
  const cohortHeatmap = document.getElementById('cohortHeatmap');
  const cohortHeatmapWrap = document.getElementById('cohortHeatmapWrap');
  const cohortCurveWrap = document.getElementById('cohortCurveWrap');
  const cohortCurveSvg = document.getElementById('cohortCurveSvg');
  const cohortOutput = document.getElementById('cohortOutput');
  const cohortChartTitle = document.getElementById('cohortChartTitle');
  const cohortButtons = [...document.querySelectorAll('[data-cohort-view]')];

  const colAverages = Array.from({ length: 12 }, (_, m) => {
    const vals = cohorts.map(c => c.rates[m]).filter(v => v !== null);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });

  function cellColor(rate) {
    if (rate >= 24) return { bg: '#b91c1c', fg: '#ffffff' };
    if (rate >= 14) return { bg: '#c2410c', fg: '#ffffff' };
    if (rate >= 8) return { bg: '#f59e0b', fg: '#2b1605' };
    if (rate >= 5) return { bg: '#fde68a', fg: '#3b2406' };
    if (rate >= 2.5) return { bg: '#dbeafe', fg: '#102039' };
    return { bg: '#eef4fc', fg: '#425570' };
  }

  function cumulativeRetention(rates, uptoIndex) {
    let surv = 1;
    for (let i = 0; i <= uptoIndex; i++) {
      if (rates[i] !== null) surv *= (1 - rates[i] / 100);
    }
    return surv * 100;
  }

  function buildHeatmap() {
    const thead = `<thead><tr><th scope="col">入职批次</th>${Array.from({ length: 12 }, (_, i) => {
      const cliff = i === 2 || i === 5 ? ' class="is-cliff-col"' : '';
      const mark = i === 2 || i === 5 ? ' ★' : '';
      return `<th scope="col"${cliff}>第${i + 1}月${mark}</th>`;
    }).join('')}</tr></thead>`;

    const tbody = `<tbody>${cohorts.map((c, rIdx) => {
      const cells = c.rates.map((val, cIdx) => {
        if (val === null) return `<td class="cohort-empty" aria-hidden="true"></td>`;
        const { bg, fg } = cellColor(val);
        const pressed = rIdx === 0 && cIdx === 2 ? ' aria-pressed="true"' : ' aria-pressed="false"';
        return `<td><button type="button" class="cohort-cell-btn" data-r="${rIdx}" data-c="${cIdx}"${pressed} style="background:${bg};color:${fg}" aria-label="${c.name}在职第${cIdx + 1}个月离职率 ${val.toFixed(1)}%">${val.toFixed(1)}%</button></td>`;
      }).join('');
      return `<tr><th scope="row">${c.name}</th>${cells}</tr>`;
    }).join('')}<tr class="cohort-avg-row"><th scope="row">各月均值</th>${colAverages.map((avg, i) => {
      const cliff = i === 2 || i === 5 ? ' class="is-cliff-col"' : '';
      return `<td${cliff}>${avg.toFixed(1)}%</td>`;
    }).join('')}</tr></tbody>`;

    cohortHeatmap.innerHTML = `<table class="cohort-table">${thead}${tbody}</table>`;

    cohortHeatmap.addEventListener('click', event => {
      const btn = event.target.closest('.cohort-cell-btn');
      if (!btn) return;
      cohortHeatmap.querySelectorAll('.cohort-cell-btn[aria-pressed="true"]').forEach(el => el.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      const r = Number(btn.dataset.r);
      const c = Number(btn.dataset.c);
      const cohort = cohorts[r];
      const rate = cohort.rates[c];
      const ret = cumulativeRetention(cohort.rates, c);
      const cliffNote = c === 2
        ? ' — 正处「在职第 3 个月」首道考核断崖（10 个完整批次均值 28.2%）。'
        : c === 5
          ? ' — 正处「在职第 6 个月」第二道考核断崖（7 个完整批次均值 16.1%）。'
          : `（全批次在职第 ${c + 1} 个月均值 ${colAverages[c].toFixed(1)}%）。`;
      cohortOutput.textContent = `${cohort.name} · 在职第 ${c + 1} 个月：当月离职率 ${rate.toFixed(2)}%，按逐月连乘推算至该月末累计留存率约 ${ret.toFixed(1)}%${cliffNote}`;
    });
  }

  function buildCohortCurve() {
    const W = 920, H = 320;
    const padL = 52, padR = 54, padT = 30, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = plotW / 12;

    // Implied survival curve from column averages
    let surv = 100;
    const survivalPts = colAverages.map(avg => {
      surv = surv * (1 - avg / 100);
      return surv;
    });

    const maxRate = 35;
    const yRate = v => padT + plotH * (1 - v / maxRate);
    const ySurv = v => padT + plotH * (1 - v / 100);

    let svg = '';
    // Grid lines
    [0, 10, 20, 30].forEach(tick => {
      const y = yRate(tick);
      svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#cbd9e9" stroke-dasharray="${tick === 0 ? '' : '3 4'}"/>`;
      svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#52657e" font-size="11.5">${tick}%</text>`;
    });
    [0, 25, 50, 75, 100].forEach(tick => {
      const y = ySurv(tick);
      svg += `<text x="${W - padR + 8}" y="${y + 4}" text-anchor="start" fill="#1847b5" font-size="11">${tick}%</text>`;
    });

    // Bars for monthly average exit rate
    colAverages.forEach((avg, i) => {
      const cx = padL + stepX * (i + 0.5);
      const bw = stepX * 0.54;
      const y = yRate(avg);
      const bh = padT + plotH - y;
      const isCliff = i === 2 || i === 5;
      const fill = isCliff ? '#c2410c' : '#9fb6d8';
      svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}" opacity="${isCliff ? '0.92' : '0.78'}"/>`;
      svg += `<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="${isCliff ? '#9a3412' : '#425570'}" font-size="${isCliff ? '12' : '10.5'}" font-weight="${isCliff ? '750' : '600'}">${avg.toFixed(1)}%</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" fill="${isCliff ? '#c2410c' : '#425570'}" font-size="11.5" font-weight="${isCliff ? '750' : '500'}">第${i + 1}月</text>`;
    });

    // Survival line
    const linePath = survivalPts.map((s, i) => {
      const cx = padL + stepX * (i + 0.5);
      return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)} ${ySurv(s).toFixed(1)}`;
    }).join(' ');
    svg += `<path d="${linePath}" fill="none" stroke="#1847b5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    survivalPts.forEach((s, i) => {
      const cx = padL + stepX * (i + 0.5);
      const cy = ySurv(s);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${i === 2 || i === 5 ? 5 : 3.5}" fill="#fff" stroke="#1847b5" stroke-width="2.2"/>`;
      if (i === 0 || i === 2 || i === 5 || i === 11) {
        svg += `<text x="${cx.toFixed(1)}" y="${(cy - 10).toFixed(1)}" text-anchor="middle" fill="#1847b5" font-size="11" font-weight="700">留存${s.toFixed(0)}%</text>`;
      }
    });

    svg += `<text x="${padL}" y="16" fill="#52657e" font-size="11.5" font-weight="600">左轴：单月平均离职率（柱）</text>`;
    svg += `<text x="${W - padR}" y="16" text-anchor="end" fill="#1847b5" font-size="11.5" font-weight="600">右轴：推算累计留存率（线）</text>`;
    cohortCurveSvg.innerHTML = svg;
  }

  cohortButtons.forEach(btn => btn.addEventListener('click', () => {
    const view = btn.dataset.cohortView;
    cohortButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cohortView === view)));
    const isHeat = view === 'heatmap';
    cohortHeatmapWrap.hidden = !isHeat;
    cohortCurveWrap.hidden = isHeat;
    cohortChartTitle.textContent = isHeat
      ? '入职批次 × 在职月份离职率热力图（点击任意格子查看解读）'
      : '在职 1–12 个月平均离职断崖与推算累计留存曲线';
  }));
  buildHeatmap();
  buildCohortCurve();

  // 3. Lag Verification Interactive Chart (Sheet1 24m + Sheet2 12m)
  const lagSvg = document.getElementById('lagChartSvg');
  const lagKpiStrip = document.getElementById('lagKpiStrip');
  const lagMonthSelect = document.getElementById('lagMonthSelect');
  const lagMonthOutput = document.getElementById('lagMonthOutput');
  const lagShiftControls = document.getElementById('lagShiftControls');
  const lagHireLegendText = document.getElementById('lagHireLegendText');
  const lagChartTitle = document.getElementById('lagChartTitle');
  const lagChartSub = document.getElementById('lagChartSub');
  const dataTable = document.getElementById('beikeDataTable');
  const dsButtons = [...document.querySelectorAll('[data-lag-dataset]')];
  const shiftButtons = [...document.querySelectorAll('[data-lag-shift]')];

  let activeDataset = 's1';
  let lagShift = 3;
  let selectedIdx = 10; // Default to 2023.11 (peak echo of 2023.07 hiring!)

  function pearson(xs, ys) {
    const n = xs.length;
    if (n < 2) return 0;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      dx += (xs[i] - mx) ** 2;
      dy += (ys[i] - my) ** 2;
    }
    return dx && dy ? num / Math.sqrt(dx * dy) : 0;
  }

  function renderDataTable() {
    if (activeDataset === 's1') {
      dataTable.innerHTML = `<caption class="site-note">24 个月职级与司龄脱敏模拟明细（2023.01—2024.12）</caption>
        <thead><tr><th scope="col">月份</th><th scope="col">入职</th><th scope="col">离职</th><th scope="col">A0 离职</th><th scope="col">A1 离职</th><th scope="col">0–3月离职</th><th scope="col">整体流失率</th><th scope="col">0–3月流失率</th></tr></thead>
        <tbody>${sheet1.map(d => `<tr><th scope="row">${d.label}</th><td>${fmtInt(d.hires)}</td><td>${fmtInt(d.leavers)}</td><td>${fmtInt(d.a0)}</td><td>${fmtInt(d.a1)}</td><td>${fmtInt(d.t03)}</td><td>${d.rate.toFixed(2)}%</td><td>${d.rate03.toFixed(2)}%</td></tr>`).join('')}</tbody>`;
    } else {
      dataTable.innerHTML = `<caption class="site-note">12 个月年度脱敏模拟明细（1–12 月）</caption>
        <thead><tr><th scope="col">月份</th><th scope="col">月末在职</th><th scope="col">入职人数</th><th scope="col">离职人数</th><th scope="col">月流失率</th></tr></thead>
        <tbody>${sheet2Monthly.map(d => `<tr><th scope="row">${d.label}</th><td>${fmtInt(d.hc)}</td><td>${fmtInt(d.hires)}</td><td>${fmtInt(d.leavers)}</td><td>${d.rate.toFixed(2)}%</td></tr>`).join('')}</tbody>`;
    }
  }

  function updateLagDetail() {
    const data = activeDataset === 's1' ? sheet1 : sheet2Monthly;
    const d = data[selectedIdx] || data[0];
    lagMonthSelect.selectedIndex = selectedIdx;
    lagSvg.querySelectorAll('.lag-bar-hit').forEach((el, idx) => {
      el.setAttribute('aria-pressed', String(idx === selectedIdx));
      el.setAttribute('fill', idx === selectedIdx ? '#1847b5' : '#94a9c9');
    });
    if (activeDataset === 's1') {
      const a01Share = ((d.a0 + d.a1) / d.leavers * 100).toFixed(1);
      const srcIdx = selectedIdx - lagShift;
      const lagText = lagShift > 0 && srcIdx >= 0
        ? ` · 对应 ${lagShift} 个月前（${data[srcIdx].label}）入职 ${fmtInt(data[srcIdx].hires)} 人`
        : '';
      lagMonthOutput.textContent = `${d.label}：入职 ${fmtInt(d.hires)} 人、离职 ${fmtInt(d.leavers)} 人（A0+A1 占 ${a01Share}%），整体流失率 ${d.rate.toFixed(2)}%（0–3 月 ${d.rate03.toFixed(2)}%）${lagText}`;
    } else {
      lagMonthOutput.textContent = `${d.label}：月末在职 ${fmtInt(d.hc)} 人、入职 ${fmtInt(d.hires)} 人、离职 ${fmtInt(d.leavers)} 人，月流失率 ${d.rate.toFixed(2)}%`;
    }
  }

  function renderLagChart() {
    const isS1 = activeDataset === 's1';
    const data = isS1 ? sheet1 : sheet2Monthly;
    const shift = isS1 ? lagShift : 0;

    dsButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lagDataset === activeDataset)));
    shiftButtons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.lagShift) === lagShift)));
    lagShiftControls.hidden = !isS1;

    if (isS1) {
      lagChartTitle.textContent = '24 个月入职规模 vs 月度离职波动（支持滞后对齐）';
      lagChartSub.textContent = '脱敏模拟序列（24 个月监测样本） · 点击任意月份柱条查看当月明细';
      lagHireLegendText.textContent = shift === 0 ? '当月入职人数（未平移）' : `入职人数（向右滞后 ${shift} 个月对齐）`;
    } else {
      lagChartTitle.textContent = '12 个月年度样本：入离职人数与月流失率';
      lagChartSub.textContent = '脱敏模拟序列（1–12 月年度样本） · 点击任意月份柱条查看当月明细';
      lagHireLegendText.textContent = '当月入职人数';
    }

    // KPI strip
    const hiresArr = data.map(d => d.hires);
    const leaversArr = data.map(d => d.leavers);
    const corr = pearson(hiresArr.slice(0, data.length - shift), leaversArr.slice(shift));
    if (isS1) {
      lagKpiStrip.innerHTML = `
        <div><span>当前对齐相关系数 r（${shift === 0 ? '当月' : `滞后 +${shift} 月`}）</span><strong>${corr >= 0 ? '+' : ''}${corr.toFixed(2)}</strong></div>
        <div><span>24 个月 A0 + A1 入门职级离职占比</span><strong>89.2%</strong></div>
        <div><span>两次招峰回响（5–7 月入职 → 10–11 月离职）</span><strong>5.87% / 5.49%</strong></div>`;
    } else {
      lagKpiStrip.innerHTML = `
        <div><span>12 个月累计模拟入职 / 离职</span><strong>13,234 / 7,583 人</strong></div>
        <div><span>月流失率峰值（7 月）→ 年末回落（12 月）</span><strong>8.78% → 4.56%</strong></div>
        <div><span>0–6 个月新人离职占比（年度样本）</span><strong>79.0%</strong></div>`;
    }

    // Rebuild select
    lagMonthSelect.innerHTML = data.map((d, i) => `<option value="${i}">${d.label}</option>`).join('');
    if (selectedIdx >= data.length) selectedIdx = data.length - 1;

    // SVG dimensions
    const W = 960, H = 330;
    const padL = 56, padR = 54, padT = 30, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const n = data.length;
    const stepX = plotW / n;

    const maxCount = isS1 ? 2100 : 1900;
    const maxRate = isS1 ? 7 : 10;
    const yCount = v => padT + plotH * (1 - v / maxCount);
    const yRate = v => padT + plotH * (1 - v / maxRate);

    let svg = '';
    // Highlight echo zones on s1 when shift >= 3
    if (isS1 && shift >= 3) {
      [[9, 10], [21, 22]].forEach(([a, b]) => {
        const x1 = padL + stepX * a;
        const w = stepX * (b - a + 1);
        svg += `<rect x="${x1.toFixed(1)}" y="${padT}" width="${w.toFixed(1)}" height="${plotH}" fill="#fff1eb" opacity="0.85"/>`;
        svg += `<text x="${(x1 + w / 2).toFixed(1)}" y="${padT + 14}" text-anchor="middle" fill="#c2410c" font-size="10.5" font-weight="700">暑招回响期</text>`;
      });
    }

    // Horizontal grid
    const countTicks = isS1 ? [0, 500, 1000, 1500, 2000] : [0, 500, 1000, 1500];
    countTicks.forEach(t => {
      const y = yCount(t);
      svg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#cbd9e9" stroke-dasharray="${t === 0 ? '' : '3 4'}"/>`;
      svg += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#52657e" font-size="11">${t}</text>`;
    });
    const rateTicks = isS1 ? [0, 2, 4, 6] : [0, 3, 6, 9];
    rateTicks.forEach(t => {
      const y = yRate(t);
      svg += `<text x="${W - padR + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" fill="#c2410c" font-size="11">${t}%</text>`;
    });

    // Leaver bars
    data.forEach((d, i) => {
      const cx = padL + stepX * (i + 0.5);
      const bw = Math.min(28, stepX * 0.58);
      const y = yCount(d.leavers);
      const bh = padT + plotH - y;
      svg += `<rect class="lag-bar-hit" data-idx="${i}" tabindex="0" role="button" aria-label="${d.label}，离职 ${d.leavers} 人，整体流失率 ${d.rate}%" x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3.5" fill="${i === selectedIdx ? '#1847b5' : '#94a9c9'}" style="cursor:pointer"/>`;
      if (!isS1 || i % 3 === 0 || i === n - 1) {
        svg += `<text x="${cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" fill="#425570" font-size="11">${d.label}</text>`;
      }
    });

    // Shifted hires polyline
    let hirePath = '';
    const hirePts = [];
    for (let i = shift; i < n; i++) {
      const src = data[i - shift];
      const cx = padL + stepX * (i + 0.5);
      const cy = yCount(src.hires);
      hirePath += `${hirePts.length === 0 ? 'M' : 'L'}${cx.toFixed(1)} ${cy.toFixed(1)}`;
      hirePts.push({ cx, cy });
    }
    svg += `<path d="${hirePath}" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`;
    hirePts.forEach(p => {
      svg += `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="3" fill="#fff" stroke="#2563eb" stroke-width="1.8" pointer-events="none"/>`;
    });

    // Rate dashed polyline
    const ratePath = data.map((d, i) => {
      const cx = padL + stepX * (i + 0.5);
      return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)} ${yRate(d.rate).toFixed(1)}`;
    }).join(' ');
    svg += `<path d="${ratePath}" fill="none" stroke="#c2410c" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`;

    svg += `<text x="${padL}" y="16" fill="#52657e" font-size="11.5" font-weight="600">左轴：入职 / 离职人数</text>`;
    svg += `<text x="${W - padR}" y="16" text-anchor="end" fill="#c2410c" font-size="11.5" font-weight="600">右轴：整体月流失率（%）</text>`;
    lagSvg.innerHTML = svg;

    renderDataTable();
    updateLagDetail();
  }

  lagSvg.addEventListener('click', event => {
    const bar = event.target.closest('.lag-bar-hit');
    if (!bar) return;
    selectedIdx = Number(bar.dataset.idx);
    updateLagDetail();
  });
  lagSvg.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const bar = event.target.closest('.lag-bar-hit');
    if (!bar) return;
    event.preventDefault();
    selectedIdx = Number(bar.dataset.idx);
    updateLagDetail();
  });
  lagMonthSelect.addEventListener('change', () => {
    selectedIdx = Number(lagMonthSelect.value);
    updateLagDetail();
  });
  dsButtons.forEach(btn => btn.addEventListener('click', () => {
    activeDataset = btn.dataset.lagDataset;
    selectedIdx = activeDataset === 's1' ? 10 : 6;
    renderLagChart();
  }));
  shiftButtons.forEach(btn => btn.addEventListener('click', () => {
    lagShift = Number(btn.dataset.lagShift);
    renderLagChart();
  }));
  renderLagChart();

  // 4. Cost-saving sensitivity calculator (C13)
  const calcRetained = document.getElementById('calcRetained');
  const calcUnitCost = document.getElementById('calcUnitCost');
  const calcRetainedVal = document.getElementById('calcRetainedVal');
  const calcUnitCostVal = document.getElementById('calcUnitCostVal');
  const calcTotal = document.getElementById('calcTotal');
  const calcFormula = document.getElementById('calcFormula');
  const calcReset = document.getElementById('calcReset');

  function updateCalc() {
    const people = Number(calcRetained.value);
    const unit = Number(calcUnitCost.value);
    const total = Math.round(people * unit);
    calcRetainedVal.value = `${fmtInt(people)} 人`;
    calcUnitCostVal.value = `${unit.toFixed(1)} 万元`;
    calcTotal.textContent = `${fmtInt(total)} 万元`;
    const isBase = people === 4500 && Math.abs(unit - 1.2) < 0.01;
    calcFormula.textContent = `${fmtInt(people)} 人 × ${unit.toFixed(1)} 万元/人 = ${fmtInt(total)} 万元${isBase ? '（与项目内部测算基准一致）' : '（敏感性试算情景）'}`;
  }
  calcRetained.addEventListener('input', updateCalc);
  calcUnitCost.addEventListener('input', updateCalc);
  calcReset.addEventListener('click', () => {
    calcRetained.value = '4500';
    calcUnitCost.value = '1.2';
    updateCalc();
  });
  updateCalc();
})();
