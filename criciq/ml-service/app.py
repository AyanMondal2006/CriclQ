import json
from math import exp
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="CricIQ IPL chase model")
model = json.loads(Path(__file__).with_name("ipl-chase.json").read_text())


class State(BaseModel):
    format: Literal["IPL"]
    target: int = Field(gt=0, le=400, strict=True)
    runsNeeded: int = Field(gt=0, le=400, strict=True)
    ballsRemaining: int = Field(gt=0, lt=120, strict=True)
    wicketsRemaining: int = Field(gt=0, le=10, strict=True)


@app.get("/health")
def health():
    return {"version": model["version"], "active": model["active"]}


@app.post("/predict/match")
def predict(s: State):
    if not model["active"]:
        raise HTTPException(503, "Evaluated model unavailable")
    x = [s.runsNeeded, s.ballsRemaining, s.wicketsRemaining, 6*s.runsNeeded/s.ballsRemaining, s.target]
    if s.runsNeeded > s.target or any(not a <= v <= b for v,a,b in zip(x,*model["bounds"])):
        raise HTTPException(422, "State outside training coverage")
    logit = model["intercept"] + sum(c*(v-m)/d for c,v,m,d in zip(model["coefficients"],x,model["means"],model["scales"]))
    return {"probability": 1/(1+exp(-logit)), "version": model["version"]}

