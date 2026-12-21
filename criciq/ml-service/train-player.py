"""Estimate next IPL batting innings runs from five earlier innings."""
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from sklearn.preprocessing import StandardScaler

archive = Path(sys.argv[1])
by_day = defaultdict(list)
with ZipFile(archive) as source:
    for name in sorted(source.namelist()):
        if not name.endswith(".json"):
            continue
        data = json.loads(source.read(name))
        info = data["info"]
        if info.get("event", {}).get("name") != "Indian Premier League":
            continue
        for inning in data.get("innings", []):
            if inning.get("super_over"):
                continue
            stats = {}
            registry = info.get("registry", {}).get("people", {})
            for o in inning.get("overs", []):
                for d in o["deliveries"]:
                    for batter in [d["batter"], d["non_striker"]]:
                        if batter not in stats:
                            stats[batter] = [0, 0]
                    s = stats[d["batter"]]
                    s[0] += d["runs"]["batter"]
                    s[1] += int(not d.get("extras", {}).get("wides"))
            for batter, values in stats.items():
                if batter in registry:
                    by_day[info["dates"][0]].append((registry[batter], values))

history = defaultdict(list)
rows = []
for date in sorted(by_day):
    for player, (runs, balls) in by_day[date]:
        past = history[player][-5:]
        if len(past) == 5:
            scores = [r for r,b in past]
            faced = [b for r,b in past]
            rows.append((date, [np.mean(scores), scores[-1], np.mean(faced), np.std(scores)], runs))
    for player, pair in by_day[date]:
        history[player].append(pair)
dates = sorted({r[0] for r in rows})
if len(dates) < 100:
    raise ValueError("Insufficient match days")
v,t = dates[int(len(dates)*.7)],dates[int(len(dates)*.85)]
parts = [[r for r in rows if r[0]<v], [r for r in rows if v<=r[0]<t], [r for r in rows if r[0]>=t]]
x = np.array([r[1] for r in parts[0]])
y = np.array([r[2] for r in parts[0]])
scaler = StandardScaler().fit(x)
model = Ridge(alpha=10).fit(scaler.transform(x),y)
metrics = {}
for label,part in zip(["validation","test"],parts[1:]):
    vx=np.array([r[1] for r in part])
    vy=np.array([r[2] for r in part])
    predicted=np.maximum(0,model.predict(scaler.transform(vx)))
    metrics[label]={"mae":mean_absolute_error(vy,predicted),"rmse":root_mean_squared_error(vy,predicted),
                    "baseline_mae":mean_absolute_error(vy,vx[:,0]),"baseline_rmse":root_mean_squared_error(vy,vx[:,0])}
    if label=="validation":
        residual=np.quantile(vy-predicted,[.1,.9]).tolist()
artifact={"version":"ipl-batter-ridge-"+dates[-1],"source":"Cricsheet IPL JSON, ODC-By 1.0",
          "archive_sha256":hashlib.sha256(archive.read_bytes()).hexdigest(),"metrics":metrics,
          "splits":[{"from":p[0][0],"to":p[-1][0],"innings":len(p)} for p in parts],
          "means":scaler.mean_.tolist(),"scales":scaler.scale_.tolist(),"coefficients":model.coef_.tolist(),
          "intercept":float(model.intercept_),"residual80":residual,
          "active":all(m["mae"]<m["baseline_mae"] and m["rmse"]<m["baseline_rmse"] for m in metrics.values())}
Path(__file__).with_name("ipl-player.json").write_text(json.dumps(artifact,indent=2))
print(artifact["version"],"active:",artifact["active"],metrics)

