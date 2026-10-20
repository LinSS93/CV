/* All numeric panels consume a sourced snapshot; no remote chart runtime. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = n => Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
  const range = r => `${r[0]}–${r[1]}%`;
  const kinds = {industry_estimate:'行业统计',forecast:'预测',technical_reference:'技术资料',manufacturer_spec:'厂商规格',manufacturer_announcement:'厂商公告',price_evidence:'首发价与配置证据'};
  let data, guide, phone, contracts, sources, selectedQuarter = 3, priceView = 'both', selectedBandwidth = 0;
  let albumStep = 0, aiMode = 'inference', aiStep = 0, routeMode = 'dram', routeStep = 0, selectedCell = 2, powerOff = false;
  const pressed = (selector,value,key) => document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(value))));
  const quarterNotes = [
    ['需求与采购同时推高预期','AI与数据中心采购持续扩大，PC采购也超出供应端预期。DRAM与NAND全年首季的预测涨幅都处于高位。','Q1采用2月2日修订预测，传统DRAM与整体NAND分别统计。'],
    ['消费需求转弱，采购成本仍高','供应商优先安排服务器等高价值产品。手机与电脑品牌可以买得更谨慎，但能获得的供货额度仍有限，价格压力并未同步消失。','Q2采用3月31日预测；价格变化基准为上一季度。'],
    ['消费需求放缓，涨幅回落','手机和电脑端采购更谨慎，供应商调整价格策略。DRAM与NAND的预测涨幅较上半年显著降低，企业级应用仍支撑需求。','Q3采用7月3日预测；涨幅降低表示上升速度减缓。'],
    ['服务器与消费端，走向不同节奏','服务器需求仍强，消费品牌靠库存缓冲。整体涨价趋势延续，企业级SSD是预计涨幅较Q3扩大的类别。','Q4采用9月30日预测；季度结算结果按后续同口径统计更新。']
  ];
  const sourceAnchor = (id,label) => `<a class="source-link" href="${esc(sources[id].url)}" target="_blank" rel="noopener noreferrer">${esc(label||sources[id].label)} ↗</a>`;
  function showSource(id) {
    const s = sources[id];
    $('dialogTitle').textContent = s.label;
    $('dialogDate').textContent = `${s.date?'发布于':'核对于'} ${s.date||s.checked} · ${kinds[s.kind]||'价格预测'}`;
    $('dialogEvidence').textContent = s.evidence;
    $('dialogSource').href = s.url;
    $('sourceDialog').showModal();
  }
  function renderHero() {
    const opening = guide.openingPairs.map(key=>phone.pairs.find(p=>`${p.previous}|${p.sku}`===key));
    ['heroDramData','heroNandData'].forEach(id=>$(id).innerHTML=Array.from({length:16},()=>'<i></i>').join(''));
    const max = Math.max(...opening.map(v=>v.newPrice));
    const citation = (ids,year) => ids.map(id=>`<button type="button" class="source-button" data-source="phone_${esc(id)}">${year} · ${esc(phone.sources[id].label)} ↗</button>`).join('');
    $('phoneSamples').innerHTML = opening.map(v=>`<article class="site-card phone-sample"><div class="sample-identity"><p class="site-eyebrow">${esc(v.brand)} / ${esc(v.sku)}</p><h3>${esc(v.previous)}<span>→ ${esc(v.current)}</span></h3></div><div class="sample-comparison"><div class="sample-price"><span>2025年首发</span><strong>¥${num(v.oldPrice)}</strong></div><div class="sample-bar"><i style="width:${v.oldPrice/max*100}%"></i></div><div class="sample-price"><span>2026年首发</span><strong>¥${num(v.newPrice)}</strong></div><div class="sample-bar current"><i style="width:${v.newPrice/max*100}%"></i></div></div><p class="sample-delta">+${num(v.newPrice-v.oldPrice)}元 <span>+${num((v.newPrice/v.oldPrice-1)*100)}%</span></p><details class="sample-sources"><summary>${esc(v.brand)}样本 · 查看价格与配置证据</summary><div>${citation(v.oldSources,'2025')}${citation(v.newSources,'2026')}</div></details></article>`).join('');
    $('phoneTable').innerHTML = '<caption class="site-note">中国大陆 · 同容量官方首发价 · 单位：元</caption><thead><tr><th scope="col">容量</th><th scope="col">2025年产品 / 日期</th><th scope="col">首发价</th><th scope="col">2026年产品 / 日期</th><th scope="col">首发价</th><th scope="col">价差 / 来源</th></tr></thead><tbody>'+phone.pairs.map(v=>`<tr><th scope="row">${esc(v.sku)}</th><td>${esc(v.previous)}<br>${esc(v.oldDate)}</td><td>${num(v.oldPrice)}</td><td>${esc(v.current)}<br>${esc(v.newDate)}</td><td>${num(v.newPrice)}</td><td>+${num(v.newPrice-v.oldPrice)}<br>${citation(v.oldSources,'2025')}${citation(v.newSources,'2026')}</td></tr>`).join('')+'</tbody>';
  }
  function renderPower() {
    $('heroHardware').classList.toggle('is-power-off',powerOff);
    $('heroPower').setAttribute('aria-pressed',String(powerOff));
    $('heroPowerState').textContent=powerOff?'供电关闭':'供电恢复';
    $('heroDramState').textContent=powerOff?'工作数据已清空':'重新载入工作数据';
    $('heroPowerReading').textContent=powerOff?'运行内存不保留原数据；闪存中的文件仍在。再次点击恢复供电。':'恢复供电后，应用可以从闪存重新载入工作数据，文件一直保留。';
  }
  function renderPrices(rebuild = false) {
    if(rebuild || !$('pricePlot').children.length) $('pricePlot').innerHTML = '<div class="plot-axis" style="margin-top:26px"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>' + contracts.contracts.map((q,i)=>`<div class="price-row ${i===selectedQuarter?'is-selected':''}"><div class="quarter-label">${esc(q.quarter.slice(5))}<span>发布时预测</span></div><div class="range-tracks">${['dram','nand'].filter(k=>priceView==='both'||priceView===k).map(k=>`<div class="range-track" style="--series:var(--site-chart-${k})"><i class="range-stem" style="width:${q[k][0]}%"></i><span class="range-value" style="left:${Math.max(15,Math.min(84,(q[k][0]+q[k][1])/2))}%">+${range(q[k])}</span><button type="button" class="range-mark" data-range-source="${esc(q.source)}" data-quarter="${i}" aria-label="${q.quarter} ${k==='dram'?'传统DRAM':'整体NAND'} 预测上涨${range(q[k])}，查看来源"><i style="left:${q[k][0]}%;width:${q[k][1]-q[k][0]}%" aria-hidden="true"></i></button></div>`).join('')}</div></div>`).join('');
    if(!$('quarterControls').children.length)$('quarterControls').innerHTML = contracts.contracts.map((q,i)=>`<button type="button" data-quarter="${i}" aria-pressed="${i===selectedQuarter}">${esc(q.quarter.slice(5))}</button>`).join('');
    pressed('#quarterControls button',selectedQuarter,'quarter');
    document.querySelectorAll('.price-row').forEach((row,i)=>row.classList.toggle('is-selected',i===selectedQuarter));
    const q = contracts.contracts[selectedQuarter], s = sources[q.source], note = quarterNotes[selectedQuarter];
    $('quarterDate').textContent = `${q.quarter} / ${s.date} 发布`;
    $('quarterTitle').textContent = note[0];
    $('quarterNumbers').innerHTML = ['dram','nand'].map(k=>`<div style="--series:var(--site-chart-${k})"><strong>+${range(q[k])}</strong><span>${k==='dram'?'传统DRAM':'整体NAND'} · 环比预测</span></div>`).join('');
    $('quarterReading').textContent = note[1]; $('quarterScope').textContent = note[2]; $('quarterSource').href = s.url;
    $('quarterExample').textContent = `读法示例：假设上一季度同口径采购价格为100元，按本季传统DRAM预测，将变为${100+q.dram[0]}–${100+q.dram[1]}元。100元仅是说明环比的假设基数。`;
    document.querySelectorAll('[data-price-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.priceView===priceView)));
  }
  function renderMarket() {
    const s = data.statistics;
    $('marketRevenue').innerHTML = `${num(s.revenueBillionUSD*10)} <span>亿美元 / ${esc(s.period)}</span>`;
    $('revenueReading').textContent=`${s.period}产业营收环比增长${num(s.revenueQoqPct)}%。`;
    $('supplierStack').innerHTML = s.shares.map(v=>`<span style="--series:var(--site-${v.color});width:${v.share}%" title="${esc(v.name)} ${v.share}%"></span>`).join('');
    $('supplierList').innerHTML = s.shares.map(v=>`<div><span style="--series:var(--site-${v.color})"><i aria-hidden="true"></i>${esc(v.name)}</span><strong>${v.share}%${v.basis?'（余项）':''}</strong></div>`).join('');
    const segmentLabels = ['服务器运行内存','手机运行内存','企业级固态硬盘','电脑SSD / 手机UFS'];
    const segmentReadings = ['服务器采购较强，供应商优先安排供货；工艺与交付仍有限制。','品牌的低价库存消耗，补货成本提高；需求较弱也没有消除供货压力。','AI服务中的数据、检索与缓存增加存储需求，新增供给多已被订单锁定。','消费品牌依靠库存、谨慎补货，并调整部分容量配置来消化较高成本。'];
    $('segmentGrid').innerHTML = data.segments.map((s,i)=>`<article class="site-card segment-card" style="--series:var(--site-chart-${s.family.toLowerCase()})"><p class="site-eyebrow">${esc(s.family)} / Q4预测</p><h3>${segmentLabels[i]}</h3><strong>${esc(s.pressure)}</strong><p>${segmentReadings[i]}</p><p>${esc(s.reading)}。</p>${sourceAnchor(s.source,'研究来源')}</article>`).join('');
    $('hbmOutlook').textContent = `+${data.outlook.hbmBlendedAspYoyPct}%`;
    $('domesticGrid').innerHTML = data.domestic.map(v=>`<article class="site-card"><p class="site-eyebrow">${esc(v.company)}</p><h3 style="margin-top:14px">${esc(v.title)}</h3><div class="market-stat">${esc(v.value)}</div><p class="site-note">${esc(v.label)}</p><p style="margin-top:20px">${esc(v.description)}</p>${sourceAnchor(v.source,'厂商原文')}</article>`).join('');
    $('contractTable').innerHTML = '<caption class="site-note">2026年价格季度展望 · 单位：环比%</caption><thead><tr><th scope="col">季度</th><th scope="col">传统DRAM</th><th scope="col">整体NAND</th><th scope="col">发布日期</th><th scope="col">性质 / 来源</th></tr></thead><tbody>'+contracts.contracts.map(q=>`<tr><th scope="row">${esc(q.quarter)}</th><td>+${range(q.dram)}</td><td>+${range(q.nand)}</td><td>${esc(sources[q.source].date)}</td><td>发布时预测 ${sourceAnchor(q.source,'原文')}</td></tr>`).join('')+'</tbody>';
  }
  function renderApplication(index) {
    const a = data.applications[index];
    if(!$('applicationTabs').children.length)$('applicationTabs').innerHTML = data.applications.map((v,i)=>`<button type="button" data-application="${i}" aria-pressed="${i===index}">${esc(v.name)}</button>`).join('');
    pressed('[data-application]',index,'application');
    const chips = [{id:'DDR',desc:'电脑与服务器的CPU内存'},{id:'LPDDR',desc:'手机等设备的低功耗内存'},{id:'GDDR',desc:'显卡上的图形内存'},{id:'HBM',desc:'AI加速器的高带宽内存'}];
    $('dramChips').innerHTML = chips.map(v=>`<div class="chip ${a.memory.includes(v.id)?'is-active':''}"><strong>${v.id}</strong><span>${v.desc}${a.memory.includes(v.id)?' · 此场景采用':''}</span></div>`).join('');
    $('nandChips').innerHTML = [{id:'SSD',desc:'电脑 / 数据中心存储'},{id:'UFS',desc:'手机存储'}].map(v=>`<div class="chip ${a.storage.includes(v.id)?'is-active':''}"><strong>${v.id}</strong><span>${v.desc}${a.storage.includes(v.id)?' · 此场景采用':''}</span></div>`).join('');
    const reading = [
      '电脑用DDR运行程序，用SSD保存系统和文件。增加SSD空间，不能替代不足的运行内存。',
      '手机用LPDDR保存工作数据，用UFS保存应用和照片。12GB＋256GB，分别指这两个部分的容量。',
      '独立显卡常用GDDR服务GPU计算。图中展示显卡本身；整台电脑仍需要CPU内存和文件存储。',
      '在使用HBM的AI服务器中，CPU使用DDR，加速器使用HBM，SSD等存储保存数据与模型文件。其他加速器也可采用GDDR等内存方案。'
    ];
    $('applicationTitle').textContent = a.name; $('applicationReading').textContent = reading[index];
  }
  function renderBandwidth() {
    const b = data.bandwidth[selectedBandwidth], n = +$('bandwidthUnits').value;
    const value = b.rateGbps*b.widthBits*n/8;
    $('bandwidthUnitsLabel').textContent = `${n} 个${b.unit} · 共 ${num(b.widthBits*n)}-bit数据位宽`;
    $('bandwidthUnits').setAttribute('aria-valuetext',`${n} 个${b.unit}`);
    $('bandwidthContext').textContent = b.context; $('bandwidthSource').href = sources[b.source].url;
    $('bandwidthValue').innerHTML = `${num(value)} <span>GB/s</span>`;
    $('bandwidthFormula').textContent = `${b.rateGbps} Gb/s × ${b.widthBits} bit × ${n} ÷ 8 = ${num(value)} GB/s`;
    $('interfaceVisual').innerHTML = Array.from({length:n},(_,i)=>`<div class="interface-unit">${b.widthBits}-bit<br>${i+1}</div>`).join('');
  }
  function renderAlbum() {
    const s=guide.album[albumStep];
    if(!$('albumSteps').children.length)$('albumSteps').innerHTML=guide.album.map((v,i)=>`<button type="button" data-album="${i}" aria-pressed="false"><span>${i+1}</span>${esc(v.label)}</button>`).join('');
    pressed('[data-album]',albumStep,'album');
    const tiles = '<div class="photo-tiles" aria-hidden="true"><i></i><i></i><i></i></div>';
    const icon='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="9" y="9" width="22" height="22" rx="2"/><path d="M14 9V3m6 6V3m6 6V3M14 31v6m6-6v6m6-6v6M9 14H3m6 6H3m6 6H3M31 14h6m-6 6h6m-6 6h6"/><rect x="15" y="15" width="10" height="10"/></svg>';
    $('albumScene').innerHTML=[['storage','储物柜 / NAND闪存',s.storage],['memory','工作台 / DRAM内存',s.memory],['compute','处理器',albumStep===2?'解码、缩放与显示':'按操作需要处理数据']].map(([key,name,text])=>`<div class="resource ${s.active.includes(key)?'is-active':''}" style="--series:var(--site-chart-${key==='storage'?'nand':key==='compute'?'hbm':'dram'})"><span class="resource-status">${s.active.includes(key)?'当前步骤使用':'状态说明'}</span><h3>${name}</h3>${key==='storage'||key==='memory'&&[1,2].includes(albumStep)?tiles:'<div class="resource-symbol" aria-hidden="true">'+icon+'</div>'}<p>${esc(text)}</p></div>`).join('');
    $('albumTitle').textContent=s.title; $('albumText').textContent=s.text;
  }
  function renderAI(reset=false) {
    const m=guide.ai[aiMode], s=m.steps[aiStep];
    if(!$('aiModes').children.length)$('aiModes').innerHTML=Object.entries(guide.ai).map(([id,v])=>`<button type="button" data-ai-mode="${id}" aria-pressed="false">${esc(v.label)}</button>`).join('');
    if(reset||!$('aiSteps').children.length)$('aiSteps').innerHTML=m.steps.map((v,i)=>`<button type="button" data-ai-step="${i}" aria-pressed="false"><span>${i+1}</span>${esc(v.label)}</button>`).join('');
    pressed('[data-ai-mode]',aiMode,'aiMode'); pressed('[data-ai-step]',aiStep,'aiStep');
    const resources=[['storage','SSD等持久存储','NAND闪存','模型文件、资料、检查点'],['cpu','CPU侧的工作台','DDR内存','请求组织、数据准备与缓存'],['gpu','加速器侧的工作台','HBM等内存','模型数据、计算中间结果']];
    $('aiResources').innerHTML=resources.map(([key,name,family,role])=>`<div class="resource ${s.active.includes(key)?'is-active':''}" style="--series:var(--site-chart-${key==='storage'?'nand':key==='gpu'?'hbm':'dram'})"><span class="resource-status">${s.active.includes(key)?'本步骤使用':'由任务按需使用'}</span><h3>${name}</h3><div class="data-blocks" aria-hidden="true">${Array.from({length:8},()=>'<i></i>').join('')}</div><strong>${family}</strong><p>${role}</p></div>`).join('');
    $('aiJourneyTitle').textContent=m.title; $('aiStepTitle').textContent=s.title; $('aiStepText').textContent=s.text;
    $('aiJourneyNote').textContent=m.note; $('aiJourneySource').href=sources[m.source].url;
  }
  function renderRoute(reset=false) {
    const r=guide.routes[routeMode], s=r.steps[routeStep];
    if(!$('routeModes').children.length)$('routeModes').innerHTML=Object.entries(guide.routes).map(([id,v])=>`<button type="button" data-route-mode="${id}" aria-pressed="false">${esc(v.label)}</button>`).join('');
    if(reset||!$('routeSteps').children.length)$('routeSteps').innerHTML=r.steps.map((v,i)=>`<button type="button" data-route-step="${i}" aria-pressed="false"><span>0${i+1}</span>${esc(v.label)}</button>`).join('');
    pressed('[data-route-mode]',routeMode,'routeMode'); pressed('[data-route-step]',routeStep,'routeStep');
    $('routeTitle').textContent=r.title; $('routeSteps').style.setProperty('--series',`var(--site-chart-${routeMode})`);
    $('routeStepTitle').textContent=s.label; $('routeStepText').textContent=s.text;
    $('routeNote').textContent=r.note; $('routeSource').href=sources[r.source].url;
  }
  function renderCost() {
    const base=+$('costBase').value;
    if(!Number.isFinite(base)||base<500||base>50000){$('costResult').textContent='—';$('costPercent').textContent='请输入500–50,000元之间的原售价。';$('costFormula').textContent='';$('costComposition').textContent='';return;}
    $('costMemory').max=Math.min(3000,Math.floor(base/50)*50);
    const memory=+$('costMemory').value, increase=+$('costIncrease').value, pass=+$('costPass').value;
    const additional=memory*increase/100*pass/100;
    $('costMemoryLabel').textContent=`${num(memory)}元`; $('costIncreaseLabel').textContent=`${increase}%`; $('costPassLabel').textContent=`${pass}%`;
    $('costResult').innerHTML=`+${num(additional)} <span>元</span>`;
    $('costPercent').textContent=`对应原售价的${num(additional/base*100)}%；假设售价为${num(base+additional)}元。`;
    $('costComposition').innerHTML=`<div class="composition-track"><i style="width:${memory/base*100}%"></i></div><p class="site-note">原内存与闪存采购成本，占原售价${num(memory/base*100)}%。其余部分包含其他成本与利润等。</p>`;
    $('costFormula').textContent=`售价增加 = ${num(memory)}元 × ${increase}% × ${pass}% = ${num(additional)}元。`;
    $('costMemory').setAttribute('aria-valuetext',`${num(memory)}元`);$('costIncrease').setAttribute('aria-valuetext',`${increase}%`);$('costPass').setAttribute('aria-valuetext',`${pass}%`);
  }
  function renderCells() {
    const v=data.cells[selectedCell], layers=+$('nandLayers').value;
    if(!$('cellControls').children.length)$('cellControls').innerHTML=data.cells.map((c,i)=>`<button type="button" data-cell="${i}" aria-pressed="false">${c.name}</button>`).join('');
    pressed('[data-cell]',selectedCell,'cell');
    $('cellStates').innerHTML=Array.from({length:v.states},(_,i)=>`<i style="--intensity:${.25+.75*(i+1)/v.states}"></i>`).join('');
    $('cellReading').textContent=`${v.name}：每单元${v.bits} bit，需要区分${v.states}种电压状态（2的${v.bits}次方）。`;
    $('nandLayersLabel').textContent=`垂直堆叠：${layers}层（教学示意）`;
    if(!$('layerVisual').children.length)$('layerVisual').innerHTML=Array.from({length:8},(_,i)=>`<div class="nand-plane" style="--layer:${i}">${Array.from({length:16},()=>'<i></i>').join('')}</div>`).join('');
    [...$('layerVisual').children].forEach((plane,i)=>plane.classList.toggle('is-visible',i<layers));
    $('nandLayers').setAttribute('aria-valuetext',`${layers}层，教学示意`);
    $('densityValue').textContent=`${num(16*layers*v.bits)} bit`;
    $('densityFormula').textContent=`16个单元/层 × ${layers}层 × ${v.bits} bit/单元 = ${num(16*layers*v.bits)} bit；仅为教学数量模型。`;
  }
  function bindInteractions() {
    document.addEventListener('click',e=>{
      const b = e.target.closest('button'); if(!b)return;
      if(b.dataset.priceView){ priceView=b.dataset.priceView; renderPrices(true); }
      if(b.dataset.quarter!==undefined){ selectedQuarter=+b.dataset.quarter; renderPrices(); }
      if(b.dataset.rangeSource)showSource(b.dataset.rangeSource);
      if(b.dataset.source)showSource(b.dataset.source);
      if(b.dataset.application!==undefined)renderApplication(+b.dataset.application);
      if(b.dataset.album!==undefined){albumStep=+b.dataset.album;renderAlbum();}
      if(b.dataset.aiMode){aiMode=b.dataset.aiMode;aiStep=0;renderAI(true);}
      if(b.dataset.aiStep!==undefined){aiStep=+b.dataset.aiStep;renderAI();}
      if(b.dataset.routeMode){routeMode=b.dataset.routeMode;routeStep=0;renderRoute(true);}
      if(b.dataset.routeStep!==undefined){routeStep=+b.dataset.routeStep;renderRoute();}
      if(b.dataset.cell!==undefined){selectedCell=+b.dataset.cell;renderCells();}
    });
    $('closeDialog').addEventListener('click',()=>$('sourceDialog').close());
    $('sourceDialog').addEventListener('click',e=>{if(e.target===$('sourceDialog')){const r=$('sourceDialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('sourceDialog').close();}});
    $('bandwidthFamily').addEventListener('change',()=>{
      selectedBandwidth=+$('bandwidthFamily').value;
      const b=data.bandwidth[selectedBandwidth]; $('bandwidthUnits').max=b.maxUnits; $('bandwidthUnits').value=b.defaultUnits; renderBandwidth();
    });
    $('bandwidthUnits').addEventListener('input',renderBandwidth);
    ['costMemory','costIncrease','costPass','costBase'].forEach(id=>$(id).addEventListener('input',renderCost));
    $('nandLayers').addEventListener('input',renderCells);
    $('heroPower').addEventListener('click',()=>{powerOff=!powerOff;renderPower();});
    window.addEventListener('hashchange',revealAnchor);
    document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)revealAnchor();});
  }
  function revealAnchor() {
    let target;
    try {target=$(decodeURIComponent(location.hash.slice(1)));} catch {return;}
    if(!target)return;
    for(let node=target;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
    requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'}));
  }
  async function init() {
    const load = async url => {const response=await fetch(url);if(!response.ok)throw new Error(`资料加载失败：${response.status}`);return response.json();};
    [data,guide] = await Promise.all([load('memory-market/data.json'),load('memory-market/guide.json')]);
    const base=new URL('memory-market/data.json',document.baseURI);
    [contracts,phone]=await Promise.all([load(new URL(data.meta.contractData,base)),load(new URL(data.meta.phoneData,base))]);
    // Shared phone evidence remains in one canonical dataset; import only used references.
    const phoneIds=new Set(phone.pairs.flatMap(p=>[...p.oldSources,...p.newSources]));
    const phoneSources=Object.fromEntries([...phoneIds].map(id=>[`phone_${id}`,{...phone.sources[id],kind:'price_evidence'}]));
    sources = {...data.sources,...contracts.sources,...phoneSources};
    renderHero(); renderPrices(); renderMarket(); renderApplication(1); renderAlbum();renderAI();renderRoute();renderCells();
    const scenario=phone.scenario;
    $('costMemory').value=scenario.memoryCost; $('costIncrease').value=scenario.increase;
    $('costPass').value=scenario.passThrough; $('costBase').value=scenario.baselinePrice;
    $('costScope').textContent=scenario.status+' 本工具假设其他成本、税费与定价条件不变；输入的是内存与闪存合计采购成本涨幅，并非直接套用某个合约价区间。';
    renderCost();
    $('signalGrid').innerHTML=guide.signals.map((s,i)=>`<article class="site-card"><span class="signal-number">0${i+1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('');
    $('bandwidthFamily').innerHTML = data.bandwidth.map((b,i)=>`<option value="${i}">${esc(b.name)}</option>`).join('');
    renderBandwidth();
    $('sourceIndex').innerHTML = Object.values(sources).map(s=>`<div class="source-item"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a><span>${s.date?'发布':'核对'} ${esc(s.date||s.checked)} · ${kinds[s.kind]||'价格预测'}</span><p>${esc(s.evidence)}</p></div>`).join('');
    bindInteractions(); document.documentElement.dataset.reportReady='true';
    // Dynamic panels above a deep link change its position during startup.
    if(location.hash)revealAnchor();
  }
  init().catch(error=>{$('loadStatus').textContent=`交互资料加载失败，请刷新页面。${error.message}`;console.error(error);});
})();
