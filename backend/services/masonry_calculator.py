"""
Masonry Calculator - Pure Python Implementation
Mirrors useMasonryCalculatorNew.ts exactly.
All functions are side-effect free and suitable for backend processing.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Tuple, Optional, Any, Union
from enum import Enum
import math
import copy


# ============ ENUMS AND TYPES ============

class RebarSize(str, Enum):
    R6 = "R6"
    D6 = "D6"
    D8 = "D8"
    D10 = "D10"
    D12 = "D12"
    D14 = "D14"
    D16 = "D16"
    D18 = "D18"
    D20 = "D20"
    D22 = "D22"
    D25 = "D25"
    D28 = "D28"
    D32 = "D32"
    D36 = "D36"
    D40 = "D40"
    D50 = "D50"


# ============ CONSTANTS ============

REBAR_WEIGHTS: Dict[RebarSize, float] = {
    RebarSize.R6: 0.222,
    RebarSize.D6: 0.222,
    RebarSize.D8: 0.395,
    RebarSize.D10: 0.617,
    RebarSize.D12: 0.888,
    RebarSize.D14: 1.21,
    RebarSize.D16: 1.579,
    RebarSize.D18: 2.0,
    RebarSize.D20: 2.466,
    RebarSize.D22: 2.98,
    RebarSize.D25: 3.855,
    RebarSize.D28: 4.834,
    RebarSize.D32: 6.313,
    RebarSize.D36: 8.0,
    RebarSize.D40: 9.864,
    RebarSize.D50: 15.41,
}

REBAR_PROPERTIES: Dict[RebarSize, Dict[str, float]] = {
    RebarSize.R6: {"diameterMm": 6},
    RebarSize.D6: {"diameterMm": 6},
    RebarSize.D8: {"diameterMm": 8},
    RebarSize.D10: {"diameterMm": 10},
    RebarSize.D12: {"diameterMm": 12},
    RebarSize.D14: {"diameterMm": 14},
    RebarSize.D16: {"diameterMm": 16},
    RebarSize.D18: {"diameterMm": 18},
    RebarSize.D20: {"diameterMm": 20},
    RebarSize.D22: {"diameterMm": 22},
    RebarSize.D25: {"diameterMm": 25},
    RebarSize.D28: {"diameterMm": 28},
    RebarSize.D32: {"diameterMm": 32},
    RebarSize.D36: {"diameterMm": 36},
    RebarSize.D40: {"diameterMm": 40},
    RebarSize.D50: {"diameterMm": 50},
}

PLASTER_THICKNESS = 0.015          # meters
MORTAR_PER_SQM = 0.017             # m³/m²
CEMENT_BAG_KG = 50
METERS_TO_FEET = 3.28084

# Default block types (same as in TS)
BLOCK_TYPES = [
    {"name": "Large Block", "dimensions_m": {"length": 0.2, "height": 0.2, "thickness": 0.2}},
    {"name": "Standard Block", "dimensions_m": {"length": 0.15, "height": 0.2, "thickness": 0.15}},
    {"name": "Small Block", "dimensions_m": {"length": 0.1, "height": 0.2, "thickness": 0.1}},
    {"name": "Standard Natural Block", "dimensions_m": {"length": 0.15, "height": 0.2, "thickness": 0.15}},
]


# ============ DATA CLASSES ============

@dataclass
class Dimensions:
    external_wall_perimeter: float
    internal_wall_perimeter: float
    external_wall_height: float
    internal_wall_height: float
    length: float
    width: float


@dataclass
class ConcreteMaterials:
    cement_bags: float
    sand: float
    ballast: float
    water: float


@dataclass
class BrickCalculationResult:
    wall_type: str                     # "external" or "internal"
    perimeter: float
    center_line: float
    height: float
    thickness: float
    block_type: str
    block_length: float
    block_height: float
    mortar_joint: float
    block_area: float
    gross_area: float
    gross_bricks: int
    net_bricks: int


@dataclass
class CalculationTotals:
    net_area: float = 0
    net_blocks: int = 0
    net_blocks_feet: float = 0
    net_mortar: float = 0
    net_plaster: float = 0
    net_cement: float = 0
    net_sand: float = 0
    net_water: float = 0
    net_doors: int = 0
    net_windows: int = 0
    net_door_frames: int = 0
    net_window_frames: int = 0
    net_reinforcement_kg: float = 0
    net_reinforcement_bars: int = 0
    gross_reinforcement_kg: float = 0
    gross_reinforcement_bars: int = 0
    net_dpc: float = 0
    gross_dpc: float = 0
    net_sealant_liters: float = 0
    gross_sealant_liters: float = 0
    gross_area: float = 0
    gross_blocks: int = 0
    gross_blocks_feet: float = 0
    gross_mortar: float = 0
    gross_plaster: float = 0
    gross_cement: float = 0
    gross_sand: float = 0
    gross_water: float = 0
    gross_doors: int = 0
    gross_windows: int = 0
    gross_door_frames: int = 0
    gross_window_frames: int = 0
    net_blocks_cost: float = 0
    net_mortar_cost: float = 0
    net_plaster_cost: float = 0
    net_water_cost: float = 0
    net_doors_cost: float = 0
    net_windows_cost: float = 0
    net_door_frames_cost: float = 0
    net_window_frames_cost: float = 0
    net_openings_cost: float = 0
    net_total_cost: float = 0
    gross_blocks_cost: float = 0
    gross_mortar_cost: float = 0
    gross_plaster_cost: float = 0
    gross_water_cost: float = 0
    gross_doors_cost: float = 0
    gross_windows_cost: float = 0
    gross_door_frames_cost: float = 0
    gross_window_frames_cost: float = 0
    gross_openings_cost: float = 0
    gross_total_cost: float = 0
    water_price: float = 0
    net_concrete: float = 0
    gross_concrete: float = 0
    net_concrete_cement: float = 0
    gross_concrete_cement: float = 0
    net_concrete_sand: float = 0
    gross_concrete_sand: float = 0
    net_concrete_ballast: float = 0
    gross_concrete_ballast: float = 0
    net_concrete_water: float = 0
    gross_concrete_water: float = 0
    breakdown: List[Dict[str, Any]] = field(default_factory=list)

    net_lintels_cost: float = 0
    gross_lintels_cost: float = 0
    net_lintel_rebar: float = 0
    gross_lintel_rebar: float = 0
    net_lintel_rebar_cost: float = 0
    gross_lintel_rebar_cost: float = 0
    net_lintel_concrete: float = 0
    gross_lintel_concrete: float = 0

    net_ring_beams_cost: float = 0
    gross_ring_beams_cost: float = 0
    net_ring_beam_rebar: float = 0
    gross_ring_beam_rebar: float = 0
    net_ring_beam_rebar_cost: float = 0
    gross_ring_beam_rebar_cost: float = 0
    net_ring_beam_concrete: float = 0
    gross_ring_beam_concrete: float = 0

    net_wall_rebar: float = 0
    gross_wall_rebar: float = 0
    net_wall_rebar_cost: float = 0
    gross_wall_rebar_cost: float = 0

    net_dpc_area: float = 0
    gross_dpc_area: float = 0
    net_dpc_cost: float = 0
    gross_dpc_cost: float = 0

    net_movement_joints: int = 0
    gross_movement_joints: int = 0
    net_movement_joints_cost: float = 0
    gross_movement_joints_cost: float = 0

    net_scaffolding_area: float = 0
    gross_scaffolding_area: float = 0
    net_scaffolding_cost: float = 0
    gross_scaffolding_cost: float = 0

    net_waste_volume: float = 0
    gross_waste_volume: float = 0
    net_waste_removal_cost: float = 0
    gross_waste_removal_cost: float = 0

    professional_elements_total_cost: float = 0

    net_door_architrave_cost: float = 0
    gross_door_architrave_cost: float = 0
    net_door_architrave_qty: float = 0
    gross_door_architrave_qty: float = 0

    net_window_architrave_cost: float = 0
    gross_window_architrave_cost: float = 0
    net_window_architrave_qty: float = 0
    gross_window_architrave_qty: float = 0

    net_door_quarter_round_cost: float = 0
    gross_door_quarter_round_cost: float = 0
    net_door_quarter_round_qty: float = 0
    gross_door_quarter_round_qty: float = 0

    net_door_ironmong_cost: float = 0
    gross_door_ironmong_cost: float = 0
    net_door_ironmong_qty: int = 0
    gross_door_ironmong_qty: int = 0

    net_door_transom_cost: float = 0
    gross_door_transom_cost: float = 0
    net_door_transom_qty: int = 0
    gross_door_transom_qty: int = 0

    net_window_glass_area: float = 0
    gross_window_glass_area: float = 0
    net_window_putty_length: float = 0
    gross_window_putty_length: float = 0
    net_window_glass_cost: float = 0
    gross_window_glass_cost: float = 0
    net_window_putty_cost: float = 0
    gross_window_putty_cost: float = 0

    net_transom_glass_area: float = 0
    gross_transom_glass_area: float = 0
    net_transom_putty_length: float = 0
    gross_transom_putty_length: float = 0
    net_transom_glass_cost: float = 0
    gross_transom_glass_cost: float = 0
    net_transom_putty_cost: float = 0
    gross_transom_putty_cost: float = 0

    hoop_iron_length: float = 0
    hoop_iron_coils: int = 0


# ============ HELPER FUNCTIONS ============

def parse_size_to_area(size_str: str) -> float:
    """Parse dimension string like '0.9 × 2.1' to area in m²."""
    if not size_str:
        return 0.0
    cleaned = size_str.replace("×", "x").replace("—", "x")
    cleaned = ''.join(c for c in cleaned if c.isdigit() or c == '.' or c == 'x')
    if 'x' not in cleaned:
        return 0.0
    parts = cleaned.split('x')
    try:
        w = float(parts[0].strip())
        h = float(parts[1].strip())
        if w > 0 and h > 0:
            return w * h
    except (ValueError, IndexError):
        pass
    return 0.0


def parse_dimensions(size_str: str) -> Tuple[float, float]:
    """Parse dimension string like '0.9 × 2.1' to (width, height) in meters."""
    if not size_str:
        return (0.0, 0.0)
    cleaned = size_str.replace("×", "x").replace("—", "x")
    cleaned = ''.join(c for c in cleaned if c.isdigit() or c == '.' or c == 'x')
    if 'x' not in cleaned:
        return (0.0, 0.0)
    parts = cleaned.split('x')
    try:
        w = float(parts[0].strip())
        h = float(parts[1].strip()) if len(parts) > 1 else 0.0
        return (w, h)
    except Exception:
        return (0.0, 0.0)


def parse_cement_water_ratio(ratio: str) -> float:
    """Parse cement:water ratio string to numeric value."""
    try:
        parsed = float(ratio)
        if parsed > 0:
            return parsed
    except (ValueError, TypeError):
        pass
    return 0.5


def parse_concrete_mix_ratio(ratio: str) -> Tuple[float, float, float]:
    """Parse concrete mix ratio string (cement:sand:ballast)."""
    try:
        parts = [float(p.strip()) for p in ratio.split(':')]
        if len(parts) == 3 and all(p > 0 for p in parts):
            return (parts[0], parts[1], parts[2])
    except (ValueError, TypeError):
        pass
    return (1.0, 2.0, 4.0)


def parse_mortar_ratio(ratio: str) -> Tuple[float, float]:
    """Parse mortar ratio string (cement:sand)."""
    try:
        parts = [float(p.strip()) for p in ratio.split(':')]
        if len(parts) == 2 and all(p > 0 for p in parts):
            return (parts[0], parts[1])
    except (ValueError, TypeError):
        pass
    return (1.0, 4.0)


def calculate_concrete_materials(volume: float, mix_ratio: str, water_cement_ratio: float) -> ConcreteMaterials:
    """Calculate concrete component quantities."""
    cement, sand, ballast = parse_concrete_mix_ratio(mix_ratio)
    total_parts = cement + sand + ballast
    cement_volume = (cement / total_parts) * volume * 1.54
    sand_volume = (sand / total_parts) * volume * 1.54
    ballast_volume = (ballast / total_parts) * volume * 1.54
    cement_bags = cement_volume / 0.035
    cement_weight = cement_bags * CEMENT_BAG_KG
    water_liters = cement_weight * water_cement_ratio * 1.54
    return ConcreteMaterials(
        cement_bags=cement_bags,
        sand=sand_volume,
        ballast=ballast_volume,
        water=water_liters
    )


def get_rebar_weight(length_m: float, size: RebarSize) -> float:
    """Calculate rebar weight in kg."""
    return length_m * REBAR_WEIGHTS.get(size, 0.0)


def get_recommended_glass_thickness(span_m: float) -> int:
    """Recommended glass thickness in mm based on span."""
    if span_m <= 1.2:
        return 3
    elif span_m <= 1.5:
        return 4
    elif span_m <= 2.0:
        return 5
    elif span_m <= 2.4:
        return 6
    elif span_m <= 3.0:
        return 8
    elif span_m <= 3.6:
        return 10
    else:
        return 12


def is_glass_thickness_sufficient(span_m: float, thickness_mm: int) -> bool:
    """Check if glass thickness is sufficient for the span."""
    return thickness_mm >= get_recommended_glass_thickness(span_m)


# ============ MATERIAL PRICE HELPERS (mirroring TS getEffectiveMaterialPrice) ============

def _find_regional_multiplier(region: str, regional_multipliers: List[Dict[str, Any]]) -> float:
    for r in regional_multipliers or []:
        if r.get('region') == region:
            try:
                return float(r.get('multiplier', 1.0))
            except Exception:
                pass
    return 1.0


def get_effective_material_price(
    material_id: str,
    region: str,
    user_override: Optional[Dict[str, Any]],
    material_base_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]]
) -> Optional[Dict[str, Any]]:
    """Return effective material dict after applying user override and regional multiplier."""
    base = None
    for m in material_base_prices:
        if m.get('id') == material_id:
            base = copy.deepcopy(m)
            break
    if not base:
        return None
    if user_override:
        return user_override

    multiplier = _find_regional_multiplier(region, regional_multipliers)
    if multiplier == 1.0:
        return base

    def apply_multiplier(obj: Any):
        if isinstance(obj, dict):
            for k, v in list(obj.items()):
                if isinstance(v, (int, float)):
                    obj[k] = float(v) * multiplier
                elif isinstance(v, dict):
                    apply_multiplier(v)
                elif isinstance(v, list):
                    for item in v:
                        apply_multiplier(item)
        elif isinstance(obj, list):
            for item in obj:
                apply_multiplier(item)

    # Apply multiplier to all numeric price fields
    for key in ('price_kes', 'price', 'price_kes_per_sqm', 'price_kes_per_kg', 'price_kes_per_meter', 'price_kes_per_item', 'price_kes_per_unit'):
        if key in base and isinstance(base[key], (int, float)):
            base[key] = float(base[key]) * multiplier
    if 'type' in base:
        apply_multiplier(base['type'])
    return base


def extract_numeric_price(obj: Any, specific_type: Optional[str] = None) -> float:
    """Recursively extract a numeric price from a material dict."""
    if obj is None:
        return 0.0
    if isinstance(obj, dict):
        # Try common price keys
        for key in ('price_kes', 'price', 'price_kes_per_sqm', 'price_kes_per_kg', 'price_kes_per_meter', 'price_kes_per_item', 'price_kes_per_unit'):
            val = obj.get(key)
            if isinstance(val, (int, float)):
                return float(val)
        # If specific_type given, try to match inside
        if specific_type:
            for k, v in obj.items():
                if specific_type.lower() in str(k).lower():
                    if isinstance(v, (int, float)):
                        return float(v)
                    if isinstance(v, dict):
                        return extract_numeric_price(v, specific_type)
        # Fallback: any numeric value
        for v in obj.values():
            if isinstance(v, (int, float)):
                return float(v)
            if isinstance(v, dict):
                price = extract_numeric_price(v, specific_type)
                if price > 0:
                    return price
    elif isinstance(obj, list):
        for item in obj:
            price = extract_numeric_price(item, specific_type)
            if price > 0:
                return price
    return 0.0


def get_material_price(
    material_name: str,
    region: str,
    material_base_prices: List[Dict[str, Any]],
    user_material_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]],
    specific_type: Optional[str] = None
) -> float:
    """Get price for a material by name, applying overrides and multipliers."""
    if not material_base_prices:
        return 0.0

    # Find base material by name (case‑insensitive)
    base_mat = None
    for m in material_base_prices:
        if m.get('name') and m.get('name').lower() == material_name.lower():
            base_mat = m
            break
    if not base_mat:
        return 0.0

    # Find user override for this material id and region
    user_override = None
    for u in user_material_prices or []:
        if u.get('material_id') == base_mat.get('id') and u.get('region') == region:
            user_override = u
            break

    effective = get_effective_material_price(
        base_mat.get('id'), region, user_override,
        material_base_prices, regional_multipliers
    )
    if not effective:
        return 0.0

    # Extract price, possibly using specific_type
    if specific_type and 'type' in effective:
        # If type is a list, find the variant with matching name/type
        t = effective['type']
        if isinstance(t, list):
            for variant in t:
                if not isinstance(variant, dict):
                    continue
                for key in ('name', 'type', 'id'):
                    if variant.get(key) and specific_type.lower() in str(variant.get(key)).lower():
                        return extract_numeric_price(variant, specific_type)
            # If no match, take first
            return extract_numeric_price(t[0], specific_type)
        elif isinstance(t, dict):
            # If specific_type, look for that key
            if specific_type:
                for k, v in t.items():
                    if specific_type.lower() in str(k).lower():
                        return extract_numeric_price(v, specific_type)
            return extract_numeric_price(t, specific_type)
    return extract_numeric_price(effective, specific_type)


# ============ WALL AND OPENINGS HELPERS ============

def validate_wall_dimensions(dims: Optional[Dimensions]) -> bool:
    if not dims:
        return False
    values = [
        dims.external_wall_perimeter,
        dims.internal_wall_perimeter,
        dims.external_wall_height,
        dims.internal_wall_height,
    ]
    for v in values:
        try:
            if math.isnan(v) or v <= 0 or v >= 1000:
                return False
        except TypeError:
            return False
    return True


def calculate_openings_area_from_sections(sections: List[Dict[str, Any]]) -> float:
    """Total area of doors and windows from wall sections."""
    total = 0.0
    for section in sections or []:
        for door in section.get('doors', []):
            area = 0.0
            if door.get('sizeType') == 'standard':
                area = parse_size_to_area(door.get('standardSize', ''))
            else:
                try:
                    h = float(door.get('custom', {}).get('height', 0))
                    w = float(door.get('custom', {}).get('width', 0))
                    area = h * w
                except (ValueError, TypeError):
                    area = 0.0
            count = int(door.get('count', 1))
            total += area * count
        for window in section.get('windows', []):
            area = 0.0
            if window.get('sizeType') == 'standard':
                area = parse_size_to_area(window.get('standardSize', ''))
            else:
                try:
                    h = float(window.get('custom', {}).get('height', 0))
                    w = float(window.get('custom', {}).get('width', 0))
                    area = h * w
                except (ValueError, TypeError):
                    area = 0.0
            count = int(window.get('count', 1))
            total += area * count
    return total


def calculate_bricks_center_line(
    dims: Dimensions,
    sections: List[Dict[str, Any]],
    wall_properties: Dict[str, str],
    mortar_joint_thickness: float,
    block_types: List[Dict[str, Any]]
) -> List[BrickCalculationResult]:
    """Center‑line method for block counts."""
    if not validate_wall_dimensions(dims):
        return []

    results = []
    joint = mortar_joint_thickness

    # Build lookup for block dimensions
    block_lookup = {}
    for bt in block_types:
        name = bt.get('name')
        if not name:
            continue
        dims_m = bt.get('dimensions_m') or bt.get('size')
        if dims_m:
            block_lookup[name] = {
                'length': float(dims_m.get('length', 0.15)),
                'height': float(dims_m.get('height', 0.2)),
                'thickness': float(dims_m.get('thickness', 0.15))
            }
        else:
            block_lookup[name] = {'length': 0.15, 'height': 0.2, 'thickness': 0.15}

    # External walls
    if dims.external_wall_perimeter > 0 and dims.external_wall_height > 0:
        block_type = wall_properties.get('externalBlockType', 'Standard Block')
        block = block_lookup.get(block_type, {'length': 0.15, 'height': 0.2, 'thickness': 0.15})
        block_length = block['length']
        block_height = block['height']
        thickness = block['thickness']

        center_line = dims.external_wall_perimeter
        height = dims.external_wall_height
        gross_area = center_line * height
        block_area = (block_length + joint) * (block_height + joint)
        gross_bricks = math.ceil(gross_area / block_area)

        external_openings = 0.0
        if sections:
            for sec in sections:
                if sec.get('type') == 'external':
                    external_openings += calculate_openings_area_from_sections([sec])
        net_area = max(0.0, gross_area - external_openings)
        net_bricks = math.ceil(net_area / block_area)

        results.append(BrickCalculationResult(
            wall_type='external',
            perimeter=dims.external_wall_perimeter,
            center_line=center_line,
            height=height,
            thickness=thickness,
            block_type=block_type,
            block_length=block_length,
            block_height=block_height,
            mortar_joint=joint,
            block_area=block_area,
            gross_area=gross_area,
            gross_bricks=gross_bricks,
            net_bricks=net_bricks
        ))

    # Internal walls
    if dims.internal_wall_perimeter > 0 and dims.internal_wall_height > 0:
        block_type = wall_properties.get('internalBlockType', 'Standard Block')
        block = block_lookup.get(block_type, {'length': 0.15, 'height': 0.2, 'thickness': 0.15})
        block_length = block['length']
        block_height = block['height']
        thickness = block['thickness']

        center_line = dims.internal_wall_perimeter
        height = dims.internal_wall_height
        gross_area = center_line * height
        block_area = (block_length + joint) * (block_height + joint)
        gross_bricks = math.ceil(gross_area / block_area)

        internal_openings = 0.0
        if sections:
            for sec in sections:
                if sec.get('type') == 'internal':
                    internal_openings += calculate_openings_area_from_sections([sec])
        net_area = max(0.0, gross_area - internal_openings)
        net_bricks = math.ceil(net_area / block_area)

        results.append(BrickCalculationResult(
            wall_type='internal',
            perimeter=dims.internal_wall_perimeter,
            center_line=center_line,
            height=height,
            thickness=thickness,
            block_type=block_type,
            block_length=block_length,
            block_height=block_height,
            mortar_joint=joint,
            block_area=block_area,
            gross_area=gross_area,
            gross_bricks=gross_bricks,
            net_bricks=net_bricks
        ))

    return results


def get_linear_gross_quantity(net_value: float, wastage_percent: float) -> float:
    """Apply wastage to a linear quantity."""
    return round(net_value * (1 + wastage_percent / 100.0), 2)


# ============ DOOR/WINDOW COST HELPERS ============

def get_fastener_price(
    fastener_category: str,
    selected: Optional[Dict[str, str]],
    region: str,
    material_base_prices: List[Dict[str, Any]],
    user_material_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]]
) -> float:
    """Price for architrave, quarter round, etc."""
    if not selected or not selected.get('type') or not selected.get('size'):
        return 0.0
    # Fastener material is typically named "Fasteners"
    price = get_material_price('Fasteners', region, material_base_prices,
                               user_material_prices, regional_multipliers,
                               specific_type=fastener_category)
    # The actual price is inside the variant, but get_material_price already handles it.
    # However, we need to match type and size. Since get_material_price only returns a single price,
    # we assume the material's type structure has a list where each item has 'type' and 'size'.
    # For simplicity, we replicate TS logic: find in the material's type array.
    # We'll fetch the full effective material for Fasteners and search.
    base_mat = None
    for m in material_base_prices:
        if m.get('name') and m.get('name').lower() == 'fasteners':
            base_mat = m
            break
    if not base_mat:
        return 0.0
    user_override = None
    for u in user_material_prices or []:
        if u.get('material_id') == base_mat.get('id') and u.get('region') == region:
            user_override = u
            break
    effective = get_effective_material_price(
        base_mat.get('id'), region, user_override,
        material_base_prices, regional_multipliers
    )
    if not effective or 'type' not in effective:
        return 0.0
    t = effective['type']
    # Find the correct category (e.g., 'architrave')
    category_data = None
    if isinstance(t, dict):
        for k, v in t.items():
            if fastener_category.lower() in k.lower():
                category_data = v
                break
    elif isinstance(t, list):
        # Maybe the list is directly the variants?
        for item in t:
            if item.get('type') and fastener_category.lower() in item.get('type').lower():
                category_data = item
                break
    if not category_data:
        return 0.0
    # Now find the specific item with matching type and size
    if isinstance(category_data, list):
        for item in category_data:
            if item.get('type') == selected.get('type') and item.get('size') == selected.get('size'):
                return float(item.get('price', 0))
    elif isinstance(category_data, dict):
        # Maybe the dict maps size -> price
        return float(category_data.get(selected.get('size'), 0))
    return 0.0


def get_ironmongery_price(
    ironmongery_type: str,
    selected: Optional[Dict[str, str]],
    region: str,
    material_base_prices: List[Dict[str, Any]],
    user_material_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]]
) -> float:
    """Price for hinges, locks, handles, bolts, closers."""
    if not selected or not selected.get('type') or not selected.get('size'):
        return 0.0
    price = get_material_price('Ironmongery', region, material_base_prices,
                               user_material_prices, regional_multipliers,
                               specific_type=ironmongery_type)
    # Similar to fasteners, we may need to drill into type.
    base_mat = None
    for m in material_base_prices:
        if m.get('name') and m.get('name').lower() == 'ironmongery':
            base_mat = m
            break
    if not base_mat:
        return 0.0
    user_override = None
    for u in user_material_prices or []:
        if u.get('material_id') == base_mat.get('id') and u.get('region') == region:
            user_override = u
            break
    effective = get_effective_material_price(
        base_mat.get('id'), region, user_override,
        material_base_prices, regional_multipliers
    )
    if not effective or 'type' not in effective:
        return 0.0
    t = effective['type']
    category_data = None
    if isinstance(t, dict):
        for k, v in t.items():
            if ironmongery_type.lower() in k.lower():
                category_data = v
                break
    elif isinstance(t, list):
        for item in t:
            if item.get('type') and ironmongery_type.lower() in item.get('type').lower():
                category_data = item
                break
    if not category_data:
        return 0.0
    if isinstance(category_data, list):
        for item in category_data:
            if item.get('type') == selected.get('type') and item.get('size') == selected.get('size'):
                return float(item.get('price', 0))
    elif isinstance(category_data, dict):
        return float(category_data.get(selected.get('size'), 0))
    return 0.0


def get_glass_price_per_m2(glass_type: str, region: str,
                           material_base_prices: List[Dict[str, Any]],
                           user_material_prices: List[Dict[str, Any]],
                           regional_multipliers: List[Dict[str, Any]]) -> float:
    return get_material_price('Glazing', region, material_base_prices,
                              user_material_prices, regional_multipliers,
                              specific_type=glass_type)


def get_putty_price_per_m(region: str,
                          material_base_prices: List[Dict[str, Any]],
                          user_material_prices: List[Dict[str, Any]],
                          regional_multipliers: List[Dict[str, Any]]) -> float:
    price = get_material_price('Sealant', region, material_base_prices,
                               user_material_prices, regional_multipliers,
                               specific_type='Glazing Putty')
    if price == 0:
        price = get_material_price('Sealant', region, material_base_prices,
                                   user_material_prices, regional_multipliers,
                                   specific_type='Putty')
    if price == 0:
        price = get_material_price('Sealant', region, material_base_prices,
                                   user_material_prices, regional_multipliers,
                                   specific_type='Silicone')
    return price


# ============ MAIN CALCULATION FUNCTION ============

def calculate_masonry(
    dimensions: Optional[Dimensions],
    wall_sections: Optional[List[Dict[str, Any]]],
    wall_properties: Dict[str, str],
    qs_settings: Dict[str, Any],
    material_base_prices: List[Dict[str, Any]],
    user_material_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]],
    user_region: str,
    block_types: Optional[List[Dict[str, Any]]] = None,
) -> CalculationTotals:
    """
    Main masonry calculator – mirrors TS useMasonryCalculatorNew.calculateMasonry.
    """
    totals = CalculationTotals()

    if not validate_wall_dimensions(dimensions) or not qs_settings:
        return totals

    # Use provided block types or defaults
    if block_types is None:
        block_types = BLOCK_TYPES

    # ---- 1. Block calculation (center line) ----
    mortar_joint = float(qs_settings.get('mortarJointThicknessM', 0.01))
    brick_calcs = calculate_bricks_center_line(
        dimensions, wall_sections, wall_properties,
        mortar_joint, block_types
    )

    total_net_blocks = 0
    total_gross_blocks = 0
    total_net_area = 0.0
    total_gross_area = 0.0

    for calc in brick_calcs:
        total_net_blocks += calc.net_bricks
        total_gross_blocks += calc.gross_bricks
        # For area, we use gross area minus openings per wall type
        openings = 0.0
        if wall_sections:
            for sec in wall_sections:
                if sec.get('type') == calc.wall_type:
                    openings += calculate_openings_area_from_sections([sec])
        total_net_area += max(0.0, calc.gross_area - openings)
        total_gross_area += calc.gross_area

    net_blocks = total_net_blocks
    net_blocks_feet = 0.0
    gross_blocks_feet = 0.0
    net_blocks_cost = 0.0
    gross_blocks_cost = 0.0
    
    # Prices for blocks
    external_block_type = wall_properties.get('externalBlockType', 'Standard Block')
    internal_block_type = wall_properties.get('internalBlockType', 'Standard Block')
    external_block_price = get_material_price('Bricks', user_region, material_base_prices,
                                              user_material_prices, regional_multipliers,
                                              specific_type=external_block_type)
    internal_block_price = get_material_price('Bricks', user_region, material_base_prices,
                                              user_material_prices, regional_multipliers,
                                              specific_type=internal_block_type)

    for calc in brick_calcs:
        block_price = external_block_price if calc.wall_type == 'external' else internal_block_price
        block_length_ft = calc.block_length * METERS_TO_FEET
        net_bf = calc.net_bricks * block_length_ft
        gross_bf = calc.gross_bricks * (1 + float(qs_settings.get('wastageMasonry', 0))/100) * block_length_ft
        net_blocks_feet += net_bf
        gross_blocks_feet += gross_bf
        net_blocks_cost += net_bf * block_price
        gross_blocks_cost += gross_bf * block_price

    # ---- 2. Mortar ----
    mortar_ratio = qs_settings.get('mortarRatio', '1:4')
    net_mortar_volume = total_net_area * MORTAR_PER_SQM * 1.33
    cement_ratio, sand_ratio = parse_mortar_ratio(mortar_ratio)
    total_parts = cement_ratio + sand_ratio
    mortar_cement_volume = (cement_ratio / total_parts) * net_mortar_volume
    mortar_sand_volume = (sand_ratio / total_parts) * net_mortar_volume
    mortar_cement_bags = mortar_cement_volume / 0.035
    mortar_cement_kg = mortar_cement_bags * CEMENT_BAG_KG

    # ---- 3. Plaster ----
    plaster = wall_properties.get('plaster', 'None')
    net_plaster_area = 0.0
    if plaster == 'One Side':
        net_plaster_area = total_net_area
    elif plaster == 'Both Sides':
        net_plaster_area = total_net_area * 2
    plaster_volume = net_plaster_area * PLASTER_THICKNESS * 1.33
    plaster_ratio = qs_settings.get('plaster_ratio', mortar_ratio)
    p_cement, p_sand = parse_mortar_ratio(plaster_ratio)
    p_total = p_cement + p_sand
    plaster_cement_volume = (p_cement / p_total) * plaster_volume
    plaster_sand_volume = (p_sand / p_total) * plaster_volume
    plaster_cement_bags = plaster_cement_volume / 0.035
    plaster_cement_kg = plaster_cement_bags * CEMENT_BAG_KG

    # ---- 4. Water ----
    water_ratio = parse_cement_water_ratio(qs_settings.get('cementWaterRatio', '0.5'))
    total_cement_kg = mortar_cement_kg + plaster_cement_kg
    total_water = total_cement_kg * water_ratio

    # ---- 5. Material prices ----
    cement_price = get_material_price('Cement', user_region, material_base_prices,
                                      user_material_prices, regional_multipliers)
    sand_price = get_material_price('Sand', user_region, material_base_prices,
                                    user_material_prices, regional_multipliers)
    water_price = get_material_price('Water', user_region, material_base_prices,
                                     user_material_prices, regional_multipliers)

    net_mortar_cost = mortar_cement_bags * cement_price + mortar_sand_volume * sand_price
    net_plaster_cost = plaster_cement_bags * cement_price + plaster_sand_volume * sand_price
    client_provides_water = qs_settings.get('clientProvidesWater', False)
    net_water_cost = 0.0 if client_provides_water else (total_water / 1000) * water_price

    # ---- 6. Wastage ----
    wastage_masonry = float(qs_settings.get('wastageMasonry', 0)) / 100.0
    wastage_water = float(qs_settings.get('wastageWater', 0)) / 100.0
    gross_blocks = math.ceil(net_blocks * (1 + wastage_masonry))
    gross_mortar_cement_bags = mortar_cement_bags * (1 + wastage_masonry)
    gross_mortar_sand = mortar_sand_volume * (1 + wastage_masonry)
    gross_plaster_cement_bags = plaster_cement_bags * (1 + wastage_masonry)
    gross_plaster_sand = plaster_sand_volume * (1 + wastage_masonry)
    gross_water = total_water * (1 + wastage_water)

    gross_mortar_cost = gross_mortar_cement_bags * cement_price + gross_mortar_sand * sand_price
    gross_plaster_cost = gross_plaster_cement_bags * cement_price + gross_plaster_sand * sand_price
    gross_water_cost = 0.0 if client_provides_water else (gross_water / 1000) * water_price

    # ---- 7. Openings (doors & windows) cost ----
    total_openings_cost = 0.0
    doors_count = 0
    windows_count = 0
    door_frames_count = 0
    window_frames_count = 0
    net_doors_cost = 0.0
    net_door_frames_cost = 0.0
    net_windows_cost = 0.0
    net_window_frames_cost = 0.0
    total_door_width = 0.0
    total_window_width = 0.0

    net_door_architrave_cost = 0.0
    net_door_architrave_qty = 0.0
    net_window_architrave_cost = 0.0
    net_window_architrave_qty = 0.0
    net_door_quarter_round_cost = 0.0
    net_door_quarter_round_qty = 0.0
    net_door_ironmong_cost = 0.0
    net_door_ironmong_qty = 0
    net_door_transom_cost = 0.0
    net_door_transom_qty = 0
    net_window_glass_area = 0.0
    net_window_putty_length = 0.0
    net_window_glass_cost = 0.0
    net_window_putty_cost = 0.0
    net_transom_glass_area = 0.0
    net_transom_putty_length = 0.0
    net_transom_glass_cost = 0.0
    net_transom_putty_cost = 0.0

    # Helper to resolve price (override or fallback)
    def resolve_price(override: Optional[float], fallback: float) -> float:
        if override is not None and isinstance(override, (int, float)) and override > 0:
            return float(override)
        return fallback

    for section in wall_sections or []:
        for door in section.get('doors', []):
            count = int(door.get('count', 1))
            doors_count += count
            door_frames_count += count

            # Width for lintel
            if door.get('sizeType') == 'standard':
                w, _ = parse_dimensions(door.get('standardSize', ''))
                door_width = w
            else:
                try:
                    door_width = float(door.get('custom', {}).get('width', 0))
                except (ValueError, TypeError):
                    door_width = 0.0
            total_door_width += door_width * count

            # Door leaf price
            custom_price = door.get('custom', {}).get('price') or door.get('price')
            if custom_price and float(custom_price) > 0:
                door_price = float(custom_price)
            else:
                door_price = get_material_price('Doors', user_region, material_base_prices,
                                                user_material_prices, regional_multipliers,
                                                specific_type=door.get('type'))
                # If door_price is still 0, maybe it's a dict with standardSize key
                if isinstance(door_price, dict):
                    door_price = door_price.get(door.get('standardSize', ''), 0.0)
            door_cost = door_price * count
            net_doors_cost += door_cost
            total_openings_cost += door_cost

            # Frame price
            frame = door.get('frame', {})
            frame_custom = frame.get('custom', {}).get('price') or frame.get('price')
            if frame_custom and float(frame_custom) > 0:
                frame_price = float(frame_custom)
            else:
                frame_price = get_material_price('Door Frames', user_region, material_base_prices,
                                                 user_material_prices, regional_multipliers,
                                                 specific_type=frame.get('type'))
                if isinstance(frame_price, dict):
                    frame_price = frame_price.get(door.get('standardSize', ''), 0.0)
            frame_cost = frame_price * count
            net_door_frames_cost += frame_cost
            total_openings_cost += frame_cost

            # Architrave (only if not steel/aluminium)
            is_door_accessible = door.get('type') not in ('Steel', 'Aluminium')
            if is_door_accessible and door.get('architrave', {}).get('enabled') != False:
                arch = door.get('architrave', {})
                qty = float(arch.get('quantity', 0)) * count
                if qty > 0:
                    price = resolve_price(arch.get('price'),
                                          get_fastener_price('architrave', arch.get('selected'),
                                                             user_region, material_base_prices,
                                                             user_material_prices, regional_multipliers))
                    arch_cost = qty * price
                    net_door_architrave_cost += arch_cost
                    net_door_architrave_qty += qty
                    total_openings_cost += arch_cost

            # Quarter round
            if is_door_accessible and door.get('quarterRound', {}).get('enabled') != False:
                qr = door.get('quarterRound', {})
                qty = float(qr.get('quantity', 0)) * count
                if qty > 0:
                    price = resolve_price(qr.get('price'),
                                          get_fastener_price('quarterRound', qr.get('selected'),
                                                             user_region, material_base_prices,
                                                             user_material_prices, regional_multipliers))
                    qr_cost = qty * price
                    net_door_quarter_round_cost += qr_cost
                    net_door_quarter_round_qty += qty
                    total_openings_cost += qr_cost

            # Ironmongery
            if is_door_accessible and door.get('ironmongery'):
                iron = door['ironmongery']
                # Hinges
                hinges = iron.get('hinges', {})
                if hinges.get('enabled') != False and hinges.get('quantity', 0) > 0:
                    qty = float(hinges.get('quantity', 0)) * count
                    price = resolve_price(hinges.get('price'),
                                          get_ironmongery_price('hinges', hinges.get('selected'),
                                                                user_region, material_base_prices,
                                                                user_material_prices, regional_multipliers))
                    cost = qty * price
                    net_door_ironmong_cost += cost
                    net_door_ironmong_qty += count  # TS counts sets per door
                    total_openings_cost += cost
                # Locks
                locks = iron.get('locks', {})
                if locks.get('enabled') != False and locks.get('quantity', 0) > 0:
                    qty = float(locks.get('quantity', 0)) * count
                    price = resolve_price(locks.get('price'),
                                          get_ironmongery_price('locks', locks.get('selected'),
                                                                user_region, material_base_prices,
                                                                user_material_prices, regional_multipliers))
                    cost = qty * price
                    net_door_ironmong_cost += cost
                    net_door_ironmong_qty += count
                    total_openings_cost += cost
                # Handles
                handles = iron.get('handles', {})
                if handles.get('enabled') != False and handles.get('quantity', 0) > 0:
                    qty = float(handles.get('quantity', 0)) * count
                    price = resolve_price(handles.get('price'),
                                          get_ironmongery_price('handles', handles.get('selected'),
                                                                user_region, material_base_prices,
                                                                user_material_prices, regional_multipliers))
                    cost = qty * price
                    net_door_ironmong_cost += cost
                    net_door_ironmong_qty += count
                    total_openings_cost += cost
                # Bolts
                bolts = iron.get('bolts', {})
                if bolts.get('enabled') != False and bolts.get('quantity', 0) > 0:
                    qty = float(bolts.get('quantity', 0)) * count
                    price = resolve_price(bolts.get('price'),
                                          get_ironmongery_price('bolts', bolts.get('selected'),
                                                                user_region, material_base_prices,
                                                                user_material_prices, regional_multipliers))
                    cost = qty * price
                    net_door_ironmong_cost += cost
                    net_door_ironmong_qty += count
                    total_openings_cost += cost
                # Closers
                closers = iron.get('closers', {})
                if closers.get('enabled') != False and closers.get('quantity', 0) > 0:
                    qty = float(closers.get('quantity', 0)) * count
                    price = resolve_price(closers.get('price'),
                                          get_ironmongery_price('closers', closers.get('selected'),
                                                                user_region, material_base_prices,
                                                                user_material_prices, regional_multipliers))
                    cost = qty * price
                    net_door_ironmong_cost += cost
                    net_door_ironmong_qty += count
                    total_openings_cost += cost

            # Transom
            if is_door_accessible and door.get('transom', {}).get('enabled') != False:
                transom = door.get('transom', {})
                qty = float(transom.get('quantity', 0)) * count
                if qty > 0:
                    if transom.get('price'):
                        transom_cost = qty * float(transom['price'])
                        net_door_transom_cost += transom_cost
                        net_door_transom_qty += int(qty)
                        total_openings_cost += transom_cost
                    # Glazing inside transom
                    glazing = transom.get('glazing', {})
                    if glazing.get('included') and glazing.get('glassAreaM2', 0) > 0:
                        glass_area = float(glazing['glassAreaM2']) * qty
                        net_transom_glass_area += glass_area
                        glass_price = resolve_price(glazing.get('glassPricePerM2'),
                                                    get_glass_price_per_m2('Clear', user_region,
                                                                           material_base_prices,
                                                                           user_material_prices,
                                                                           regional_multipliers))
                        glass_cost = glass_area * glass_price
                        net_transom_glass_cost += glass_cost
                        total_openings_cost += glass_cost

        for window in section.get('windows', []):
            count = int(window.get('count', 1))
            windows_count += count
            window_frames_count += count

            # Width for lintel
            if window.get('sizeType') == 'standard':
                w, _ = parse_dimensions(window.get('standardSize', ''))
                window_width = w
            else:
                try:
                    window_width = float(window.get('custom', {}).get('width', 0))
                except (ValueError, TypeError):
                    window_width = 0.0
            total_window_width += window_width * count

            # Window leaf price
            custom_price = window.get('custom', {}).get('price') or window.get('price')
            if custom_price and float(custom_price) > 0:
                window_price = float(custom_price)
            else:
                window_price = get_material_price('Windows', user_region, material_base_prices,
                                                  user_material_prices, regional_multipliers,
                                                  specific_type=window.get('type'))
                if isinstance(window_price, dict):
                    window_price = window_price.get(window.get('standardSize', ''), 0.0)
            window_cost = window_price * count
            net_windows_cost += window_cost
            total_openings_cost += window_cost

            # Frame price
            frame = window.get('frame', {})
            frame_custom = frame.get('custom', {}).get('price') or frame.get('price')
            if frame_custom and float(frame_custom) > 0:
                frame_price = float(frame_custom)
            else:
                frame_price = get_material_price('Window Frames', user_region, material_base_prices,
                                                 user_material_prices, regional_multipliers,
                                                 specific_type=frame.get('type'))
                if isinstance(frame_price, dict):
                    frame_price = frame_price.get(window.get('standardSize', ''), 0.0)
            frame_cost = frame_price * count
            net_window_frames_cost += frame_cost
            total_openings_cost += frame_cost

            # Glass
            glazing = window.get('glazing', {})
            glass = glazing.get('glass', {})
            glass_qty = int(glass.get('quantity', 1))
            # Area of one pane
            if window.get('sizeType') == 'standard':
                w, h = parse_dimensions(window.get('standardSize', ''))
                pane_area = w * h
            else:
                try:
                    h = float(window.get('custom', {}).get('height', 0))
                    w = float(window.get('custom', {}).get('width', 0))
                    pane_area = h * w
                except (ValueError, TypeError):
                    pane_area = 0.0
            total_glass_area = pane_area * glass_qty * count
            if total_glass_area > 0:
                net_window_glass_area += total_glass_area
                glass_price = resolve_price(glass.get('pricePerM2'),
                                            get_glass_price_per_m2(glass.get('type') or window.get('glassType', 'Clear'),
                                                                   user_region, material_base_prices,
                                                                   user_material_prices, regional_multipliers))
                glass_cost = total_glass_area * glass_price
                net_window_glass_cost += glass_cost
                total_openings_cost += glass_cost

            # Putty
            putty = glazing.get('putty', {})
            putty_qty = float(putty.get('quantity', 0)) * count
            if putty_qty > 0:
                net_window_putty_length += putty_qty
                putty_price = resolve_price(putty.get('price'),
                                            get_putty_price_per_m(user_region, material_base_prices,
                                                                  user_material_prices, regional_multipliers))
                putty_cost = putty_qty * putty_price
                net_window_putty_cost += putty_cost
                total_openings_cost += putty_cost

    # ---- 8. Professional elements ----
    professional_cost = 0.0

    # Lintels
    if qs_settings.get('includesLintels', False):
        opening_overflow = 0.3
        total_lintel_length = (total_door_width + total_window_width +
                               doors_count * opening_overflow + windows_count * opening_overflow)
        lintel_width = float(qs_settings.get('lintelWidth', 0.2))
        lintel_depth = float(qs_settings.get('lintelDepth', 0.15))
        lintel_concrete = total_lintel_length * lintel_width * lintel_depth
        lintel_materials = calculate_concrete_materials(
            lintel_concrete,
            qs_settings.get('concreteMixRatio', '1:2:4'),
            float(qs_settings.get('concreteWaterCementRatio', 0.5))
        )
        lintel_cost = lintel_materials.cement_bags * cement_price + lintel_materials.sand * sand_price
        lintel_rebar_size_str = qs_settings.get('lintelRebarSize', 'D10')
        lintel_rebar_size = RebarSize(lintel_rebar_size_str) if lintel_rebar_size_str in RebarSize.__members__ else RebarSize.D10
        lintel_rebar_weight = get_rebar_weight(total_lintel_length * 4, lintel_rebar_size)
        lintel_rebar_price = get_material_price('Rebar', user_region, material_base_prices,
                                                user_material_prices, regional_multipliers,
                                                specific_type=lintel_rebar_size.value)
        lintel_rebar_cost = lintel_rebar_weight * lintel_rebar_price
        professional_cost += lintel_cost + lintel_rebar_cost
        totals.net_lintels_cost = math.ceil(lintel_cost)
        totals.gross_lintels_cost = math.ceil(lintel_cost * (1 + wastage_masonry))
        totals.net_lintel_rebar = lintel_rebar_weight
        totals.gross_lintel_rebar = lintel_rebar_weight
        totals.net_lintel_rebar_cost = math.ceil(lintel_rebar_cost)
        totals.gross_lintel_rebar_cost = math.ceil(lintel_rebar_cost * (1 + wastage_masonry))
        totals.net_lintel_concrete = lintel_concrete
        totals.gross_lintel_concrete = lintel_concrete * (1 + wastage_masonry)

    # Ring beams
    if qs_settings.get('includesRingBeams', False):
        ring_beam_perimeter = dimensions.external_wall_perimeter + dimensions.internal_wall_perimeter
        ring_beam_width = float(qs_settings.get('ringBeamWidth', qs_settings.get('lintelWidth', 0.2)))
        ring_beam_depth = float(qs_settings.get('ringBeamDepth', qs_settings.get('lintelDepth', 0.15)))
        ring_beam_concrete = ring_beam_perimeter * ring_beam_width * ring_beam_depth
        ring_beam_materials = calculate_concrete_materials(
            ring_beam_concrete,
            qs_settings.get('concreteMixRatio', '1:2:4'),
            float(qs_settings.get('concreteWaterCementRatio', 0.5))
        )
        ring_beam_cost = ring_beam_materials.cement_bags * cement_price + ring_beam_materials.sand * sand_price

        ring_beam_main_bars_count = int(qs_settings.get('ringBeamMainBarsCount', 8))
        ring_beam_rebar_size_str = qs_settings.get('ringBeamRebarSize', 'D10')
        ring_beam_rebar_size = RebarSize(ring_beam_rebar_size_str) if ring_beam_rebar_size_str in RebarSize.__members__ else RebarSize.D10
        dev_length_factor = int(qs_settings.get('developmentLengthFactor', 40))
        lap_length_factor = int(qs_settings.get('lapLengthFactor', 50))
        diameter_m = REBAR_PROPERTIES.get(ring_beam_rebar_size, {}).get('diameterMm', 10) / 1000.0
        development_length = dev_length_factor * diameter_m
        lap_length = lap_length_factor * diameter_m

        circumference = ring_beam_perimeter
        main_bar_length = circumference + development_length
        standard_bar_length = 12.0
        effective_bar_length = standard_bar_length - lap_length
        main_bars_needed = math.ceil(main_bar_length / effective_bar_length)
        total_main_bar_length = main_bars_needed * standard_bar_length
        ring_beam_main_rebar_weight = get_rebar_weight(ring_beam_main_bars_count * total_main_bar_length,
                                                       ring_beam_rebar_size)

        stirrup_spacing_m = float(qs_settings.get('ringBeamStirrupSpacing', 200)) / 1000.0
        num_stirrups = math.ceil(circumference / stirrup_spacing_m)
        stirrup_size_str = qs_settings.get('ringBeamStirrupSize', 'D8')
        stirrup_size = RebarSize(stirrup_size_str) if stirrup_size_str in RebarSize.__members__ else RebarSize.D8
        stirrup_diameter_m = REBAR_PROPERTIES.get(stirrup_size, {}).get('diameterMm', 8) / 1000.0
        stirrup_bend_deduction = 2 * stirrup_diameter_m
        stirrup_length = 2 * (ring_beam_width + ring_beam_depth) - stirrup_bend_deduction
        ring_beam_stirrup_rebar_weight = get_rebar_weight(num_stirrups * stirrup_length, stirrup_size)

        total_ring_beam_rebar_weight = ring_beam_main_rebar_weight + ring_beam_stirrup_rebar_weight
        ring_beam_rebar_price = get_material_price('Rebar', user_region, material_base_prices,
                                                   user_material_prices, regional_multipliers,
                                                   specific_type=ring_beam_rebar_size.value)
        ring_beam_rebar_cost = total_ring_beam_rebar_weight * ring_beam_rebar_price
        professional_cost += ring_beam_cost + ring_beam_rebar_cost

        totals.net_ring_beams_cost = math.ceil(ring_beam_cost)
        totals.gross_ring_beams_cost = math.ceil(ring_beam_cost * (1 + wastage_masonry))
        totals.net_ring_beam_rebar = total_ring_beam_rebar_weight
        totals.gross_ring_beam_rebar = total_ring_beam_rebar_weight
        totals.net_ring_beam_rebar_cost = math.ceil(ring_beam_rebar_cost)
        totals.gross_ring_beam_rebar_cost = math.ceil(ring_beam_rebar_cost * (1 + wastage_masonry))
        totals.net_ring_beam_concrete = ring_beam_concrete
        totals.gross_ring_beam_concrete = ring_beam_concrete * (1 + wastage_masonry)

    # Wall reinforcement
    if qs_settings.get('includesReinforcement', False):
        perimeter = dimensions.external_wall_perimeter + dimensions.internal_wall_perimeter
        height = max(dimensions.external_wall_height, dimensions.internal_wall_height)
        courses = math.ceil(height / 0.2)
        reinforcement_spacing = float(qs_settings.get('reinforcementSpacing', 3))
        bed_joint_length = perimeter * math.ceil(courses / reinforcement_spacing)

        vertical_spacing = float(qs_settings.get('verticalReinforcementSpacing', 1))
        vertical_bars = math.ceil(perimeter / vertical_spacing)
        vertical_length = vertical_bars * height

        bed_joint_size_str = qs_settings.get('bedJointRebarSize', 'D6')
        bed_joint_size = RebarSize(bed_joint_size_str) if bed_joint_size_str in RebarSize.__members__ else RebarSize.D6
        vertical_size_str = qs_settings.get('verticalRebarSize', 'D6')
        vertical_size = RebarSize(vertical_size_str) if vertical_size_str in RebarSize.__members__ else RebarSize.D6

        bed_joint_weight = get_rebar_weight(bed_joint_length, bed_joint_size)
        vertical_weight = get_rebar_weight(vertical_length, vertical_size)
        total_rebar_weight = bed_joint_weight + vertical_weight

        rebar_price_bed = get_material_price('Rebar', user_region, material_base_prices,
                                             user_material_prices, regional_multipliers,
                                             specific_type=bed_joint_size.value)
        rebar_price_vert = get_material_price('Rebar', user_region, material_base_prices,
                                              user_material_prices, regional_multipliers,
                                              specific_type=vertical_size.value)
        rebar_cost = bed_joint_weight * rebar_price_bed + vertical_weight * rebar_price_vert
        professional_cost += rebar_cost

        totals.net_wall_rebar = total_rebar_weight
        totals.gross_wall_rebar = total_rebar_weight
        totals.net_wall_rebar_cost = math.ceil(rebar_cost)
        totals.gross_wall_rebar_cost = math.ceil(rebar_cost * (1 + wastage_masonry))

    # DPC
    if qs_settings.get('includesDPC', False):
        dpc_area = dimensions.external_wall_perimeter
        dpc_price = get_material_price('DPC', user_region, material_base_prices,
                                       user_material_prices, regional_multipliers,
                                       specific_type=qs_settings.get('dpcType', 'Polyethylene'))
        dpc_cost = dpc_area * dpc_price
        professional_cost += dpc_cost
        totals.net_dpc_area = dpc_area
        totals.gross_dpc_area = dpc_area
        totals.net_dpc_cost = math.ceil(dpc_cost)
        totals.gross_dpc_cost = math.ceil(dpc_cost * (1 + wastage_masonry))

    # Movement joints
    if qs_settings.get('includesMovementJoints', False):
        perimeter = dimensions.external_wall_perimeter + dimensions.internal_wall_perimeter
        joint_spacing = float(qs_settings.get('movementJointSpacing', 5))
        joints = math.ceil(perimeter / joint_spacing)
        sealant_price = get_material_price('Sealant', user_region, material_base_prices,
                                           user_material_prices, regional_multipliers,
                                           specific_type='Polyurethane')
        # TS uses "600 ml sausage" price; fallback to any numeric
        if isinstance(sealant_price, dict):
            sealant_price = sealant_price.get('600 ml sausage', 0.0)
        sealant_volume = joints * 0.01
        sealant_cost = sealant_volume * float(sealant_price)
        professional_cost += sealant_cost
        totals.net_movement_joints = joints
        totals.gross_movement_joints = joints
        totals.net_movement_joints_cost = math.ceil(sealant_cost)
        totals.gross_movement_joints_cost = math.ceil(sealant_cost * (1 + wastage_masonry))

    # Scaffolding
    if qs_settings.get('includesScaffolding', False):
        scaffolding_area = total_gross_area
        daily_rate = float(qs_settings.get('scaffoldingDailyRate', 100))
        scaffolding_cost = (scaffolding_area * daily_rate * 7) / 100.0
        professional_cost += scaffolding_cost
        totals.net_scaffolding_area = scaffolding_area
        totals.gross_scaffolding_area = scaffolding_area
        totals.net_scaffolding_cost = math.ceil(scaffolding_cost)
        totals.gross_scaffolding_cost = math.ceil(scaffolding_cost * (1 + wastage_masonry))

    # Waste removal
    if qs_settings.get('includesWasteRemoval', False):
        # Average thickness from brick calcs
        thickness = 0.2
        if brick_calcs:
            thickness = sum(calc.thickness for calc in brick_calcs) / len(brick_calcs)
        waste_volume = total_gross_area * 0.05 * thickness
        removal_rate = float(qs_settings.get('wasteRemovalRate', 500))
        waste_cost = waste_volume * removal_rate
        professional_cost += waste_cost
        totals.net_waste_volume = waste_volume
        totals.gross_waste_volume = waste_volume
        totals.net_waste_removal_cost = math.ceil(waste_cost)
        totals.gross_waste_removal_cost = math.ceil(waste_cost * (1 + wastage_masonry))

    # Hoop iron (always calculated when reinforcement is included? TS does it unconditionally? Actually TS computes hoop iron separately.
    # We'll replicate: hoop iron is computed and added to totals, but not added to professional_cost? In TS it's added to quote.hoop_iron.
    # We'll compute and store in totals.
    hoop_iron_roll_weight = qs_settings.get('hoopIronRollWeight', '20kg')
    external_height = dimensions.external_wall_height
    external_perimeter = dimensions.external_wall_perimeter
    internal_perimeter = dimensions.internal_wall_perimeter
    num_courses = math.floor(external_height / 0.4) + 1
    total_hoop_length = num_courses * (external_perimeter + internal_perimeter)
    roll_length = 80.0 if hoop_iron_roll_weight == '25kg' else 65.0
    num_coils = math.ceil(total_hoop_length / roll_length)
    totals.hoop_iron_length = round(total_hoop_length, 2)
    totals.hoop_iron_coils = num_coils

    # ---- 9. Assemble totals ----
    totals.net_area = total_net_area
    totals.gross_area = total_gross_area
    totals.net_blocks = net_blocks
    totals.net_blocks_feet = net_blocks_feet
    totals.gross_blocks = gross_blocks
    totals.gross_blocks_feet = gross_blocks_feet
    totals.net_mortar = net_mortar_volume
    totals.net_plaster = net_plaster_area
    totals.net_cement = total_cement_kg
    totals.net_sand = mortar_sand_volume + plaster_sand_volume
    totals.net_water = total_water
    totals.gross_mortar = net_mortar_volume * (1 + wastage_masonry)
    totals.gross_plaster = net_plaster_area * (1 + wastage_masonry)
    totals.gross_cement = total_cement_kg * (1 + wastage_masonry)
    totals.gross_sand = (mortar_sand_volume + plaster_sand_volume) * (1 + wastage_masonry)
    totals.gross_water = gross_water
    totals.water_price = water_price

    totals.net_doors = doors_count
    totals.net_windows = windows_count
    totals.net_door_frames = door_frames_count
    totals.net_window_frames = window_frames_count
    totals.gross_doors = math.ceil(doors_count * (1 + wastage_masonry))
    totals.gross_windows = math.ceil(windows_count * (1 + wastage_masonry))
    totals.gross_door_frames = math.ceil(door_frames_count * (1 + wastage_masonry))
    totals.gross_window_frames = math.ceil(window_frames_count * (1 + wastage_masonry))

    totals.net_doors_cost = math.ceil(net_doors_cost)
    totals.net_door_frames_cost = math.ceil(net_door_frames_cost)
    totals.net_windows_cost = math.ceil(net_windows_cost)
    totals.net_window_frames_cost = math.ceil(net_window_frames_cost)
    totals.gross_doors_cost = math.ceil(net_doors_cost * (1 + wastage_masonry))
    totals.gross_door_frames_cost = math.ceil(net_door_frames_cost * (1 + wastage_masonry))
    totals.gross_windows_cost = math.ceil(net_windows_cost * (1 + wastage_masonry))
    totals.gross_window_frames_cost = math.ceil(net_window_frames_cost * (1 + wastage_masonry))

    totals.net_door_architrave_cost = math.ceil(net_door_architrave_cost)
    totals.gross_door_architrave_cost = math.ceil(net_door_architrave_cost * (1 + wastage_masonry))
    totals.net_door_architrave_qty = round(net_door_architrave_qty, 2)
    totals.gross_door_architrave_qty = get_linear_gross_quantity(net_door_architrave_qty, wastage_masonry*100)
    totals.net_door_quarter_round_cost = math.ceil(net_door_quarter_round_cost)
    totals.gross_door_quarter_round_cost = math.ceil(net_door_quarter_round_cost * (1 + wastage_masonry))
    totals.net_door_quarter_round_qty = round(net_door_quarter_round_qty, 2)
    totals.gross_door_quarter_round_qty = get_linear_gross_quantity(net_door_quarter_round_qty, wastage_masonry*100)
    totals.net_door_ironmong_cost = math.ceil(net_door_ironmong_cost)
    totals.gross_door_ironmong_cost = math.ceil(net_door_ironmong_cost * (1 + wastage_masonry))
    totals.net_door_ironmong_qty = net_door_ironmong_qty
    totals.gross_door_ironmong_qty = math.ceil(net_door_ironmong_qty * (1 + wastage_masonry))
    totals.net_door_transom_cost = math.ceil(net_door_transom_cost)
    totals.gross_door_transom_cost = math.ceil(net_door_transom_cost * (1 + wastage_masonry))
    totals.net_door_transom_qty = net_door_transom_qty
    totals.gross_door_transom_qty = math.ceil(net_door_transom_qty * (1 + wastage_masonry))

    totals.net_window_glass_area = round(net_window_glass_area, 2)
    totals.gross_window_glass_area = get_linear_gross_quantity(net_window_glass_area, wastage_masonry*100)
    totals.net_window_putty_length = round(net_window_putty_length, 2)
    totals.gross_window_putty_length = get_linear_gross_quantity(net_window_putty_length, wastage_masonry*100)
    totals.net_window_glass_cost = math.ceil(net_window_glass_cost)
    totals.gross_window_glass_cost = math.ceil(net_window_glass_cost * (1 + wastage_masonry))
    totals.net_window_putty_cost = math.ceil(net_window_putty_cost)
    totals.gross_window_putty_cost = math.ceil(net_window_putty_cost * (1 + wastage_masonry))

    totals.net_transom_glass_area = round(net_transom_glass_area, 2)
    totals.gross_transom_glass_area = get_linear_gross_quantity(net_transom_glass_area, wastage_masonry*100)
    totals.net_transom_putty_length = round(net_transom_putty_length, 2)
    totals.gross_transom_putty_length = get_linear_gross_quantity(net_transom_putty_length, wastage_masonry*100)
    totals.net_transom_glass_cost = math.ceil(net_transom_glass_cost)
    totals.gross_transom_glass_cost = math.ceil(net_transom_glass_cost * (1 + wastage_masonry))
    totals.net_transom_putty_cost = math.ceil(net_transom_putty_cost)
    totals.gross_transom_putty_cost = math.ceil(net_transom_putty_cost * (1 + wastage_masonry))

    totals.net_blocks_cost = net_blocks_cost
    totals.gross_blocks_cost = gross_blocks_cost
    totals.net_mortar_cost = net_mortar_cost
    totals.gross_mortar_cost = gross_mortar_cost
    totals.net_plaster_cost = net_plaster_cost
    totals.gross_plaster_cost = gross_plaster_cost
    totals.net_water_cost = net_water_cost
    totals.gross_water_cost = gross_water_cost
    totals.net_openings_cost = total_openings_cost
    totals.gross_openings_cost = total_openings_cost * (1 + wastage_masonry)

    totals.net_total_cost = net_blocks_cost + net_mortar_cost + net_plaster_cost + total_openings_cost + net_water_cost + professional_cost
    totals.gross_total_cost = gross_blocks_cost + gross_mortar_cost + gross_plaster_cost + (total_openings_cost * (1 + wastage_masonry)) + gross_water_cost + professional_cost
    totals.professional_elements_total_cost = professional_cost

    return totals


# ============ BATCH WRAPPER ============

def calculate_masonry_batch(
    wall_dimensions: Dict[str, float],
    wall_sections: List[Dict[str, Any]],
    wall_properties: Dict[str, str],
    qs_settings: Dict[str, Any],
    material_base_prices: List[Dict[str, Any]],
    user_material_prices: List[Dict[str, Any]],
    regional_multipliers: List[Dict[str, Any]],
    user_region: str,
    block_types: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """
    Batch wrapper that accepts dictionaries and returns a dict with results and success flag.
    """
    try:
        dims = Dimensions(
            external_wall_perimeter=float(wall_dimensions.get('externalWallPerimiter', 0)),
            internal_wall_perimeter=float(wall_dimensions.get('internalWallPerimiter', 0)),
            external_wall_height=float(wall_dimensions.get('externalWallHeight', 0)),
            internal_wall_height=float(wall_dimensions.get('internalWallHeight', 0)),
            length=float(wall_dimensions.get('length', 0)),
            width=float(wall_dimensions.get('width', 0))
        )
        totals = calculate_masonry(
            dimensions=dims,
            wall_sections=wall_sections,
            wall_properties=wall_properties,
            qs_settings=qs_settings,
            material_base_prices=material_base_prices,
            user_material_prices=user_material_prices,
            regional_multipliers=regional_multipliers,
            user_region=user_region,
            block_types=block_types
        )
        # Convert dataclass to dict and map snake_case keys to camelCase to match frontend
        def _to_camel(s: str) -> str:
            parts = s.split('_')
            if not parts:
                return s
            return parts[0] + ''.join(p.capitalize() for p in parts[1:])

        def _convert_keys(obj: Any):
            if isinstance(obj, dict):
                return { _to_camel(k): _convert_keys(v) for k, v in obj.items() }
            if isinstance(obj, list):
                return [ _convert_keys(i) for i in obj ]
            return obj

        result_dict = {k: v for k, v in totals.__dict__.items()}
        camel = _convert_keys(result_dict)
        return {'results': camel, 'success': True, 'message': 'Calculation successful'}
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {'results': None, 'success': False, 'message': str(e)}