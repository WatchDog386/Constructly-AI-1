from pydantic import BaseModel
from typing import List, Optional
import math


class ConcreteInput(BaseModel):
    length: float
    width: float
    thickness_mm: float
    mix_ratio: str = "1:2:4"


class BrickInput(BaseModel):
    wall_length: float
    wall_height: float
    wall_thickness: str = "half"  # half or one


class ExcavationInput(BaseModel):
    length: float
    width: float
    depth: float
    soil_type: str = "normal"  # normal or rock


class FlooringInput(BaseModel):
    room_length: float
    room_width: float
    tile_size: str = "400x400"
    wastage_pct: float = 10


class PaintingInput(BaseModel):
    room_length: float
    room_width: float
    ceiling_height: float
    doors: int = 2
    windows: int = 2


# --- Concrete ---

def calc_concrete(data: ConcreteInput) -> List[dict]:
    l, w, t_mm = data.length, data.width, data.thickness_mm
    vol = l * w * (t_mm / 1000)

    ratios = {
        "1:2:4": (1, 2, 4),
        "1:1.5:3": (1, 1.5, 3),
        "1:3:6": (1, 3, 6),
    }
    c, s, a = ratios.get(data.mix_ratio, (1, 2, 4))
    total_parts = c + s + a
    dry_vol = vol * 1.54  # dry volume factor

    cement_vol = dry_vol * (c / total_parts)
    sand_vol = dry_vol * (s / total_parts)
    agg_vol = dry_vol * (a / total_parts)

    cement_bags = math.ceil(cement_vol / 0.035)
    sand_tonnes = round(sand_vol * 1.6, 2)
    agg_tonnes = round(agg_vol * 1.5, 2)

    return [
        {"label": "Total volume", "value": f"{vol:.2f} m³"},
        {"label": f"Cement ({data.mix_ratio})", "value": f"{cement_bags} bags"},
        {"label": "Sand required", "value": f"{sand_tonnes} tonnes"},
        {"label": "Aggregate required", "value": f"{agg_tonnes} tonnes"},
    ]


# --- Bricks ---

def calc_bricks(data: BrickInput) -> List[dict]:
    area = data.wall_length * data.wall_height
    is_half = data.wall_thickness == "half"

    bricks_per_m2 = 60 if is_half else 120
    mortar_m3_per_m2 = 0.02 if is_half else 0.04

    total_bricks = math.ceil(area * bricks_per_m2 * 1.05)
    mortar_vol = area * mortar_m3_per_m2
    cement_bags = math.ceil((mortar_vol / 0.035) * (1 / 4) * 1.3)
    sand_tonnes = round(mortar_vol * 1.2, 2)

    return [
        {"label": "Wall area", "value": f"{area:.2f} m²"},
        {"label": "Bricks needed", "value": f"{total_bricks:,} pcs"},
        {"label": "Mortar cement", "value": f"{cement_bags} bags"},
        {"label": "Mortar sand", "value": f"{sand_tonnes} tonnes"},
    ]


# --- Excavation ---

def calc_excavation(data: ExcavationInput) -> List[dict]:
    vol = data.length * data.width * data.depth
    swell = 1.5 if data.soil_type == "rock" else 1.25
    loose_vol = vol * swell
    truck_loads = math.ceil(loose_vol / 6)

    return [
        {"label": "In-situ volume", "value": f"{vol:.2f} m³"},
        {"label": "Loose volume (after swell)", "value": f"{loose_vol:.2f} m³"},
        {"label": "Truck loads (6m³)", "value": f"{truck_loads} trips"},
    ]


# --- Flooring ---

TILE_SIZES = {
    "300x300": 0.09,
    "400x400": 0.16,
    "500x500": 0.25,
    "600x600": 0.36,
}


def calc_flooring(data: FlooringInput) -> List[dict]:
    area = data.room_length * data.room_width
    per_tile = TILE_SIZES.get(data.tile_size, 0.16)
    tiles = math.ceil((area / per_tile) * (1 + data.wastage_pct / 100))

    return [
        {"label": "Floor area", "value": f"{area:.2f} m²"},
        {"label": f"Tiles ({data.tile_size}mm)", "value": f"{tiles:,} pcs"},
        {"label": "Boxes (4 pcs/box)", "value": f"{math.ceil(tiles / 4)} boxes"},
    ]


# --- Painting ---

def calc_painting(data: PaintingInput) -> List[dict]:
    wall_area = 2 * (data.room_length + data.room_width) * data.ceiling_height
    door_area = data.doors * 1.6
    window_area = data.windows * 1.2
    net_walls = wall_area - door_area - window_area
    ceiling_area = data.room_length * data.room_width
    total_area = net_walls + ceiling_area

    litres = math.ceil((total_area / 10) * 2)

    return [
        {"label": "Net wall area", "value": f"{net_walls:.2f} m²"},
        {"label": "Ceiling area", "value": f"{ceiling_area:.2f} m²"},
        {"label": "Total paintable area", "value": f"{total_area:.2f} m²"},
        {"label": "Paint needed (2 coats)", "value": f"{litres} litres"},
        {"label": "5L buckets", "value": f"{math.ceil(litres / 5)} buckets"},
    ]
