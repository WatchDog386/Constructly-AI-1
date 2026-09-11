from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from qs_calculator import (
    ConcreteInput, BrickInput, ExcavationInput, FlooringInput, PaintingInput,
    calc_concrete, calc_bricks, calc_excavation, calc_flooring, calc_painting,
)

app = FastAPI(title="QS Calculator API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/calculate/concrete")
def concrete(data: ConcreteInput):
    return {"results": calc_concrete(data)}


@app.post("/calculate/bricks")
def bricks(data: BrickInput):
    return {"results": calc_bricks(data)}


@app.post("/calculate/excavation")
def excavation(data: ExcavationInput):
    return {"results": calc_excavation(data)}


@app.post("/calculate/flooring")
def flooring(data: FlooringInput):
    return {"results": calc_flooring(data)}


@app.post("/calculate/painting")
def painting(data: PaintingInput):
    return {"results": calc_painting(data)}
