"""Guard the canonical data files against presentation-only changes."""
import hashlib
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
baseline_path = Path(__file__).with_name("data-baseline.json")
baseline = json.loads(baseline_path.read_text(encoding="utf-8"))


def digest(relative_path):
    return hashlib.sha256((root / relative_path).read_bytes()).hexdigest()


if "--update" in sys.argv:
    baseline = {path: digest(path) for path in baseline}
    baseline_path.write_text(
        json.dumps(baseline, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print("UPDATED: data baseline")
else:
    for path, expected in baseline.items():
        actual = digest(path)
        assert actual == expected, f"data changed: {path}"
    print("PASS: canonical data files unchanged")
