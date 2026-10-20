"""Validate market scope, provenance, configuration math and report integration."""
import datetime as dt
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
report = root / 'pages/memory-market'
data = json.loads((report / 'data.json').read_text(encoding='utf-8'))
contracts_path = (report / data['meta']['contractData']).resolve()
assert contracts_path == root / 'assets/data/memory-contracts.json'
contracts = json.loads(contracts_path.read_text(encoding='utf-8'))
cutoff = dt.date.fromisoformat(data['meta']['verified'])
assert contracts['meta']['statistic'] == 'publication_forecast'
assert contracts['meta']['priceBasis'] == 'contract'
assert contracts['meta']['unit'] == '% QoQ'
assert contracts['meta']['scope']['dram'] == '传统DRAM，不含HBM'
sources = {**data['sources'], **contracts['sources']}
for source in sources.values():
    assert source['url'].startswith('https://')
    assert dt.date.fromisoformat(source.get('date', source.get('checked'))) <= cutoff
    assert source['evidence'].strip()
assert [q['quarter'] for q in contracts['contracts']] == [f'2026 Q{i}' for i in range(1,5)]
assert [q['dram'] for q in contracts['contracts']] == [[90,95],[58,63],[13,18],[10,15]]
assert [q['nand'] for q in contracts['contracts']] == [[55,60],[70,75],[10,15],[15,20]]
for q in contracts['contracts']:
    assert q['source'] in sources and '预测' in q['status']
    for field in ('dram','nand'):
        assert 0 <= q[field][0] <= q[field][1] <= 100
s = data['statistics']
assert s['kind'] == 'industry_estimate' and s['period'] == '2026 Q2'
assert abs(sum(v['share'] for v in s['shares']) - 100) < 1e-9
assert s['shares'][-1]['basis'] == 'remainder'
assert data['outlook']['kind'] == 'forecast'
assert data['outlook']['note'].startswith('混合ASP包含')
for row in [s, data['outlook'], *data['segments'], *data['bandwidth'], *data['domestic']]:
    assert row['source'] in sources
bandwidth = {v['id']:v for v in data['bandwidth']}
def theoretical(key, count):
    v = bandwidth[key]
    return v['rateGbps'] * v['widthBits'] * count / 8
assert abs(theoretical('ddr',2)-102.4) < 1e-9, '64-bit DDR5 dual channel must not be halved'
assert theoretical('gddr',12) == 1536, '32 Gb/s already includes encoding efficiency'
assert theoretical('hbm',1) == 2048 and theoretical('hbm',8) == 16384
assert all(v['states']==2**v['bits'] for v in data['cells'])
phone_cost = json.loads((root/'pages/phone-market/cost-analysis.json').read_text(encoding='utf-8'))
assert (report / data['meta']['phoneData']).resolve() == root/'pages/phone-market/cost-analysis.json'
assert (root/'pages/phone-market'/phone_cost['contractData']).resolve() == contracts_path
assert 'contracts' not in phone_cost, 'quarter projections must have one canonical copy'
guide = json.loads((report/'guide.json').read_text(encoding='utf-8'))
pair_keys = {f"{p['previous']}|{p['sku']}" for p in phone_cost['pairs']}
assert len(guide['openingPairs']) == len(set(guide['openingPairs'])) == 3
assert set(guide['openingPairs']) <= pair_keys
for pair in phone_cost['pairs']:
    assert pair['oldPrice'] > 0 and pair['newPrice'] > 0
    for ref in [*pair['oldSources'], *pair['newSources']]:
        source = phone_cost['sources'][ref]
        assert source['url'].startswith('https://') and source['evidence'].strip()
        assert dt.date.fromisoformat(source.get('date', source.get('checked'))) <= cutoff
assert len(guide['album']) == 5
assert all(step['storage'] == '照片文件仍保留' for step in guide['album'])
assert '回收' in guide['album'][3]['text'] and '缓存' in guide['album'][3]['text']
assert '重新初始化' in guide['album'][4]['memory']
for step in guide['album']:
    assert step['source'] in sources
    assert set(step['active']) <= {'memory', 'storage', 'compute'}
assert set(guide['ai']) == {'inference','training'}
for flow in guide['ai'].values():
    assert flow['source'] in sources and len(flow['steps']) == 4
    assert all(set(step['active']) <= {'cpu','gpu','storage'} for step in flow['steps'])
assert '提前加载' in guide['ai']['inference']['note']
assert '复用' in guide['ai']['inference']['steps'][0]['text']
assert '检查点' in guide['ai']['training']['steps'][-1]['text']
assert set(guide['routes']) == {'dram','nand'}
for route in guide['routes'].values():
    assert route['source'] in sources and len(route['steps']) == 4
scenario = phone_cost['scenario']
assert scenario['memoryCost']*scenario['increase']/100*scenario['passThrough']/100 == 200
assert scenario['baselinePrice'] == 4500 and '假设' in scenario['status']
html = (root/'pages/memory_chip_price_analysis.html').read_text(encoding='utf-8')
ids = re.findall(r'\bid="([^"]+)"',html)
assert len(ids) == len(set(ids))
assert set(re.findall(r'href="#([^"]+)"',html)) <= set(ids)
js = (report/'report.js').read_text(encoding='utf-8')
assert set(re.findall(r"\$\('([^']+)'\)",js)) <= set(ids)
assert {'reality','basics','technology','ai','capacity','prices','deep','outlook','sources','bandwidth','nand','domestic','implications'} <= set(ids)
assert all(marker in html for marker in ['假设情景','GB是容量单位','推理','环比','TBW','DWPD'])
assert 'cdn.' not in html and 'Chart(' not in js
assert not re.search(r'旧版|新版|旧表|新表|vol\.?\s*0?2|完整成员范围尚未确认',html,re.I)
for page in ['index.html','pages/china_phone_market_analysis.html','pages/memory_chip_price_analysis.html']:
    text = (root/page).read_text(encoding='utf-8')
    assert 'assets/theme.css' in text and 'assets/site.css' in text
    assert 'research-dark' not in text
css = (report/'report.css').read_text(encoding='utf-8')
assert all(float(n)>=14 for n in re.findall(r'font-size:\s*([\d.]+)px',css))
print('PASS: provenance, canonical prices, novice lesson semantics, cost scenario, bandwidth math and page integration')
