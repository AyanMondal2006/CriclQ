"""Lossless CSV delivery interchange for Cricsheet JSON, including match metadata."""
import argparse
import csv
import json
from pathlib import Path

COLUMNS = ["innings", "over", "delivery", "batter", "non_striker", "bowler",
           "batter_runs", "extras_runs", "total", "extras", "wickets", "other", "runs_other"]


def export_csv(source, destination):
    match = json.loads(source.read_text(encoding="utf-8-sig"))
    metadata = {k: v for k, v in match.items() if k != "innings"}
    metadata["innings"] = []
    with destination.open("w", encoding="utf8", newline="") as out:
        writer = csv.DictWriter(out, fieldnames=COLUMNS)
        writer.writeheader()
        for inning, item in enumerate(match["innings"], 1):
            item_meta = dict(item)
            item_meta["overs"] = [{k: v for k, v in o.items() if k != "deliveries"} for o in item["overs"]]
            metadata["innings"].append(item_meta)
            for over in item["overs"]:
                for seq, ball in enumerate(over["deliveries"], 1):
                    runs = ball["runs"]
                    row = {k: ball[k] for k in ["batter", "non_striker", "bowler"]}
                    preserved = {k: v for k, v in ball.items() if k not in {*row, "runs", "extras", "wickets"}}
                    writer.writerow(dict(row, innings=inning, over=over["over"], delivery=seq,
                        batter_runs=runs["batter"], extras_runs=runs["extras"], total=runs["total"],
                        extras=json.dumps(ball.get("extras", {})), wickets=json.dumps(ball.get("wickets", [])),
                        other=json.dumps(preserved), runs_other=json.dumps({k:v for k,v in runs.items()
                            if k not in {"batter","extras","total"}})))
    destination.with_suffix(".meta.json").write_text(json.dumps(metadata), encoding="utf8")


def load_csv(source):
    match = json.loads(source.with_suffix(".meta.json").read_text(encoding="utf-8-sig"))
    overs = {}
    for i, inning in enumerate(match["innings"], 1):
        for o in inning["overs"]:
            o["deliveries"] = []
            overs[(i,o["over"])] = o["deliveries"]
    with source.open(encoding="utf-8-sig", newline="") as data:
        reader = csv.DictReader(data)
        if set(reader.fieldnames or []) != set(COLUMNS):
            raise ValueError("CSV header does not match the CricIQ delivery format")
        for row in reader:
            balls = overs[int(row["innings"]), int(row["over"])]
            if int(row["delivery"]) != len(balls)+1:
                raise ValueError("Unordered, missing or duplicate delivery")
            ball = json.loads(row["other"])
            ball.update({k: row[k] for k in ["batter","non_striker","bowler"]})
            ball["runs"] = dict(json.loads(row["runs_other"]), batter=int(row["batter_runs"]),
                                extras=int(row["extras_runs"]), total=int(row["total"]))
            for key in ["extras","wickets"]:
                obj = json.loads(row[key])
                if obj:
                    ball[key] = obj
            balls.append(ball)
    return match


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("operation", choices=["export","read"])
    parser.add_argument("source",type=Path)
    parser.add_argument("output",type=Path,nargs="?")
    args = parser.parse_args()
    if args.operation=="export":
        export_csv(args.source,args.output or args.source.with_suffix(".csv"))
    else:
        print(json.dumps(load_csv(args.source)))

