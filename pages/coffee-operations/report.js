(() => {
  'use strict';

  // C10: Desensitized monthly operating ledger derived from confirmed Excel records.
  // Columns: [month, revenue index (24m avg ledger income = 100), platform fee % of gross revenue, surplus margin % of ledger income]
  const months = [
    ['2024-10', 95.5, 0.0, 9.2],
    ['2024-11', 76.4, 0.0, -9.6],
    ['2024-12', 72.2, 0.0, -14.5],
    ['2025-01', 70.0, 0.0, -17.1],
    ['2025-02', 70.0, 1.3, -18.5],
    ['2025-03', 80.9, 2.2, -12.4],
    ['2025-04', 90.0, 4.0, -6.6],
    ['2025-05', 96.2, 5.6, -3.0],
    ['2025-06', 100.2, 5.9, 0.0],
    ['2025-07', 103.2, 5.4, -1.5],
    ['2025-08', 106.1, 4.9, 5.7],
    ['2025-09', 102.3, 4.6, 3.5],
    ['2025-10', 151.7, 3.0, 25.8],
    ['2025-11', 95.3, 4.9, 3.1],
    ['2025-12', 91.8, 5.2, 4.0],
    ['2026-01', 93.6, 5.6, 4.5],
    ['2026-02', 87.8, 5.6, 0.9],
    ['2026-03', 106.0, 5.7, 6.7],
    ['2026-04', 110.9, 6.0, 9.4],
    ['2026-05', 116.1, 6.3, 26.5],
    ['2026-06', 123.2, 6.5, 28.5],
    ['2026-07', 122.3, 6.8, 28.2],
    ['2026-08', 120.5, 6.9, 27.6],
    ['2026-09', 117.8, 7.0, 27.9],
  ];

  const formatSignedPct = value => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}%`;
  const formatPct = value => `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}%`;
  const monthCard = document.getElementById('coffee-months');
  const chart = document.getElementById('coffee-bars');
  const axis = document.getElementById('coffee-axis');
  const monthSelect = document.getElementById('coffee-month-select');
  const detail = document.getElementById('coffee-month-detail');
  const ledgerTable = document.getElementById('coffee-ledger-table');
  const metricButtons = [...monthCard.querySelectorAll('[data-coffee-metric]')];
  const columns = { index: 1, margin: 3 };
  let metric = 'index';

  const chartBars = months.map(([date, grossIdx, feePct, marginPct], index) => {
    const label = date.replace('-', '.');
    const multiple = (grossIdx / 100).toFixed(2);
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'coffee-bar-btn';
    bar.dataset.index = String(index);
    bar.title = `${label} · 流水指数 ${grossIdx.toFixed(1)}（${multiple}×） · 盈余率 ${formatPct(marginPct)}`;
    bar.setAttribute('aria-label', `${label}，流水指数 ${grossIdx.toFixed(1)}（月均 ${multiple} 倍），平台扣费占流水 ${feePct.toFixed(1)}%，经营盈余率 ${formatPct(marginPct)}`);
    bar.append(document.createElement('i'));
    bar.addEventListener('click', () => {
      monthSelect.selectedIndex = index;
      showMonth();
    });
    chart.append(bar);
    monthSelect.add(new Option(label, date));
    return bar;
  });
  monthSelect.value = '2026-06';

  if (ledgerTable) {
    ledgerTable.innerHTML =
      '<caption class="site-note">2024.10—2026.09 脱敏月度经营指标 · 流水基准：24 个月月均 = 100（1.00×）</caption>' +
      '<thead><tr><th scope="col">月份</th><th scope="col">流水指数（月均=100）</th><th scope="col">相对月均倍率</th><th scope="col">外卖平台扣费占流水</th><th scope="col">经营盈余率（已扣折旧）</th></tr></thead>' +
      '<tbody>' +
      months.map(([date, grossIdx, feePct, marginPct]) => {
        const multiple = `${(grossIdx / 100).toFixed(2)}×`;
        return `<tr><th scope="row">${date.replace('-', '.')}</th><td>${grossIdx.toFixed(1)}</td><td>${multiple}</td><td>${feePct > 0 ? feePct.toFixed(1) + '%' : '0.0%'}</td><td>${formatPct(marginPct)}</td></tr>`;
      }).join('') +
      '<tr><th scope="row">24 个月全周期</th><td><strong>100.0</strong></td><td><strong>1.00×</strong></td><td><strong>4.6%</strong></td><td><strong>7.9%</strong></td></tr>' +
      '</tbody>';
  }

  function showMonth() {
    const selected = monthSelect.selectedIndex;
    const [date, grossIdx, feePct, marginPct] = months[selected];
    chartBars.forEach((bar, index) => {
      const current = index === selected;
      bar.toggleAttribute('data-current', current);
      bar.setAttribute('aria-pressed', String(current));
    });
    const multiple = (grossIdx / 100).toFixed(2);
    detail.textContent = `${date.replace('-', '.')}：流水指数 ${grossIdx.toFixed(1)}（月均 ${multiple}×）${feePct > 0 ? ` · 平台扣费占流水 ${feePct.toFixed(1)}%` : ' · 当月无外卖扣费'} · 经营盈余率 ${formatPct(marginPct)}`;
  }

  function renderChart() {
    const values = months.map(month => month[columns[metric]]);
    const step = metric === 'index' ? 20 : 10;
    const maximum = Math.ceil(Math.max(...values) / step) * step;
    const minimum = Math.min(0, Math.floor(Math.min(...values) / step) * step);
    const range = maximum - minimum;
    axis.textContent = metric === 'index'
      ? `纵轴范围 0 至 ${maximum}（24 个月月均流水 = 100，即 1.00×）`
      : `纵轴范围 ${formatPct(minimum)} 至 ${formatPct(maximum)}（经营盈余 ÷ 台账收入，零线以下为亏损月份）`;
    chart.style.setProperty('--zero-line', `${maximum / range * 100}%`);
    chartBars.forEach((bar, index) => {
      const value = values[index];
      bar.style.setProperty('--start', `${(maximum - Math.max(0, value)) / range * 100}%`);
      bar.style.setProperty('--length', `${Math.abs(value) / range * 100}%`);
      bar.toggleAttribute('data-negative', value < 0);
    });
    metricButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.coffeeMetric === metric)));
    showMonth();
  }

  metricButtons.forEach(button => button.addEventListener('click', () => {
    metric = button.dataset.coffeeMetric;
    renderChart();
  }));
  monthSelect.addEventListener('change', showMonth);
  renderChart();
  monthCard.hidden = false;

  const categoryCard = document.getElementById('coffee-category-bars');
  const categoryToggle = document.getElementById('coffee-category-toggle');
  if (categoryCard && categoryToggle) {
    const categoryData = {
      volume: [48.8, 26.5, 12.0, 7.5, 2.6, 2.6],
      margin: [47.4, 26.2, 12.4, 7.1, 3.8, 3.1],
    };
    const categoryMax = { volume: 48.8, margin: 47.4 };
    const categoryRows = [...categoryCard.querySelectorAll('li')];
    const categoryButtons = [...categoryToggle.querySelectorAll('[data-coffee-cat]')];
    const renderCategory = metric => {
      categoryRows.forEach((row, index) => {
        const value = categoryData[metric][index];
        row.querySelector('strong').textContent = `${value.toFixed(1)}%`;
        row.querySelector('i').style.setProperty('--bar', `${(value / categoryMax[metric] * 100).toFixed(2)}%`);
      });
      categoryButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.coffeeCat === metric)));
    };
    categoryButtons.forEach(button => button.addEventListener('click', () => renderCategory(button.dataset.coffeeCat)));
    categoryToggle.hidden = false;
    renderCategory('volume');
  }

  const lossInput = document.getElementById('coffee-loss-input');
  const percent = document.getElementById('coffee-loss-percent');
  const cost = document.getElementById('coffee-loss-cost');
  const equation = document.getElementById('coffee-loss-equation');
  const baseLoss = 3.8;
  const juneMargin = 28.5;
  lossInput.addEventListener('input', () => {
    const rate = Number(lossInput.value);
    const shareOfSurplus = rate / juneMargin * 100;
    const marginDelta = baseLoss - rate;
    percent.value = `${rate.toFixed(1)}%`;
    cost.textContent = `${shareOfSurplus.toFixed(1)}%`;
    equation.textContent = `${rate.toFixed(1)}% 损耗 ÷ ${juneMargin.toFixed(1)}% 月盈余率 ≈ ${shareOfSurplus.toFixed(1)}% · 较当前基准盈余率 ${formatSignedPct(marginDelta).replace('%', ' pp')}`;
  });
  document.getElementById('coffee-loss-label').hidden = false;

  const lightbox = document.getElementById('coffeeLightbox');
  const lightboxImg = document.getElementById('coffeeLightboxImage');
  const lightboxCaption = document.getElementById('coffeeLightboxCaption');
  if (lightbox?.showModal && lightboxImg) {
    document.querySelectorAll('.coffee-cover-figure, .coffee-photo-strip figure').forEach(figure => {
      const img = figure.querySelector('img');
      if (!img) return;
      figure.tabIndex = 0;
      figure.setAttribute('role', 'button');
      figure.setAttribute('aria-label', `放大查看：${img.alt}`);
      const open = () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        if (lightboxCaption) lightboxCaption.textContent = figure.querySelector('figcaption')?.textContent || img.alt;
        lightbox.showModal();
      };
      figure.addEventListener('click', open);
      figure.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) lightbox.close();
    });
  }
})();
