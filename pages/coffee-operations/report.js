(() => {
  'use strict';

  // C10: Desensitized monthly operating ledger derived from confirmed Excel records.
  // Columns: [month, grossIndex (24m avg gross = 100), platformFeePctOfGross (%), surplusMarginOfIncome (%)]
  const months = [
    ['2024-10', 110.4, 0.0, 23.7],
    ['2024-11', 72.3, 0.0, -0.1],
    ['2024-12', 68.3, 0.0, -3.9],
    ['2025-01', 66.2, 0.0, -5.9],
    ['2025-02', 67.0, 1.3, -7.6],
    ['2025-03', 78.2, 2.2, 1.8],
    ['2025-04', 88.7, 4.0, 5.5],
    ['2025-05', 96.4, 5.6, 9.1],
    ['2025-06', 100.7, 5.9, 11.3],
    ['2025-07', 103.1, 5.4, 13.6],
    ['2025-08', 105.5, 4.9, 15.9],
    ['2025-09', 101.5, 4.6, 14.8],
    ['2025-10', 148.0, 3.0, 33.1],
    ['2025-11', 94.8, 4.9, 11.3],
    ['2025-12', 91.7, 5.2, 9.0],
    ['2026-01', 93.7, 5.6, 9.8],
    ['2026-02', 87.9, 5.6, 6.3],
    ['2026-03', 106.3, 5.7, 16.8],
    ['2026-04', 111.6, 6.0, 13.9],
    ['2026-05', 117.2, 6.3, 20.8],
    ['2026-06', 124.6, 6.5, 23.4],
    ['2026-07', 124.0, 6.8, 23.0],
    ['2026-08', 122.4, 6.9, 22.3],
    ['2026-09', 119.7, 7.0, 21.5],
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
      '<tr><th scope="row">24 个月全周期</th><td><strong>100.0</strong></td><td><strong>1.00×</strong></td><td><strong>4.6%</strong></td><td><strong>14.0%</strong></td></tr>' +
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
    const step = metric === 'index' ? 50 : 10;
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

  const lossInput = document.getElementById('coffee-loss-input');
  const percent = document.getElementById('coffee-loss-percent');
  const cost = document.getElementById('coffee-loss-cost');
  const equation = document.getElementById('coffee-loss-equation');
  const baseLoss = 3.8;
  const juneMargin = 23.4;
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
