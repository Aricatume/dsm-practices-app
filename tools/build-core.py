#!/usr/bin/env python3
"""catalog.json → catalog.core.json: only what the living interface reads (a third of the weight).

Run after any change to catalog.json and raise CATALOG_CORE's ?v= in js/app.js.
The classic interface (/legacy/) keeps reading the full catalog.json."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
# long texts shown only by the classic interface
DROP = {"interpretation", "ground", "boost", "readiness", "preparation", "anchors", "true_signs"}

cat = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
for p in cat["practices"]:
    for k in DROP:
        p.pop(k, None)
    names = (p.pop("info", None) or {}).get("historical_names")
    if names:
        p["info"] = {"historical_names": names}  # the shore's search
out = ROOT / "catalog.core.json"
out.write_text(json.dumps(cat, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(out.name, out.stat().st_size)
