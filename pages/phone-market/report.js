(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = (value, decimals = 1) => Number(value).toLocaleString('zh-CN', {maximumFractionDigits: decimals, minimumFractionDigits: decimals});
  const signed = v => `${v >= 0 ? '+' : '−'}${num(Math.abs(v))}`;
  const date = s => s.slice(5).replace('-', '.');
  const state = {mode:'weekly', view:'share', index:25, brand:null, expanded:false, timer:null};
  let data, historyData, costData, colors, raceMaximum, shareReady = false;
  const historyState = {view:'volume', index:9};
  const themeCache = new Map();
  const themeValue = name => {
    if(!themeCache.has(name))themeCache.set(name,getComputedStyle(document.documentElement).getPropertyValue(`--site-${name}`).trim());
    return themeCache.get(name);
  };
  function readableSvg(svg) {
    const matrix=svg.getScreenCTM();
    if(!matrix)return;
    const scale=Math.hypot(matrix.a,matrix.b);
    if(!scale)return;
    const minimum=parseFloat(themeValue('font-min'))||14;
    const scaledMinimum=Math.ceil(minimum/scale*1000)/1000;
    svg.querySelectorAll('text').forEach(text=>text.style.fontSize=`${Math.max(Number(text.dataset.fontSize)||minimum,scaledMinimum)}px`);
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const periodText = p => state.mode === 'weekly' ? `2026 W${p.period} · ${date(p.start)}—${date(p.end)}` : `2026年${p.period}月`;
  const periods = () => data.shares[state.mode];
  const sourceURL = id => data.sources[id].url;
  const sourceAnchor = (id, label = '原帖 ↗') => `<a href="${esc(sourceURL(id))}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  function showSource(title, description, source, quote) {
    $('dialogTitle').textContent = title;
    $('dialogDescription').textContent = description + ` · 发布于 ${data.sources[source].published}`;
    $('dialogQuote').textContent = quote;
    $('dialogLink').href = sourceURL(source);
    $('dialogLink').textContent = '查看 RD 原帖 ↗';
    $('sourceDialog').showModal();
  }
  function stopPlayback() {
    clearInterval(state.timer);
    state.timer = null;
    $('playTimeline').textContent = '▶';
    $('playTimeline').setAttribute('aria-label', '播放品牌份额时间线');
    $('heroPlay').textContent = '▶';
    $('heroPlay').setAttribute('aria-label', '播放首屏品牌排行');
  }
  function setIndex(index) {
    index = Math.max(0, Math.min(periods().length - 1, index));
    if (index === state.index) return;
    state.index = index;
    $('sharePeriod').value = index;
    $('heroPeriod').value = index;
    renderShareSelection();
  }
  function renderRace(p) {
    const sorted = [...data.brands].sort((a,b) => p.values[b.id] - p.values[a.id]);
    const equalRank = b => sorted.filter(other => p.values[other.id] > p.values[b.id]).length + 1;
    const fills = ['#1d4c9e','#286a9c','#26798d','#348086','#3d8a82','#3d8a82'];
    sorted.forEach((b,i) => {
      const row = $('raceBars').querySelector(`[data-brand="${b.id}"]`);
      row.style.transform = `translateY(${i * 41}px)`;
      row.style.setProperty('--rank-fill',fills[equalRank(b)-1]);
      row.querySelector('.race-fill').style.width = `${p.values[b.id] / raceMaximum * 100}%`;
      row.querySelector('.race-value').textContent = num(p.values[b.id]);
      row.setAttribute('aria-label', `${b.id}，第${equalRank(b)}名，份额${num(p.values[b.id])}%`);
    });
    $('snapshotDate').textContent = state.mode === 'weekly' ? `2026 W${p.period}` : `2026年${p.period}月`;
    $('snapshotWindow').textContent = state.mode === 'weekly' ? `${date(p.start)}—${date(p.end)}` : `2026 年 ${p.period} 月`;
    $('snapshotSource').href = sourceURL(p.records['苹果'].source);
  }
  function renderShareChart() {
    const ps = periods(), svg = $('shareChart');
    const left=44, right=978, top=22, bottom=325;
    const x = i => left + i * (right-left)/(ps.length-1);
    let markup = '<title>品牌份额与竞争名次，2026年统计期</title>';
    if (state.view === 'share') {
      const y = v => bottom - v/100 * (bottom-top);
      const all = [...data.brands, {id:'其他', color:themeValue('brand-unknown')}];
      const baseline = ps.map(() => 0);
      all.forEach(b => {
        const lower = [...baseline];
        ps.forEach((p,i) => baseline[i] += b.id==='其他' ? p.others : p.values[b.id]);
        const path = baseline.map((v,i) => `${i===0?'M':'L'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ') + ' ' + lower.map((v,i) => [x(i),y(v)]).reverse().map(([a,b]) => `L${a.toFixed(2)},${b.toFixed(2)}`).join(' ') + 'Z';
        markup += `<path class="chart-path" data-series="${esc(b.id)}" fill="${b.color}" fill-opacity="${b.id==='其他'?'.4':'.82'}" stroke="${b.color}" stroke-width=".8" d="${path}"><title>${esc(b.id)}份额</title></path>`;
        const last = ps.at(-1);
        const val = b.id==='其他'?last.others:last.values[b.id];
        const middle = y((baseline.at(-1)+lower.at(-1))/2);
        markup += `<text x="988" y="${middle+4}" fill="${b.color}" style="font-size:14px">${esc(b.id)} ${num(val)}%</text>`;
      });
      [0,25,50,75,100].forEach(v => markup += `<line x1="${left}" x2="${right}" y1="${y(v)}" y2="${y(v)}" stroke="${themeValue('bg')}" stroke-opacity=".25"/><text class="axis-label" x="4" y="${y(v)+4}">${v}%</text>`);
    } else {
      const rank = (p,id) => data.brands.filter(b=>p.values[b.id]>p.values[id]).length+1;
      const y = r => top + (r-1)/5*(bottom-top);
      [1,2,3,4,5,6].forEach(r => markup += `<line class="chart-grid-line" x1="${left}" x2="${right}" y1="${y(r)}" y2="${y(r)}"/><text class="axis-label" x="15" y="${y(r)+4}">${r}</text>`);
      data.brands.forEach(b => {
        const points = ps.map((p,i)=>`${x(i)},${y(rank(p,b.id))}`).join(' ');
        markup += `<polyline class="chart-path" data-series="${esc(b.id)}" fill="none" stroke="${b.color}" stroke-width="3" points="${points}"/>`;
        ps.forEach((p,i) => markup += `<circle class="chart-path" data-series="${esc(b.id)}" cx="${x(i)}" cy="${y(rank(p,b.id))}" r="${ps.length>10?2.3:4}" fill="${b.color}"/>`);
        // C1: Equal shares stay tied. C3: Offset their labels for legibility.
        const same = data.brands.filter(o=>rank(ps.at(-1),o.id)===rank(ps.at(-1),b.id));
        const offset = same.length>1 ? (same.indexOf(b)-(same.length-1)/2)*17 : 0;
        markup += `<text x="988" y="${y(rank(ps.at(-1),b.id))+4+offset}">${esc(b.id)}</text>`;
      });
    }
    ps.forEach((p,i) => {
      if (ps.length<=6 || i===0 || i===ps.length-1 || i%4===0)
        markup += `<text class="axis-label" x="${x(i)}" y="351" text-anchor="middle">${state.mode==='weekly'?`W${p.period}`:`${p.period}月`}</text>`;
    });
    markup += `<line id="shareCursor" class="share-cursor" x1="${x(state.index)}" x2="${x(state.index)}" y1="${top}" y2="${bottom}"/><text class="axis-label" x="${left}" y="375">${state.mode==='weekly'?'统计周（2026年）':'统计月（2026年）'}${state.view==='rank'?' · 相同份额并列，后续名次按竞争排名跳号':''}</text>`;
    svg.innerHTML = markup;
    svg.setAttribute('aria-label', state.view==='share'?'六大母品牌与其他份额的堆叠面积图':'六大母品牌名次轨迹，相同份额并列');
    svg.onpointermove = event => {
      if (event.pointerType === 'touch' || state.timer) return;
      const rect=svg.getBoundingClientRect();
      const px=(event.clientX-rect.left)/rect.width*1080;
      setIndex(Math.round((px-left)/(right-left)*(ps.length-1)));
    };
    svg.onclick = event => {
      const rect=svg.getBoundingClientRect();
      setIndex(Math.round(((event.clientX-rect.left)/rect.width*1080-left)/(right-left)*(ps.length-1)));
      const p=periods()[state.index];
      showSource(periodText(p), '六大母品牌终端销量份额（含各自子品牌）', p.records['苹果'].source, data.brands.map(b=>`${b.id} ${num(p.values[b.id])}%`).join('\n'));
    };
    $('shareUnit').textContent = state.view==='share' ? '份额 · %' : '名次 · 越小越靠前';
    applyHighlight();
    readableSvg(svg);
  }
  function applyHighlight() {
    document.querySelectorAll('#shareChart [data-series]').forEach(el => el.classList.toggle('is-dim', !!state.brand && el.dataset.series!==state.brand));
    document.querySelectorAll('.brand-chip').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.brand===state.brand)));
  }
  function renderShareSelection() {
    const ps=periods(), p=ps[state.index], first=ps[0], previous=ps[state.index-1];
    renderRace(p);
    if(!shareReady)return;
    $('periodLabel').textContent=periodText(p);
    $('shareSource').href=sourceURL(p.records['苹果'].source);
    document.querySelectorAll('.brand-chip').forEach(el=>el.querySelector('span').textContent=`${el.dataset.brand} ${num(p.values[el.dataset.brand])}%`);
    const cursor=$('shareCursor');
    if(cursor){const x=44+state.index*934/(ps.length-1);cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);}
    $('subbrands').innerHTML = data.brands.filter(b=>b.children.length).flatMap(b=>b.children.map(child=>{
      const within=p.values[child]/p.values[b.id]*100;
      return `<div class="subbrand-line"><div><span>${esc(b.id)} / ${esc(child)}</span><span>市场 ${num(p.values[child])}% · 母品牌内 ${num(within)}%</span></div><div class="subbrand-track"><div class="subbrand-fill" style="--brand:${b.color};width:${within}%"></div></div></div>`;
    })).join('');
    const leaders=[...data.brands].sort((a,b)=>p.values[b.id]-p.values[a.id]);
    const comparison=previous||first;
    const changes=data.brands.map(b=>({brand:b.id,delta:p.values[b.id]-comparison.values[b.id]})).sort((a,b)=>b.delta-a.delta);
    $('shareInsightTitle').textContent=state.mode==='weekly'?'本周份额':'本月份额';
    $('shareInsight').innerHTML=`<p><strong>${leaders.filter(b=>p.values[b.id]===p.values[leaders[0].id]).map(b=>esc(b.id)).join('与')}</strong>以 ${num(p.values[leaders[0].id])}% 居首。六大母品牌合计 <strong>${num(100-p.others)}%</strong>。</p>${previous?`<p>较上一${state.mode==='weekly'?'周':'月'}，${esc(changes[0].brand)}变动 ${signed(changes[0].delta)} 个百分点，${esc(changes.at(-1).brand)}变动 ${signed(changes.at(-1).delta)} 个百分点。</p><p>苹果较本图首期变动 <strong>${signed(p.values['苹果']-first.values['苹果'])} 个百分点</strong>。</p>`:''}`;
  }
  function renderShareTable() {
    $('shareTable').innerHTML = `<thead><tr><th scope="col">统计期</th>${data.brands.map(b=>`<th scope="col">${b.id}</th>`).join('')}<th scope="col">其他（差额）</th><th scope="col">来源</th></tr></thead><tbody>${periods().map(p=>`<tr><th scope="row">${state.mode==='weekly'?`W${p.period}`:`${p.period}月`}</th>${data.brands.map(b=>`<td>${num(p.values[b.id])}%</td>`).join('')}<td>${num(p.others)}%</td><td>${sourceAnchor(p.records['苹果'].source)}</td></tr>`).join('')}</tbody>`;
  }
  function initInsights() {
    const first=data.shares.weekly[0], last=data.shares.weekly.at(-1);
    const change=last.values['苹果']-first.values['苹果'];
    const pro=data.comparisons[0];
    $('insightGrid').innerHTML=`<article class="insight"><strong>${signed(change)}<span> 个百分点</span></strong><h3>苹果的周度份额</h3><p>从 W13 的 ${num(first.values['苹果'])}% 升至 W38 的 ${num(last.values['苹果'])}%。</p><a href="#competition">查看完整时间轴 ↗</a></article><article class="insight"><strong>${num(100-last.others)}%</strong><h3>六大母品牌的合计份额</h3><p>W38 的终端销量份额，包含 iQOO、一加和 realme。</p>${sourceAnchor(last.records['苹果'].source,'查看 W38 原帖 ↗')}</article><article class="insight"><strong>约 +${pro.ratio-100}%</strong><h3>iPhone 18 Pro 系列首销七天销量</h3><p>与上一代 Pro 系列的首销七天相比。</p><a href="#launches">查看同代际对照 ↗</a></article>`;
  }
  function renderSeries() {
    $('seriesGrid').innerHTML=data.series.map((s,index)=>{
      const values=s.points.filter(p=>p.value!==null).map(p=>p.value);
      const max=Math.max(...values)*1.08, min=0;
      const x=w=>35+(w-13)/24*290, y=v=>134-(v-min)/(max-min)*116;
      let line='', area='', active=[];
      const segments=[];
      // C1: Keep gaps for missing units and changes to series membership.
      s.points.forEach(p=>{
        if(p.value===null || s.changes.some(c=>c.week===p.week)) {if(active.length)segments.push(active);active=[];}
        if(p.value!==null)active.push(p);
      });
      if(active.length)segments.push(active);
      segments.forEach(points=>{
        const path=points.map((p,i)=>`${i?'L':'M'}${x(p.week)},${y(p.value)}`).join(' ');
        line+=`<path d="${path}" fill="none" stroke="${colors[s.brand]}" stroke-width="2.4"/>`;
        area+=`<path d="${path} L${x(points.at(-1).week)},134 L${x(points[0].week)},134 Z" fill="url(#seriesGradient${index})"/>`;
      });
      const last=s.points.at(-1);
      const dots=s.points.map(p=>p.value===null?`<text x="${x(p.week)}" y="153" text-anchor="middle">—</text>`:`<circle cx="${x(p.week)}" cy="${y(p.value)}" r="${s.changes.some(c=>c.week===p.week)?5:2}" fill="${colors[s.brand]}" stroke="${s.changes.some(c=>c.week===p.week)?themeValue('text'):'none'}" stroke-width="1.5"/><circle tabindex="0" role="button" data-series-index="${index}" data-week="${p.week}" aria-label="${esc(s.label)} W${p.week}，约${num(p.value,2)}万台，查看来源" cx="${x(p.week)}" cy="${y(p.value)}" r="8" fill="transparent"><title>W${p.week} · 约${num(p.value,2)}万台</title></circle>`).join('');
      return `<article class="series-card" style="--brand:${colors[s.brand]}"><div class="series-card-top"><i class="brand-dot"></i>${esc(s.brand)} · 系列累计</div><h3>${esc(s.label)}</h3><p class="series-card-value">${num(last.value,2)}<span>万台 · 约</span></p><p class="series-card-caption">截至 W37 / 09.13 · 独立纵轴</p><svg class="mini-chart" viewBox="0 0 350 170" role="img" aria-label="${esc(s.label)}累计销量，缺失值和成员变化处断开"><defs><linearGradient id="seriesGradient${index}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colors[s.brand]}" stop-opacity=".23"/><stop offset="1" stop-color="${colors[s.brand]}" stop-opacity="0"/></linearGradient></defs><line x1="35" x2="325" y1="134" y2="134" class="chart-grid-line"/><line x1="35" x2="325" y1="70" y2="70" class="chart-grid-line"/><text x="0" y="138" style="font-size:14px">0</text><text x="0" y="24" style="font-size:14px">${Math.ceil(max)}</text>${area}${line}${dots}<text x="35" y="166" style="font-size:14px">W13</text><text x="325" y="166" text-anchor="end" style="font-size:14px">W37</text></svg><p class="series-selection">${s.changes.length?`成员调整生效周：W${s.changes.map(c=>c.week).join('、W')}。`:'统计口径：RD 系列累计。'} ${s.points.some(p=>p.value===null)?'W17 单位字段缺失，不参与销量绘图。':''}</p><button type="button" data-latest-series="${index}">查看最新记录与原文 ↗</button></article>`;
    }).join('');
    $('scopeEvents').innerHTML=data.series.flatMap(s=>s.changes.map(c=>`<div class="scope-event"><span>W${c.week}</span><div><h4>${esc(s.label)}</h4><p>${esc(c.text)}</p>${sourceAnchor(c.source,'成员变更原帖 ↗')}</div></div>`)).join('');
    function openPoint(index,week) {
      const s=data.series[index], p=s.points.find(p=>p.week===week);
      showSource(`${s.label} · W${week}`, `累计销量，约${num(p.value,2)}万台。${s.scope}`, p.source,p.quote);
    }
    $('seriesGrid').addEventListener('click',event=>{
      const point=event.target.closest('[data-series-index]');
      const latest=event.target.closest('[data-latest-series]');
      if(point)openPoint(Number(point.dataset.seriesIndex),Number(point.dataset.week));
      if(latest)openPoint(Number(latest.dataset.latestSeries),37);
    });
    $('seriesGrid').addEventListener('keydown',event=>{
      if(['Enter',' '].includes(event.key)&&event.target.matches('[data-series-index]')){event.preventDefault();openPoint(Number(event.target.dataset.seriesIndex),Number(event.target.dataset.week));}
    });
  }
  function renderHeatmap() {
    const search=$('modelSearch').value.toLowerCase().replace(/\s/g,'');
    const brand=$('rankBrand').value, sort=$('rankSort').value;
    let models=data.ranking.models.filter(m=>(brand==='all'||m.brand===brand)&&(m.brand+m.label).toLowerCase().replace(/\s/g,'').includes(search));
    const entries=m=>Object.entries(m.points);
    const last=m=>Math.max(...Object.keys(m.points).map(Number));
    const best=m=>Math.min(...Object.values(m.points).map(p=>p.rank));
    models.sort((a,b)=>sort==='weeks'?entries(b).length-entries(a).length||best(a)-best(b):sort==='best'?best(a)-best(b)||entries(b).length-entries(a).length:last(b)-last(a)||a.points[last(a)].rank-b.points[last(b)].rank||a.label.localeCompare(b.label));
    const count=models.length;
    if(!state.expanded&&!search&&brand==='all')models=models.slice(0,20);
    $('modelCount').textContent=`显示 ${models.length} / ${count} 个图中名称`;
    $('expandModels').hidden=!!search||brand!=='all'||count<=20;
    $('expandModels').textContent=state.expanded?'收起机型 ↑':'展开全部机型 ↓';
    if(!models.length){$('heatmap').innerHTML='<p class="chart-note">没有匹配的机型。可以缩短关键词或切换品牌。</p>';return;}
    let html='<div class="heatmap-grid"><div class="heatmap-head" style="text-align:left">机型 / 合并口径</div>'+data.ranking.weeks.map(w=>`<div class="heatmap-head">${w}</div>`).join('')+'<div class="heatmap-head">周数</div>';
    models.forEach(m=>{
      html+=`<div class="heatmap-name" style="--brand:${colors[m.brand]||themeValue('brand-unknown')}" title="${esc(m.brand+' '+m.label)}"><i class="brand-dot"></i><span>${esc(m.label)}</span></div>`;
      data.ranking.weeks.forEach(w=>{
        const p=m.points[w];
        if(!p){html+=`<span class="heatmap-cell empty" title="${esc(m.label)} W${w}：该周无有效排名记录">·</span>`;return;}
        const t=(30-p.rank)/29;
        const low=themeValue('heat-low-rgb').split(',').map(Number), high=themeValue('heat-high-rgb').split(',').map(Number);
        const color=low.map((v,i)=>Math.round(v+t*(high[i]-v)));
        html+=`<button class="heatmap-cell" type="button" data-model="${esc(m.id)}" data-rank-week="${w}" style="--heat:rgb(${color.join(',')});--ink:${themeValue(t>.5?'heat-on-high':'heat-on-low')}" aria-label="${esc(m.label)} W${w}，第${p.rank}名，查看来源" title="${esc(m.label)} · W${w} · 第${p.rank}名">${p.rank}</button>`;
      });
      html+=`<div class="heatmap-weeks">${entries(m).length}</div>`;
    });
    $('heatmap').innerHTML=html+'</div>';
  }
  function renderLaunches() {
    $('launchGrid').innerHTML=data.launch.map(p=>`<article class="launch-card"><p class="eyebrow" style="color:${colors[p.brand]}">${esc(p.brand)} · 终端首销</p><h3>${esc(p.model)}</h3><p class="launch-scope">${esc(p.scope)}</p>${p.observations.map(o=>`<div class="launch-observation"><a href="${esc(sourceURL(o.source))}" target="_blank" rel="noopener noreferrer">${esc(o.window)} ↗</a><strong>${num(o.value,2)}<span>万台 · ${o.bound==='near'?'接近':'约'}</span></strong></div>`).join('')}</article>`).join('');
    $('mixCharts').innerHTML=data.mixes.map(m=>`<div class="mix-item"><p><span>${esc(m.label)}</span>${sourceAnchor(m.source,m.window+' ↗')}</p><div class="mix-strip">${m.parts.map((p,i)=>`<div class="mix-part" style="width:${p.share}%;background:${themeValue(['mix-first','mix-second','mix-third'][i])}" aria-label="${esc(p.model)} ${num(p.share)}%"></div>`).join('')}</div><div class="mix-labels">${m.parts.map((p,i)=>`<span><i style="--mix-color:${themeValue(['mix-first','mix-second','mix-third'][i])}"></i>${esc(p.model)} · ${num(p.share)}%</span>`).join('')}</div></div>`).join('');
    $('comparisonCharts').innerHTML=data.comparisons.map(c=>`<div class="comparison-item"><p class="comparison-label">${esc(c.label)} · ${esc(c.window)}</p><p class="comparison-baseline"><span>基准：${esc(c.baseline)}</span>${sourceAnchor(c.source)}</p><div class="comparison-bar" role="img" aria-label="${esc(c.label)}约为${esc(c.baseline)}的${c.ratio}%" style="--brand:${c.label.startsWith('iPhone')?colors['苹果']:colors['荣耀']}"><div style="width:${c.ratio/150*100}%"></div></div><p class="comparison-value">约 ${c.ratio}% · 对应增幅 ${signed(c.ratio-100)}%</p></div>`).join('');
  }
  function renderPrices() {
    const model=$('priceModel').value;
    const ps=data.prices.filter(p=>model==='all'||p.model===model);
    $('priceTable').innerHTML='<thead><tr><th scope="col">型号</th><th scope="col">配置</th><th scope="col">原帖价格</th><th scope="col">价格类型</th><th scope="col">记录日期</th><th scope="col">来源</th></tr></thead><tbody>'+ps.map(p=>`<tr><td class="price-table-model">${esc(p.model)}</td><td>${esc(p.sku)}</td><td>${p.type.includes('下限')?'最低 ':''}¥${num(p.price,0)}</td><td><span class="price-type ${p.type.includes('国补')?'subsidy':''}">${esc(p.type)}</span></td><td>${esc(p.date)}</td><td>${sourceAnchor(p.source)}</td></tr>`).join('')+'</tbody>';
  }
  function renderAudit() {
    $('auditSummary').textContent='累计销量统一为万台，首销记录按明确的观察窗口换算。统计周按 ISO 周对齐；排名名称统一空格和文字写法，斜杠合并项目按一项统计。';
    $('auditList').innerHTML=`<li>累计销量采用来源的系列汇总；小米 W22、vivo W14 的成员调整分别记录生效周。</li><li>销量单位统一为万台：1K 台 = 0.1 万台，1 亿台 = 10,000 万台。单位字段缺失的点不参与绘图。</li><li>周度日期采用 ISO 周起止日期，月度份额使用来源的月度统计值。</li><li>机型榜单采用图内 TOP30 的有效记录；同名空格差异统一，合并名称按图中一项统计。</li><li>品牌未标注的排名项目单独列示，不计入已命名品牌。</li><li>代际销量比例以对照产品为 100，增长百分比另行计算。</li>`;
    $('sourceIndex').innerHTML=Object.entries(data.sources).sort((a,b)=>b[1].published.localeCompare(a[1].published)).map(([id,s])=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="RD观测 · ${esc(s.published)}">${esc(s.published)} · ${esc(id.slice(-5))} ↗</a>`).join('');
  }
  function renderHistorySelection() {
    const row=historyData.annual[historyState.index], estimated=row.shipmentsBasis==='share-estimate';
    $('historyYear').value=historyState.index;
    $('historyYearLabel').textContent=`${row.year} 年 · ${num(row.total)} 百万台`;
    $('historySnapshotTitle').textContent=`${row.year} 年的市场截面`;
    $('historySnapshot').innerHTML=`<p class="history-total">${num(row.total)}<span>百万台</span></p><p>年度出货量同比 ${signed(row.reportedYoY)}% · 来源发布值。</p><div class="history-topfive">${row.brands.map(b=>`<div><span><i class="brand-dot" style="--brand:${colors[b.brand]}"></i>${esc(b.brand)}${row.brands.filter(other=>other.rank===b.rank).length>1?' · 并列':''}</span><strong>${num(b.share)}%</strong><span>${estimated?'≈ ':''}${num(b.shipments)}M</span></div>`).join('')}</div><p>其他：${num(row.others.share)}% · ${estimated?'≈ ':''}${num(row.others.shipments)}M。</p><p class="chart-note">品牌出货量：${estimated?'按年度总量 × 公布份额折算':'来源发布值'}。${esc(row.brandScope)}。</p>`;
    $('historyYearSource').innerHTML=row.sourceIds.map(id=>historyAnchor(id)).join(' · ');
    const cursor=$('historyCursor');if(cursor){const x=65+historyState.index*915/9;cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);}
  }
  function renderHistoryChart() {
    const rows=historyData.annual, svg=$('historyChart'), isVolume=historyState.view==='volume';
    const x=i=>65+i*915/9, y=v=>292-v/(isVolume?500:40)*252;
    let markup='<title>2016—2025中国智能手机市场年度数据</title>';
    const levels=isVolume?[0,100,200,300,400,500]:[0,10,20,30,40];
    levels.forEach(v=>{markup+=`<line x1="65" x2="980" y1="${y(v)}" y2="${y(v)}" class="chart-grid-line"/><text class="axis-label" x="51" y="${y(v)+5}" text-anchor="end">${v}${isVolume?'':'%'}</text>`;});
    if(isVolume){
      const path=rows.map((r,i)=>`${i?'L':'M'}${x(i)},${y(r.total)}`).join(' ');
      markup+=`<path d="${path} L980,292 L65,292 Z" fill="var(--accent)" fill-opacity=".09"/><path d="${path}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
      rows.forEach((r,i)=>{markup+=`<circle cx="${x(i)}" cy="${y(r.total)}" r="4" fill="var(--accent)"/><text x="${x(i)+(i===0?10:0)}" y="${y(r.total)-15}" text-anchor="${i===0?'start':'middle'}">${num(r.total)}</text><circle tabindex="0" role="button" data-history-index="${i}" cx="${x(i)}" cy="${y(r.total)}" r="12" fill="transparent" aria-label="选择${r.year}年，出货量${r.total}百万台"><title>${r.year} · ${r.total}百万台</title></circle>`;});
    }else{
      data.brands.forEach(brand=>{
        let segment=[];
        const draw=()=>{if(segment.length)markup+=`<path d="${segment.map((p,i)=>`${i?'L':'M'}${x(p.index)},${y(p.share)}`).join(' ')}" fill="none" stroke="${brand.color}" stroke-width="2.5"/>`;segment=[];};
        rows.forEach((row,index)=>{
          const point=row.brands.find(b=>b.brand===brand.id);
          if(!point){draw();return;}
          segment.push({...point,index});
          markup+=`<circle tabindex="0" role="button" data-history-index="${index}" cx="${x(index)}" cy="${y(point.share)}" r="4.5" fill="${brand.color}" aria-label="${row.year}年${esc(brand.id)}份额${point.share}%，选择该年"><title>${row.year} · ${brand.id} ${point.share}%</title></circle>`;
        });draw();
      });
    }
    rows.forEach((row,i)=>markup+=`<text class="axis-label" x="${x(i)}" y="324" text-anchor="middle">${row.year}</text>`);
    markup+=`<line id="historyCursor" class="share-cursor" x1="${x(historyState.index)}" x2="${x(historyState.index)}" y1="30" y2="292"/><text class="axis-label" x="65" y="353">IDC 年度市场数据 · ${isVolume?'出货量，百万台':'年度TOP5品牌份额，榜外年份留空'}</text>`;
    svg.innerHTML=markup;svg.setAttribute('aria-label',isVolume?'2016—2025年度出货量':'2016—2025品牌份额轨迹，未进入TOP5年份断开');
    $('historyUnit').textContent=isVolume?'出货量 · 百万台':'份额 · %';
    $('historyLegend').innerHTML=isVolume?'<span class="chart-unit">中国智能手机年度出货量 · 2016—2025</span>':data.brands.map(b=>`<span class="history-legend-item"><i class="brand-dot" style="--brand:${b.color}"></i>${esc(b.id)}</span>`).join('');
    readableSvg(svg);
  }
  function historyAnchor(id,label) {
    const source=historyData.sources[id];
    return `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" title="${esc(source.publisher)}">${esc(label||source.label)} ↗</a>`;
  }
  function initHistory() {
    const rows=historyData.annual, first=rows[0], last=rows.at(-1);
    $('historyIntroduction').textContent=`中国智能手机出货量从 ${first.year} 年的 ${num(first.total/100,3)} 亿台降至 ${last.year} 年的 ${num(last.total/100,3)} 亿台，累计减少约 ${num((1-last.total/first.total)*100)}%。期间在 2021 年和 2024 年回升。`;
    $('contextAnnualYear').textContent=`${last.year} 全年`;
    $('contextAnnualVolume').innerHTML=`${num(last.total/100,3)}<span>亿台</span>`;
    $('contextAnnualYoY').textContent=`同比 ${signed(last.reportedYoY)}%`;
    const appleFirst=first.brands.find(b=>b.brand==='苹果'), appleLast=last.brands.find(b=>b.brand==='苹果');
    $('historyAppleReading').textContent=`苹果份额从 ${first.year} 年的 ${num(appleFirst.share)}% 提升至 ${last.year} 年的 ${num(appleLast.share)}%，同期出货量从 ${num(appleFirst.shipments*100,0)} 万台变为 ${num(appleLast.shipments*100,0)} 万台，增长约 ${num((appleLast.shipments/appleFirst.shipments-1)*100)}%。份额增幅高于出货量增幅，反映了市场总量收缩的影响。`;
    $('historyCompetitionReading').textContent=`年度榜单第一项与第五项的份额差从 ${num(first.brands[0].share-first.brands[4].share)} 个百分点缩至 ${num(last.brands[0].share-last.brands[4].share)} 个百分点。`;
    const volume=(row,item)=>`${row.shipmentsBasis==='share-estimate'?'≈ ':''}${num(item.shipments)}M`;
    $('historyTable').innerHTML=`<thead><tr><th scope="col">年份</th>${[1,2,3,4,5].map(n=>`<th scope="col">榜单第${n}项</th>`).join('')}<th scope="col">其他</th><th scope="col">市场总量</th><th scope="col">同比</th><th scope="col">品牌出货量口径</th><th scope="col">来源</th></tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${row.year}</th>${row.brands.map(b=>`<td>${esc(b.brand)}${row.brands.filter(other=>other.rank===b.rank).length>1?'（并列）':''}<br>${num(b.share)}% · ${volume(row,b)}</td>`).join('')}<td>${num(row.others.share)}% · ${volume(row,row.others)}</td><td>${num(row.total)}M</td><td>${signed(row.reportedYoY)}%</td><td>${row.shipmentsBasis==='share-estimate'?'按份额折算':'来源发布值'}</td><td>${row.sourceIds.map(id=>historyAnchor(id)).join('<br>')}</td></tr>`).join('')}</tbody>`;
    $('historyBrandTable').innerHTML=`<thead><tr><th scope="col">年份</th>${data.brands.map(b=>`<th scope="col">${esc(b.id)}</th>`).join('')}<th scope="col">其他</th></tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${row.year}</th>${data.brands.map(b=>{const point=row.brands.find(p=>p.brand===b.id);return `<td>${point?`${num(point.share)}%`:'—'}</td>`;}).join('')}<td>${num(row.others.share)}%</td></tr>`).join('')}</tbody>`;
    $('historySources').innerHTML=Object.keys(historyData.sources).map(id=>historyAnchor(id)).join('');
    $('historyYear').addEventListener('input',()=>{historyState.index=Number($('historyYear').value);renderHistorySelection();});
    document.querySelectorAll('[data-history-view]').forEach(button=>button.addEventListener('click',()=>{historyState.view=button.dataset.historyView;document.querySelectorAll('[data-history-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderHistoryChart();renderHistorySelection();}));
    const selectPoint=event=>{const point=event.target.closest('[data-history-index]');if(point){historyState.index=Number(point.dataset.historyIndex);renderHistorySelection();}};
    $('historyChart').addEventListener('click',selectPoint);
    $('historyChart').addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();selectPoint(event);}});
    renderHistoryChart();renderHistorySelection();
  }
  const researchAnchor = (id,label) => {
    const source=costData.sources[id];
    return `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(label||source.label)} ↗</a>`;
  };
  function showCostPair(index) {
    const pair=costData.pairs[index], delta=pair.newPrice-pair.oldPrice;
    $('dialogTitle').textContent=`${pair.current} · ${pair.sku}`;
    $('dialogDescription').textContent='中国大陆官方首发价 · 折扣前';
    $('dialogQuote').textContent=`${pair.previous}（${pair.sku}）\n${pair.oldDate} · ¥${num(pair.oldPrice,0)}\n\n${pair.current}（${pair.sku}）\n${pair.newDate} · ¥${num(pair.newPrice,0)}\n\n差额 +¥${num(delta,0)} · 增幅 +${num(delta/pair.oldPrice*100)}%\n来源：${[...pair.oldSources,...pair.newSources].map(id=>costData.sources[id].label).join('、')}`;
    $('dialogLink').href=costData.sources[pair.newSources[0]].url;
    $('dialogLink').textContent='查看新机官方发布 ↗';
    $('sourceDialog').showModal();
  }
  function renderPriceChange() {
    const pairs=costData.pairs.map((pair,index)=>({...pair,index})).filter(p=>$('costPairScope').value==='all'||p.featured);
    const svg=$('priceChangeChart'), height=60+pairs.length*76;
    svg.setAttribute('viewBox',`0 0 1080 ${height}`);
    const x=price=>345+price/12000*440;
    let markup='<title>官方首发价与同档容量的新旧代对照</title>';
    [0,4000,8000,12000].forEach(v=>markup+=`<line x1="${x(v)}" x2="${x(v)}" y1="18" y2="${height-38}" class="chart-grid-line"/><text class="axis-label" x="${x(v)}" y="${height-10}" text-anchor="middle">${num(v,0)}</text>`);
    pairs.forEach((p,i)=>{
      const y=41+i*76, delta=p.newPrice-p.oldPrice, color=colors[p.brand];
      markup+=`<text x="8" y="${y-3}" data-font-size="16">${esc(p.current)}</text><text class="axis-label" x="8" y="${y+21}">前代：${esc(p.previous)} · ${esc(p.sku)}</text><line x1="${x(p.oldPrice)}" x2="${x(p.newPrice)}" y1="${y}" y2="${y}" stroke="${color}" stroke-width="3"/><circle cx="${x(p.oldPrice)}" cy="${y}" r="6" fill="var(--panel)" stroke="${color}" stroke-width="2"/><circle cx="${x(p.newPrice)}" cy="${y}" r="7" fill="${color}"/><text x="${x(p.oldPrice)-12}" y="${y+5}" text-anchor="end">${num(p.oldPrice,0)}</text><text x="${x(p.newPrice)+13}" y="${y+5}">${num(p.newPrice,0)}</text><text x="885" y="${y+5}" style="fill:${color}">+${num(delta,0)} 元 / +${num(delta/p.oldPrice*100)}%</text><circle tabindex="0" role="button" data-cost-pair="${p.index}" cx="${x(p.newPrice)}" cy="${y}" r="15" fill="transparent" aria-label="${esc(p.current)} ${esc(p.sku)}，比前代上涨${delta}元，查看报价来源"><title>${p.previous} ¥${p.oldPrice} → ${p.current} ¥${p.newPrice}</title></circle>`;
    });
    svg.innerHTML=markup;readableSvg(svg);
  }
  function renderContracts() {
    const svg=$('contractChart'), x=v=>175+v*3.45;
    let markup='<title>各次发布日期的2026季度合同价环比预测区间</title>';
    [0,25,50,75,100].forEach(v=>markup+=`<line x1="${x(v)}" x2="${x(v)}" y1="18" y2="270" class="chart-grid-line"/><text class="axis-label" x="${x(v)}" y="294" text-anchor="middle">${v}%</text>`);
    costData.contracts.forEach((q,i)=>{
      markup+=`<text x="4" y="${44+i*64}">${esc(q.quarter)}</text>`;
      ['dram','nand'].forEach((metric,j)=>{
        const y=39+i*64+j*22, range=q[metric], color=colors[metric==='dram'?'苹果':'小米'];
        markup+=`<text x="110" y="${y+5}" text-anchor="end" style="fill:${color}">${range[0]}–${range[1]}%</text><line x1="${x(range[0])}" x2="${x(range[1])}" y1="${y}" y2="${y}" stroke="${color}" stroke-width="9" stroke-linecap="round"><title>${q.quarter} ${metric.toUpperCase()} · ${range.join('–')}% · ${costData.sources[q.source].date}预测</title></line>`;
      });
    });
    svg.innerHTML=markup;readableSvg(svg);
    $('contractSources').innerHTML=costData.contracts.map(q=>researchAnchor(q.source,`${q.quarter.slice(5)} · ${costData.sources[q.source].date}`)).join('');
  }
  function renderScenario() {
    const memory=Number($('memoryCost').value), increase=Number($('memoryIncrease').value), pass=Number($('passThrough').value), delta=memory*increase/100*pass/100;
    $('memoryCostValue').value=`${num(memory,0)} 元`;$('memoryIncreaseValue').value=`${increase}%`;$('passThroughValue').value=`${pass}%`;
    $('scenarioDelta').textContent=`+${num(delta,0)} 元`;
    $('scenarioFormula').textContent=`${num(memory,0)} 元 × ${increase}% × ${pass}% = ${num(delta,0)} 元；相当于 ${num(costData.scenario.baselinePrice,0)} 元示例售价的 ${num(delta/costData.scenario.baselinePrice*100)}%。`;
  }
  function initCosts() {
    const deltas=costData.pairs.map(p=>p.newPrice-p.oldPrice), changes=costData.pairs.map((p,i)=>deltas[i]/p.oldPrice*100);
    $('costSummary').innerHTML=`<article class="insight"><strong>${costData.pairs.length}<span> 组</span></strong><h3>同容量首发价样本</h3><p>苹果、荣耀和 vivo 样本均涨价。</p></article><article class="insight"><strong>${Math.min(...deltas)}—${Math.max(...deltas)}<span> 元</span></strong><h3>两代官方首发价差</h3><p>统一采用折扣前首发价。</p></article><article class="insight"><strong>${num(Math.min(...changes))}—${num(Math.max(...changes))}<span>%</span></strong><h3>样本涨幅范围</h3><p>每组价差以对应前代的首发价为基数。</p></article>`;
    $('costPairTable').innerHTML='<thead><tr><th scope="col">对照</th><th scope="col">容量</th><th scope="col">前代首发</th><th scope="col">新代首发</th><th scope="col">变化</th><th scope="col">前代发布日</th><th scope="col">新代发布日</th><th scope="col">报价来源</th></tr></thead><tbody>'+costData.pairs.map(p=>`<tr><th scope="row">${esc(p.previous)} → ${esc(p.current)}</th><td>${esc(p.sku)}</td><td>¥${num(p.oldPrice,0)}</td><td>¥${num(p.newPrice,0)}</td><td>+${p.newPrice-p.oldPrice}元<br>+${num((p.newPrice/p.oldPrice-1)*100)}%</td><td>${esc(p.oldDate)}</td><td>${esc(p.newDate)}</td><td>${p.oldSources.map(id=>researchAnchor(id)).join('<br>')}<br>${p.newSources.map(id=>researchAnchor(id)).join('<br>')}</td></tr>`).join('')+'</tbody>';
    $('costPairScope').addEventListener('change',renderPriceChange);
    const openPair=event=>{const point=event.target.closest('[data-cost-pair]');if(point){const index=Number(point.dataset.costPair);$('costSelection').textContent=`${costData.pairs[index].previous} → ${costData.pairs[index].current} · ${costData.pairs[index].sku}`;showCostPair(index);}};
    $('priceChangeChart').addEventListener('click',openPair);
    $('priceChangeChart').addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();openPair(event);}});
    $('costMacroSources').innerHTML=['rdjuly','rdsept','idc'].map(id=>researchAnchor(id)).join('');
    $('costSourceIndex').innerHTML=Object.keys(costData.sources).map(id=>researchAnchor(id,`${costData.sources[id].date||costData.sources[id].checked} · ${costData.sources[id].label}`)).join('');
    ['memoryCost','memoryIncrease','passThrough'].forEach(id=>$(id).addEventListener('input',renderScenario));
    renderPriceChange();renderContracts();renderScenario();
  }
  function deferSections(renderers, chartSizes) {
    // C3: Build each off-screen section once, then hydrate any remaining sections for print.
    const pending = new Map(Object.entries(renderers).map(([id, render]) => [$(id), render]).filter(([el]) => Boolean(el)));
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          entries.filter(entry => entry.isIntersecting).forEach(entry => renderSection(entry.target));
        }, {rootMargin: '300px 0px'})
      : null;
    function renderSection(section) {
      const render = pending.get(section);
      if(!render)return;
      pending.delete(section);
      observer?.unobserve(section);
      render();
      section.querySelectorAll('svg[viewBox]').forEach(svg => {
        chartSizes?.observe(svg);
        readableSvg(svg);
      });
    }
    // C5: Render the linked section and all sections above it so scroll position never shifts.
    function renderAnchor() {
      const target = $(location.hash.slice(1));
      if(!target)return;
      const targetSection = target.closest('.report-section');
      for (const [section] of [...pending]) {
        renderSection(section);
        if (section === targetSection) break;
      }
      requestAnimationFrame(() => target.scrollIntoView({behavior:'instant',block:'start'}));
    }
    const renderAll = () => pending.forEach((render, section) => renderSection(section));
    if(observer)pending.forEach((render, section) => observer.observe(section));
    else renderAll();
    window.addEventListener('beforeprint',renderAll);
    window.addEventListener('hashchange',renderAnchor);
    renderAnchor();
  }
  async function init() {
    const load=async name=>{const response=await fetch(`phone-market/${name}.json`);if(!response.ok)throw new Error(`${name}数据暂时无法读取`);return response.json();};
    [data,historyData,costData]=await Promise.all(['data','history','cost-analysis'].map(load));
    const contractResponse=await fetch(new URL(costData.contractData,new URL('phone-market/cost-analysis.json',document.baseURI)));
    if(!contractResponse.ok)throw new Error('季度价格资料加载失败');
    const contractData=await contractResponse.json();
    costData.contracts=contractData.contracts;
    costData.sources={...costData.sources,...contractData.sources};
    const brandTokens={'苹果':'apple','华为':'huawei','小米':'xiaomi','vivo':'vivo','OPPO':'oppo','荣耀':'honor'};
    data.brands.forEach(b=>b.color=themeValue(`brand-${brandTokens[b.id]}`));
    colors=Object.fromEntries(data.brands.map(b=>[b.id,b.color]));
    colors.iQOO=colors.vivo;colors['一加']=colors.OPPO;colors.realme=colors.OPPO;colors.REDMI=colors['小米'];
    raceMaximum=Math.ceil(Math.max(...Object.values(data.shares).flatMap(ps=>ps.flatMap(p=>data.brands.map(b=>p.values[b.id]))))/5)*5;
    $('raceBars').innerHTML=data.brands.map(b=>`<div class="race-row" data-brand="${esc(b.id)}"><span class="race-brand">${esc(b.id)}</span><div class="race-track"><div class="race-fill"></div></div><span class="race-value"></span></div>`).join('');
    $('shareLegend').addEventListener('click',event=>{const b=event.target.closest('[data-brand]');if(b){state.brand=state.brand===b.dataset.brand?null:b.dataset.brand;applyHighlight();}});
    document.querySelectorAll('[data-share-mode]').forEach(button=>button.addEventListener('click',()=>{
      stopPlayback();state.mode=button.dataset.shareMode;state.index=periods().length-1;
      $('sharePeriod').max=state.index;$('sharePeriod').value=state.index;
      $('heroPeriod').max=state.index;$('heroPeriod').value=state.index;
      document.querySelectorAll('[data-share-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      renderShareChart();renderShareSelection();
      if($('shareTable').closest('details').open)renderShareTable();
    }));
    document.querySelectorAll('[data-share-view]').forEach(button=>button.addEventListener('click',()=>{
      state.view=button.dataset.shareView;document.querySelectorAll('[data-share-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderShareChart();
    }));
    $('sharePeriod').addEventListener('input',()=>{stopPlayback();setIndex(Number($('sharePeriod').value));});
    $('heroPeriod').addEventListener('input',()=>{stopPlayback();setIndex(Number($('heroPeriod').value));});
    const togglePlayback=()=>{
      if(state.timer){stopPlayback();return;}
      if(state.index===periods().length-1)setIndex(0);
      $('playTimeline').textContent='Ⅱ';$('playTimeline').setAttribute('aria-label','暂停品牌份额时间线');
      $('heroPlay').textContent='Ⅱ';$('heroPlay').setAttribute('aria-label','暂停首屏品牌排行');
      state.timer=setInterval(()=>{if(state.index===periods().length-1){stopPlayback();return;}setIndex(state.index+1);},reducedMotion?1100:750);
    };
    $('playTimeline').addEventListener('click',togglePlayback);
    $('heroPlay').addEventListener('click',togglePlayback);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlayback();});
    ['modelSearch','rankBrand','rankSort'].forEach(id=>$(id).addEventListener(id==='modelSearch'?'input':'change',renderHeatmap));
    $('expandModels').addEventListener('click',()=>{state.expanded=!state.expanded;renderHeatmap();});
    $('heatmap').addEventListener('click',event=>{
      const cell=event.target.closest('[data-model]');if(!cell)return;
      document.querySelector('.heatmap-cell.selected')?.classList.remove('selected');cell.classList.add('selected');
      const m=data.ranking.models.find(m=>m.id===cell.dataset.model), w=Number(cell.dataset.rankWeek), p=m.points[w];
      $('rankSelection').textContent=`${m.label} · 2026 W${w} · 第${p.rank}名 · OCR${p.confidence==='high'?'高':'中'}置信度`;
      showSource(`${m.label} · W${w}`, `图中第 ${p.rank} 名 · OCR ${p.confidence==='high'?'高':'中'}置信度`,data.ranking.sources[w],`原提取名称：${p.originalModel}\n本页显示名称：${m.label}\n图中排名：第${p.rank}名\n品牌归类：${m.brand}`);
    });
    $('priceModel').addEventListener('change',renderPrices);
    $('closeDialog').addEventListener('click',()=>$('sourceDialog').close());
    $('sourceDialog').addEventListener('click',event=>{if(event.target===$('sourceDialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}});
    initInsights();
    renderRace(periods()[state.index]);
    const chartSizes = 'ResizeObserver' in window
      ? new ResizeObserver(entries=>entries.forEach(entry=>readableSvg(entry.target)))
      : null;
    deferSections({
      history: initHistory,
      competition() {
        shareReady = true;
        $('shareLegend').innerHTML=data.brands.map(b=>`<button class="brand-chip" type="button" data-brand="${esc(b.id)}" aria-pressed="false" style="--brand:${b.color}"><i></i><span>${esc(b.id)}</span></button>`).join('');
        const details = $('shareTable').closest('details');
        details.addEventListener('toggle',() => {if(details.open)renderShareTable();});
        if(details.open)renderShareTable();
        renderShareChart();
        renderShareSelection();
      },
      flagships: renderSeries,
      models() {
        $('rankBrand').innerHTML+=[...new Set(data.ranking.models.map(m=>m.brand))].sort().map(b=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');
        renderHeatmap();
      },
      launches: renderLaunches,
      'storage-cost': initCosts,
      prices() {
        $('priceModel').innerHTML+=[...new Set(data.prices.map(p=>p.model))].map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
        renderPrices();
      },
      methodology: renderAudit
    }, chartSizes);
    window.addEventListener('beforeprint',renderShareTable);
    document.documentElement.dataset.reportReady='true';
  }
  init().catch(error=>{console.error(error);$('insightGrid').innerHTML='';$('loadError').hidden=false;$('loadError').textContent='交互数据暂时无法加载，请刷新页面。若直接打开本地HTML，请通过本地预览地址查看；页面底部仍提供报告数据下载。';});
})();
