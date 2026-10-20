r"""Build the public report snapshot from RD's SQLite archive, without modifying it.

Usage: python -X utf8 scripts/build_phone_report_data.py --db D:\Projects\Phone\SO\so_data.db
The --db path defaults to the RD_DB_PATH environment variable when set.
Only report observations and public source links are exported; no account metadata.
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import re
import sqlite3
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
BRANDS = [
    dict(id="苹果", color="#b8c7ff", children=[]),
    dict(id="华为", color="#ff6b70", children=[]),
    dict(id="小米", color="#ffae66", children=[]),
    dict(id="vivo", color="#7aa8ff", children=["iQOO"]),
    dict(id="OPPO", color="#7bd6ae", children=["一加", "realme"]),
    dict(id="荣耀", color="#d2a2f7", children=[]),
]


def week_number(label):
    m = re.search(r"2026\s*W\s*(\d+)", label or "", re.I)
    return int(m[1]) if m else None


def week_dates(w):
    start = dt.date.fromisocalendar(2026, w, 1)
    return start.isoformat(), (start + dt.timedelta(days=6)).isoformat()


def main(db):
    before = hashlib.sha256(db.read_bytes()).hexdigest()
    conn = sqlite3.connect(db.resolve().as_uri() + "?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA query_only=ON")
    assert conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    posts = {r["mid"]: dict(r) for r in conn.execute("SELECT mid,created_dt,mblog_url,text_raw FROM posts")}
    rows = [dict(r) for r in conn.execute("SELECT * FROM so_records")]
    ocr = [dict(r) for r in conn.execute("SELECT * FROM so_records_ocr")]
    sources = {}

    def source(mid):
        p = posts[mid]
        sources[mid] = dict(url=p["mblog_url"], published=p["created_dt"][:10])
        return mid

    def point(r):
        return dict(id=r["id"], source=source(r["mid"]), quote=r["quote"])

    shares = {"weekly": [], "monthly": []}
    for period, dest in [("week", "weekly"), ("month", "monthly")]:
        groups = {}
        for r in rows:
            if r["metric"] != "share" or r["period_type"] != period:
                continue
            if period == "week":
                key = week_number(r["period_label"])
            else:
                m = re.search(r"(?:2026\D*)?(\d{1,2})\s*月", r["period_label"] or "")
                key = int(m[1]) if m else int(r["period_start"][5:7])
            if key is None:
                raise ValueError(f"unparsed share period {r['id']}")
            g = groups.setdefault(key, dict(period=key, values={}, records={}))
            assert r["brand"] not in g["values"], (key, r["brand"])
            g["values"][r["brand"]] = r["value"]
            g["records"][r["brand"]] = point(r)
        for key, g in sorted(groups.items()):
            total = sum(g["values"][b["id"]] for b in BRANDS)
            assert 90 <= total <= 100.2, total
            g["others"] = round(100 - total, 2)
            for b in BRANDS:
                assert sum(g["values"][x] for x in b["children"]) <= g["values"][b["id"]]
            if period == "week":
                g["start"], g["end"] = week_dates(key)
            else:
                g["start"] = dt.date(2026, key, 1).isoformat()
                g["end"] = (dt.date(2026, key + 1, 1) - dt.timedelta(days=1)).isoformat()
            shares[dest].append(g)

    specs = [
        ("苹果", "iPhone 17系列", ["17系列", "iPhone 17系列"], []),
        ("华为", "Mate 80系列", ["Mate 80系列", "Mate80系列"], []),
        ("小米", "小米 17系列", ["17系列", "小米 17系列"], [dict(week=22, members=["小米 17 Max"], source=source("5308141036373272"), text="本周起，小米 17 Max加入小米 17系列")]),
        ("vivo", "X300系列", ["X300系列", "X 300系列"], [dict(week=14, members=["X300s", "X300 Ultra"], source=source("5286562393752413"), text="本周开始vivo X300s/vivo X300 Ultra加入vivo X300系列")]),
        ("OPPO", "Find X9系列", ["Find X9系列"], []),
        ("荣耀", "Magic 8系列", ["Magic 8系列", "Magic8系列"], []),
    ]
    series = []
    for brand, label, aliases, changes in specs:
        pts = []
        for r in rows:
            if r["brand"] != brand or r["model"] not in aliases or r["metric"] != "volume" or r["period_type"] != "cumulative":
                continue
            w = week_number(r["period_label"])
            if w is None:
                continue
            # Do not infer the missing unit in Magic 8 W17 from surrounding records.
            value = None if r["unit"] is None else r["value"] * {"万": 1, "K台": .1, "亿": 10000}[r["unit"]]
            p = dict(week=w, end=week_dates(w)[1], value=value, **point(r))
            if value is None:
                p["missingReason"] = "单位字段缺失，不参与销量绘图"
            pts.append(p)
        pts.sort(key=lambda p: p["week"])
        assert [p["week"] for p in pts] == list(range(13, 38)), (label, pts)
        series.append(dict(brand=brand, label=label, points=pts, changes=changes, scope="RD系列累计口径；按来源系列名称汇总，成员调整在生效周分段"))

    rank_groups = {}
    rank_sources = {}
    rank_excluded = []
    rank_corrections = []
    for r in ocr:
        w = week_number(r["period_label"])
        if w not in range(13, 39) or not r["rank"] or r["rank"] > 30:
            continue
        if r["ocr_confidence"] == "low":
            rank_excluded.append(dict(week=w, model=r["model"], reason="OCR低置信度", source=source(r["mid"])))
            continue
        brand = r["brand"] or "未标注"
        model = unicodedata.normalize("NFKC", r["model"] or "").strip()
        original_model, original_brand = model, brand
        # Checked against each of the nine local original chart images.
        if brand == "vivo" and model == "560 元气版" and w in range(23, 31):
            model = "S60 元气版"
        if brand == "REDMI" and model == "K1000 Pro Max" and w == 35:
            model = "K100 Pro Max"
        # Inconsistent extracted attribution: retain the combined label without guessing its brand.
        if model == "Hi 畅享 80/s":
            brand = "未标注"
        if model != original_model or brand != original_brand:
            rank_corrections.append(dict(week=w, originalModel=original_model, model=model, originalBrand=original_brand, brand=brand, source=source(r["mid"])))
        model = re.sub(r"^iPhone\s*", "iPhone ", model)
        model = re.sub(r"\s+", " ", model)
        if brand not in ["苹果", "未标注"] and not model.startswith(brand):
            model = brand + " " + model
        key = brand + "|" + re.sub(r"\s+", "", model).lower()
        g = rank_groups.setdefault(key, dict(id=key, brand=brand, label=model, points={}))
        assert str(w) not in g["points"], (key, w)
        g["points"][str(w)] = dict(rank=r["rank"], confidence=r["ocr_confidence"], originalModel=original_model, originalBrand=original_brand)
        rank_sources[str(w)] = source(r["mid"])
    ranking = dict(weeks=list(range(13, 39)), models=list(rank_groups.values()), sources=rank_sources, excluded=rank_excluded)

    launch = []
    launch_specs = [
        ("苹果", "iPhone 18 Pro系列", 129, 42, "开售当日", "开售7天"),
        ("华为", "Pura X View", 198, 136, "开售当日", "开售7天"),
        ("小米", "小米 18 Fold", 186, 134, "开售当日", "开售7天"),
    ]
    byid = {r["id"]: r for r in rows}
    for brand, model, a, b, wa, wb in launch_specs:
        observations = []
        for i, window in [(a, wa), (b, wb)]:
            r = byid[i]
            observations.append(dict(window=window, value=r["value"] * .1, bound="near" if "接近" in r["quote"] else "approx", **point(r)))
        launch.append(dict(brand=brand, model=model, observations=observations, scope="Pro + Pro Max；原帖有成员占比" if brand == "苹果" else "单一型号"))

    mixes = [
        dict(label="iPhone 18 Pro系列", window="开售当日", brand="苹果", source=source("5345260383242352"), parts=[dict(model="Pro", share=44.5), dict(model="Pro Max", share=55.5)]),
        dict(label="Magic 9系列", window="首销当日（约16:00开售）", brand="荣耀", source=source("5348801851951248"), parts=[dict(model="超能版", share=12), dict(model="标准版", share=38), dict(model="Pro Max", share=50)]),
    ]
    comparisons = [
        dict(label="iPhone 18 Pro系列", window="开售7天", baseline="iPhone 17 Pro系列同期", ratio=115, qualifier="约", source=source("5347860684214610")),
        dict(label="iPhone 18 Pro系列", window="开售7天", baseline="iPhone 17全系列同期", ratio=90, qualifier="约", source=source("5347860684214610")),
        dict(label="Magic 9系列", window="首销当日", baseline="Magic 8系列首销当日", ratio=95, qualifier="约", source=source("5348801851951248")),
        dict(label="Magic 9系列", window="开售两天累计", baseline="上一代同期（原帖表述）", ratio=125, qualifier="约", source=source("5349186888532782")),
    ]

    prices = []
    for mid in ["5348157270526627", "5341423379678044", "5341424270967100"]:
        p = posts[mid]
        model = None
        for line in p["text_raw"].splitlines():
            line = line.strip()
            match = re.fullmatch(r"((?:\d+GB\+)?(?:\d+GB|\d+TB))\s+(\d+)元", line)
            if match:
                assert model
                prices.append(dict(model=model, sku=match[1], price=int(match[2]), type="RD原帖发布价格", date=p["created_dt"][:10], source=source(mid), quote=line))
            elif line.startswith(("荣耀 Magic", "iPhone ")) and "价格" not in line:
                model = re.sub(r"Magic9", "Magic 9", line)
    p = posts["5348585899033203"]
    prices.append(dict(model="iQOO 16", sku="原帖未列配置", price=5499, type="国补到手价下限", date=p["created_dt"][:10], source=source(p["mid"]), quote="iQOO 16 国补到手价最低5499"))

    direction_fixes = []
    for r in rows:
        if r["metric"] == "wow" and r["value"] is not None and r["value"] > 0 and ("下降" in r["quote"] or "降低" in r["quote"]):
            direction_fixes.append(dict(id=r["id"], fromValue=r["value"], toValue=-r["value"], **{k:v for k,v in point(r).items() if k != "id"}))
    assert len(direction_fixes) == 8
    data = dict(
        meta=dict(updated="2026-10-02", collectedThrough=max(p["created_dt"] for p in posts.values())[:10], posts=len(posts), textRecords=len(rows), ocrRecords=len(ocr), weeklyShareThrough=shares["weekly"][-1]["end"], seriesThrough=series[0]["points"][-1]["end"], sourceName="RD观测", databaseHash=before),
        brands=BRANDS, shares=shares, series=series, ranking=ranking,
        launch=launch, mixes=mixes, comparisons=comparisons, prices=prices, sources=sources,
        audit=dict(directionFixes=direction_fixes, rankCorrections=rank_corrections, excludedMissingUnits=[dict(series=s["label"], week=p["week"], reason=p["missingReason"], source=p["source"]) for s in series for p in s["points"] if p["value"] is None], rankExcluded=len(rank_excluded), normalizedWeekDates=[17,18,26], note="日期由原帖周次统一为ISO周；不导出未经确认的销量差分、价格预测或全品牌产品结构"),
    )
    conn.close()
    assert hashlib.sha256(db.read_bytes()).hexdigest() == before, "source database changed"
    target = ROOT / "pages" / "phone-market" / "data.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(json.dumps(dict(output=str(target), bytes=target.stat().st_size, weeks=len(shares["weekly"]), months=len(shares["monthly"]), series=len(series), rankModels=len(rank_groups), priceRecords=len(prices), sources=len(sources), databaseUnchanged=True), ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", type=pathlib.Path, default=pathlib.Path(os.environ.get("RD_DB_PATH", r"D:\Projects\Phone\SO\so_data.db")))
    args = parser.parse_args()
    main(args.db)
