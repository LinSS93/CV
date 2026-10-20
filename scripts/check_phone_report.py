"""Check report measurements, scope boundaries, provenance and source immutability."""
import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import re
import sqlite3

root = pathlib.Path(__file__).resolve().parents[1]
data = json.loads((root / "pages/phone-market/data.json").read_text(encoding="utf-8"))
parser = argparse.ArgumentParser(description="Validate the phone report snapshot against the RD archive.")
parser.add_argument("--db", type=pathlib.Path, default=pathlib.Path(os.environ.get("RD_DB_PATH", r"D:\Projects\Phone\SO\so_data.db")))
db = parser.parse_args().db
if not db.exists():
    raise SystemExit(f"RD archive not found: {db}\nPass --db <path> or set RD_DB_PATH.")
assert hashlib.sha256(db.read_bytes()).hexdigest() == data["meta"]["databaseHash"], "archive changed since export"
c = sqlite3.connect(db.as_uri() + "?mode=ro", uri=True)
c.row_factory = sqlite3.Row
c.execute("PRAGMA query_only=ON")
raw = {r["id"]: dict(r) for r in c.execute("SELECT * FROM so_records")}
posts = {r["mid"]: r["text_raw"] for r in c.execute("SELECT mid,text_raw FROM posts")}
ocr = [dict(r) for r in c.execute("SELECT * FROM so_records_ocr")]
brands = [b["id"] for b in data["brands"]]

assert [p["period"] for p in data["shares"]["weekly"]] == list(range(13, 39))
assert [p["period"] for p in data["shares"]["monthly"]] == list(range(3, 9))
for scale, periods in data["shares"].items():
    for p in periods:
        assert abs(sum(p["values"][b] for b in brands) + p["others"] - 100) < .001
        for b in data["brands"]:
            assert sum(p["values"][child] for child in b["children"]) <= p["values"][b["id"]]
        for brand, record in p["records"].items():
            r = raw[record["id"]]
            assert r["metric"] == "share" and r["brand"] == brand and r["value"] == p["values"][brand]
            assert record["source"] == r["mid"] and record["quote"] == r["quote"]
        if scale == "weekly":
            assert dt.date.fromisoformat(p["end"]).isocalendar().week == p["period"]

for s in data["series"]:
    assert [p["week"] for p in s["points"]] == list(range(13, 38))
    for p in s["points"]:
        r = raw[p["id"]]
        assert p["source"] == r["mid"] and p["quote"] == r["quote"]
        assert p["quote"].strip() in posts[p["source"]]
        if r["unit"] is None:
            assert p["value"] is None and "missingReason" in p
        else:
            assert p["value"] == r["value"] * {"万": 1, "K台": .1, "亿": 10000}[r["unit"]]
    for change in s["changes"]:
        assert change["text"] in posts[change["source"]]
assert [c["week"] for s in data["series"] if s["brand"] == "小米" for c in s["changes"]] == [22]
assert [c["week"] for s in data["series"] if s["brand"] == "vivo" for c in s["changes"]] == [14]

assert len(set(m["id"] for m in data["ranking"]["models"])) == len(data["ranking"]["models"])
for w in data["ranking"]["weeks"]:
    ps = [m["points"][str(w)] for m in data["ranking"]["models"] if str(w) in m["points"]]
    assert sorted(p["rank"] for p in ps) == list(range(1, 31)), (w, ps)
    for p in ps:
        assert "value" not in p, "ranking is not a sales estimate"
        assert p["confidence"] in ["high", "medium"]
        matches = [r for r in ocr if r["mid"] == data["ranking"]["sources"][str(w)] and r["model"] == p["originalModel"] and (r["brand"] or "未标注") == p["originalBrand"]]
        assert len(matches) == 1 and matches[0]["rank"] == p["rank"]
mate = next(m for m in data["ranking"]["models"] if m["id"] == "华为|华为mate80")
assert len(mate["points"]) == 26, "space aliases produced false missing weeks"
assert not any("560" in m["label"] or "K1000" in m["label"] for m in data["ranking"]["models"])
assert len([f for f in data["audit"]["rankCorrections"] if f["model"] == "S60 元气版"]) == 8

for item in data["launch"]:
    assert [o["window"] for o in item["observations"]] == ["开售当日", "开售7天"]
    for p in item["observations"]:
        r = raw[p["id"]]
        assert r["unit"] == "K台" and abs(p["value"] - r["value"] * .1) < .001
        assert p["quote"] in posts[p["source"]]
for m in data["mixes"]:
    assert abs(sum(p["share"] for p in m["parts"]) - 100) < .001
assert data["comparisons"][0]["ratio"] == 115 and data["comparisons"][1]["ratio"] == 90
assert data["comparisons"][0]["baseline"] != data["comparisons"][1]["baseline"]
for p in data["prices"]:
    assert p["quote"] in posts[p["source"]]
    assert str(p["price"]) in p["quote"] and p["sku"]
assert len(data["prices"]) == 24 and len(data["audit"]["directionFixes"]) == 8
for p in data["audit"]["directionFixes"]:
    assert "下降" in p["quote"] and p["toValue"] == -p["fromValue"]
for source in data["sources"].values():
    assert source["url"].startswith("https://weibo.com/7928198622/")
serialized = json.dumps(data, ensure_ascii=False)
assert not any(s in serialized for s in ["cookie.txt", "SUB=", "C:\\Users", "D:\\Projects", "profile_image_url", "following"])

# Canonical annual data: one observation per year and explicit derivation/source fields.
history = json.loads((root / "pages/phone-market/history.json").read_text(encoding="utf-8"))
assert set(history) == {"meta", "methodology", "annual", "sources"}
assert [row["year"] for row in history["annual"]] == list(range(2016, 2026))
for row in history["annual"]:
    assert len(row["brands"]) == 5 and len({b["brand"] for b in row["brands"]}) == 5
    assert row["sourceIds"] and all(id in history["sources"] for id in row["sourceIds"])
    assert row["shipmentsBasis"] in {"reported", "share-estimate"}
    shares = [b["share"] for b in row["brands"]] + [row["others"]["share"]]
    volumes = [b["shipments"] for b in row["brands"]] + [row["others"]["shipments"]]
    assert abs(sum(shares) - 100) <= .30001, row["year"]
    assert abs(sum(volumes) - row["total"]) <= .30001, row["year"]
    assert all(a >= b for a, b in zip(shares[:4], shares[1:5]))
    if row["shipmentsBasis"] == "share-estimate":
        for item in row["brands"] + [row["others"]]:
            assert item["shipments"] == round(row["total"] * item["share"] / 100, 1)
    else:
        assert all(abs(v - row["total"] * s / 100) <= .3 for s, v in zip(shares, volumes))
assert history["annual"][1]["brands"][3]["share"] == 12.4
assert history["annual"][1]["brands"][3]["shipments"] == 55.1
assert history["annual"][6]["brands"][2]["share"] == 16.8
assert history["annual"][6]["total"] == 285.8
assert history["annual"][7]["total"] == 271.3
assert history["annual"][-1]["total"] == 284.4
assert [b["rank"] for b in history["annual"][-1]["brands"]] == [1, 2, 2, 4, 4]
assert all(source["url"].startswith("https://") for source in history["sources"].values())
assert not any(key in json.dumps(history) for key in ["originalAnnualTable", "originalChart", "rawCells"])

cost = json.loads((root / "pages/phone-market/cost-analysis.json").read_text(encoding="utf-8"))
contracts = json.loads((root / "pages/phone-market" / cost["contractData"]).read_text(encoding="utf-8"))
cost["contracts"] = contracts["contracts"]
cost["sources"].update(contracts["sources"])
assert len(cost["pairs"]) == 6 and {p["brand"] for p in cost["pairs"]} == {"苹果", "荣耀", "vivo"}
for pair in cost["pairs"]:
    assert pair["sku"] and "补贴" not in pair["type"]
    assert pair["oldDate"] < pair["newDate"] <= cost["meta"]["verified"]
    for prefix in ["old", "new"]:
        sources = [cost["sources"][id] for id in pair[prefix + "Sources"]]
        assert str(pair[prefix + "Price"]) in " ".join(s.get("evidence", "") for s in sources)
        assert sources[0]["date"] == pair[prefix + "Date"]
        assert sources[0]["url"].startswith(("https://www.apple.com.cn/", "https://www.honor.com/", "https://www.vivo.com.cn/"))
for source in cost["sources"].values():
    if "mid" in source:
        assert source["url"] == c.execute("SELECT mblog_url FROM posts WHERE mid=?", (source["mid"],)).fetchone()[0]
assert len(cost["contracts"]) == 4
for quarter in cost["contracts"]:
    assert "预测" in quarter["status"]
    for metric in ["dram", "nand"]:
        low, high = quarter[metric]
        assert 0 <= low <= high and f"{low}–{high}" in cost["sources"][quarter["source"]]["evidence"]

page = (root / "pages/china_phone_market_analysis.html").read_text(encoding="utf-8")
ids = re.findall(r'\bid="([^"]+)"', page)
assert len(ids) == len(set(ids))
assert all(target in ids for target in re.findall(r'href="#([^"]+)"', page) if target)
css = (root / "pages/phone-market/report.css").read_text(encoding="utf-8")
assert all(float(size) >= 14 for size in re.findall(r"font-size:\s*([\d.]+)px", css))
script = (root / "pages/phone-market/report.js").read_text(encoding="utf-8")
for forbidden in ["旧版", "新版", "旧表", "新表", "上一版", "本版", "完整成员范围尚未确认", "待核", "识别待确认"]:
    assert forbidden not in page + script + serialized + json.dumps(history, ensure_ascii=False), forbidden
assert not re.search(r"vol[.\s_-]*0?2\b", page + script, re.I)
assert "historyData.original" not in script and "historyData.audit" not in script
assert "historyData.annual" in script and "单位字段缺失" in serialized
c.close()
print("PASS: RD provenance and unchanged database; canonical ten-year data and source/estimate boundaries; professional wording; price pairs and forecasts; links and font floor")
