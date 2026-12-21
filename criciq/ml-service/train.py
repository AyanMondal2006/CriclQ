"""Train and evaluate an IPL chase model from a Cricsheet IPL JSON ZIP."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss
from sklearn.preprocessing import StandardScaler


def features(needed, remaining, wickets, target):
    return [needed, remaining, wickets, needed * 6 / remaining, target]


def examples(match):
    info = match["info"]
    innings = match.get("innings", [])
    outcome = info.get("outcome", {})
    if (info.get("event", {}).get("name") != "Indian Premier League" or
        info.get("overs") != 20 or info.get("balls_per_over") != 6 or
        not outcome.get("winner") or outcome.get("method") or len(innings) != 2):
        return []
    chase = innings[1]
    target = chase.get("target", {})
    if target.get("overs") != 20 or not target.get("runs") or chase.get("penalty_runs"):
        return []
    goal = target["runs"]
    legal = runs = wickets = 0
    snapshots = []
    for over in chase.get("overs", []):
        for ball in over["deliveries"]:
            extras = ball.get("extras", {})
            legal += int(not (extras.get("wides") or extras.get("noballs")))
            runs += ball["runs"]["total"]
            wickets += sum(w["kind"] not in {"retired hurt", "absent hurt", "retired not out"}
                           for w in ball.get("wickets", []))
        if 0 < legal < 120 and runs < goal and wickets < 10:
            snapshots.append(features(goal-runs, 120-legal, 10-wickets, goal))
    return [(x, int(chase["team"] == outcome["winner"])) for x in snapshots]


def evaluate(actual, predicted, weights):
    bins = []
    for low in np.arange(0, 1, .1):
        take = (predicted >= low) & (predicted < low + .1)
        if take.any():
            bins.append({"mean_estimate": float(np.average(predicted[take], weights=weights[take])),
                         "observed": float(np.average(actual[take], weights=weights[take])),
                         "states": int(take.sum())})
    return {"brier": float(brier_score_loss(actual, predicted, sample_weight=weights)),
            "log_loss": float(log_loss(actual, predicted, sample_weight=weights)), "calibration": bins}


def train(archive, output):
    with ZipFile(archive) as source:
        games = []
        for name in source.namelist():
            if name.endswith(".json"):
                match = json.loads(source.read(name))
                samples = examples(match)
                if samples:
                    games.append((match["info"]["dates"][0], name, samples))
    games.sort()
    dates = sorted({date for date, _, _ in games})
    if len(dates) < 100:
        raise ValueError("At least 100 distinct match days required")
    v, t = dates[int(.7*len(dates))], dates[int(.85*len(dates))]
    parts = [[g for g in games if g[0] < v], [g for g in games if v <= g[0] < t],
             [g for g in games if g[0] >= t]]

    def unpack(part):
        x, y, weights = [], [], []
        for _, _, rows in part:
            for state, outcome in rows:
                x.append(state)
                y.append(outcome)
                weights.append(1 / len(rows))
        return np.array(x), np.array(y), np.array(weights)

    x, y, weights = unpack(parts[0])
    scaler = StandardScaler().fit(x, sample_weight=weights)
    model = LogisticRegression(max_iter=1000, random_state=17)
    model.fit(scaler.transform(x), y, sample_weight=weights)
    baseline = np.average(y, weights=weights)
    metrics = {}
    for label, part in zip(["validation", "test"], parts[1:]):
        vx, vy, vw = unpack(part)
        p = model.predict_proba(scaler.transform(vx))[:, 1]
        metrics[label] = evaluate(vy, p, vw)
        metrics[label]["baseline_brier"] = float(brier_score_loss(vy, np.full(len(vy), baseline), sample_weight=vw))
        metrics[label]["baseline_log_loss"] = float(log_loss(vy, np.full(len(vy), baseline), sample_weight=vw))
    artifact = {"name": "IPL chase probability", "version": "ipl-logistic-"+dates[-1],
                "population": "Completed men's IPL 20-over chases with an unadjusted target",
                "source": "Cricsheet IPL JSON, ODC-By 1.0", "archive_sha256": hashlib.sha256(Path(archive).read_bytes()).hexdigest(),
                "features": ["runsNeeded","ballsRemaining","wicketsRemaining","requiredRate","target"],
                "means": scaler.mean_.tolist(), "scales": scaler.scale_.tolist(),
                "coefficients": model.coef_[0].tolist(), "intercept": float(model.intercept_[0]),
                "bounds": [x.min(axis=0).tolist(), x.max(axis=0).tolist()],
                "splits": [{"matches": len(p), "from": p[0][0], "to": p[-1][0]} for p in parts],
                "metrics": metrics, "active": all(m["brier"] < m["baseline_brier"] and
                        m["log_loss"] < m["baseline_log_loss"] for m in metrics.values())}
    Path(output).write_text(json.dumps(artifact, indent=2), encoding="utf8")
    print(artifact["version"], artifact["splits"], "active:", artifact["active"])
    print("Test Brier / baseline:", metrics["test"]["brier"], metrics["test"]["baseline_brier"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("archive")
    parser.add_argument("--output", default=str(Path(__file__).with_name("ipl-chase.json")))
    args = parser.parse_args()
    train(args.archive, args.output)

