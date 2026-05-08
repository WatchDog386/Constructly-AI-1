# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import math
from typing import Dict, Any, List, Optional, Tuple


# Constants
CEMENT_DENSITY = 1440
SAND_DENSITY = 1600
STONE_DENSITY = 1500
CEMENT_BAG_KG = 50
CEMENT_BAG_VOLUME_M3 = 0.035
METERS_TO_FEET = 3.28084

STANDARD_MIXES = {
    "1:2:4": {"cement": 1, "sand": 2, "stone": 4},
    "1:1.5:3": {"cement": 1, "sand": 1.5, "stone": 3},
    "1:3:6": {"cement": 1, "sand": 3, "stone": 6},
    "1:4:8": {"cement": 1, "sand": 4, "stone": 8},
}

MORTAR_DRY_VOLUME_FACTOR = 1.3
STANDARD_BLOCK_SIZE = {"length": 0.4, "height": 0.2, "thickness": 0.2}
BRICK_SIZE = {"length": 0.225, "height": 0.075, "thickness": 0.1125}


def parse_mortar_ratio(ratio: str) -> Dict[str, float]:
    """Parse mortar ratio string into cement and sand components"""
    if not ratio:
        return {"cement": 1, "sand": 4}
    try:
        parts = [float(part.strip()) for part in ratio.split(":")]
        if len(parts) == 2 and all(p > 0 for p in parts):
            return {"cement": parts[0], "sand": parts[1]}
    except (ValueError, AttributeError):
        pass
    return {"cement": 1, "sand": 4}


def parse_mix(mix: Optional[str]) -> Dict[str, float]:
    """Parse concrete mix ratio"""
    if not mix or mix not in STANDARD_MIXES:
        return STANDARD_MIXES["1:2:4"]
    return STANDARD_MIXES[mix]


def parse_cement_water_ratio(ratio: str) -> float:
    """Parse cement water ratio"""
    try:
        parsed = float(ratio)
        return parsed if parsed > 0 else 0.5
    except (ValueError, TypeError):
        return 0.5


def calculate_concrete_materials(
    volume_m3: float, mix: str, settings
) -> Dict[str, float]:
    """Calculate concrete materials for given volume and mix ratio"""
    mix_ratio = parse_mix(mix)
    total_parts = mix_ratio["cement"] + mix_ratio["sand"] + mix_ratio["stone"]
    
    cement_volume_m3 = (mix_ratio["cement"] / total_parts) * volume_m3
    sand_volume_m3 = (mix_ratio["sand"] / total_parts) * volume_m3
    stone_volume_m3 = (mix_ratio["stone"] / total_parts) * volume_m3
    
    cement_bags = cement_volume_m3 / CEMENT_BAG_VOLUME_M3
    sand_m3 = sand_volume_m3
    stone_m3 = stone_volume_m3
    
    cement_mass = cement_volume_m3 * CEMENT_DENSITY
    sand_mass = sand_volume_m3 * SAND_DENSITY
    stone_mass = stone_volume_m3 * STONE_DENSITY
    
    return {
        "cementBags": cement_bags,
        "sandM3": sand_m3,
        "stoneM3": stone_m3,
        "cementMass": cement_mass,
        "sandMass": sand_mass,
        "stoneMass": stone_mass,
    }


def calculate_water_requirements(
    cement_mass: float,
    cement_water_ratio: str,
    settings,
    sand_mass: float,
    stone_mass: float,
    surface_area_m2: float,
    total_concrete_volume: float,
) -> Dict[str, float]:
    """Calculate water requirements for concrete"""
    ratio = parse_cement_water_ratio(cement_water_ratio)
    
    hydration_water = cement_mass * ratio
    water_in_sand = sand_mass * (settings.aggregateMoistureContentPercent / 100)
    water_in_stone = stone_mass * (settings.aggregateMoistureContentPercent / 100)
    water_absorbed_by_sand = sand_mass * (settings.aggregateAbsorptionPercent / 100)
    water_absorbed_by_stone = stone_mass * (settings.aggregateAbsorptionPercent / 100)
    
    total_water_in_aggregate = water_in_sand + water_in_stone
    total_water_absorbed = water_absorbed_by_sand + water_absorbed_by_stone
    water_aggregate_adjustment = total_water_in_aggregate - total_water_absorbed
    
    water_mixing_l = max(0, hydration_water - water_aggregate_adjustment)
    water_curing_l = (
        surface_area_m2 
        * settings.curingWaterRateLM2PerDay 
        * settings.curingDays
    )
    water_other_l = total_concrete_volume * settings.otherSiteWaterAllowanceLM3
    total_water_l = water_mixing_l + water_curing_l + water_other_l
    
    return {
        "waterMixingL": water_mixing_l,
        "waterCuringL": water_curing_l,
        "waterOtherL": water_other_l,
        "waterAggregateAdjustmentL": water_aggregate_adjustment,
        "totalWaterL": total_water_l,
    }


def calculate_masonry_quantities(
    wall_length: float,
    wall_height: float,
    wall_thickness: float,
    block_dimensions: str,
    settings,
) -> Dict[str, float]:
    """Calculate masonry quantities for walls"""
    try:
        dims = [float(x) for x in block_dimensions.split("x")]
        b_l, b_h, b_t = dims[0], dims[1], dims[2]
    except (ValueError, IndexError):
        b_l, b_h, b_t = 0.4, 0.4, 0.2
    
    joint = settings.mortarJointThicknessM
    blocks_length = math.ceil(wall_length / (b_l + joint))
    blocks_height = math.ceil(wall_height / (b_h + joint))
    blocks_thickness = math.ceil(wall_thickness / b_t)
    
    total_blocks = blocks_length * blocks_height * blocks_thickness
    
    horizontal_joint_volume = (
        wall_length * wall_thickness * joint * blocks_height
    )
    vertical_joint_volume = wall_height * wall_thickness * joint * blocks_length
    mortar_volume = horizontal_joint_volume + vertical_joint_volume
    
    return {"blocks": total_blocks, "mortarVolume": mortar_volume}


def calculate_stepped_foundation_volume(
    steps: List[Dict[str, str]], num: int
) -> float:
    """Calculate volume of stepped foundation"""
    total = 0.0
    for step in steps:
        length = float(step.get("length", 0) or 0)
        width = float(step.get("width", 0) or 0)
        depth = float(step.get("depth", 0) or 0)
        total += length * width * depth * num
    return total


def calculate_septic_tank_quantities(details: Dict[str, Any]) -> Dict[str, float]:
    """Calculate septic tank concrete and surface area"""
    capacity = float(details.get("capacity", 0) or 0)
    wall_thickness = float(details.get("wallThickness", 0.2) or 0.2)
    base_thickness = float(details.get("baseThickness", 0.25) or 0.25)
    depth = float(details.get("depth", 1.5) or 1.5)
    
    width = capacity / (2 * depth) ** (1/3)
    length = 2 * width
    
    wall_volume = 2 * (length + width) * depth * wall_thickness
    base_volume = length * width * base_thickness
    cover_volume = (
        length * width * 0.15 
        if details.get("coverType") == "slab" 
        else 0
    )
    total_volume = wall_volume + base_volume + cover_volume
    surface_area = 2 * (length + width) * depth + length * width
    
    return {
        "wallVolume": wall_volume,
        "baseVolume": base_volume,
        "coverVolume": cover_volume,
        "totalVolume": total_volume,
        "surfaceArea": surface_area,
    }


def calculate_underground_tank_quantities(
    details: Dict[str, Any],
) -> Dict[str, float]:
    """Calculate underground tank concrete and surface area"""
    capacity = float(details.get("capacity", 0) or 0)
    wall_thickness = float(details.get("wallThickness", 0.2) or 0.2)
    base_thickness = float(details.get("baseThickness", 0.25) or 0.25)
    
    side = capacity ** (1/3)
    wall_volume = 4 * side * side * wall_thickness
    base_volume = side * side * base_thickness
    cover_volume = side * side * 0.15 if details.get("coverType") == "slab" else 0
    total_volume = wall_volume + base_volume + cover_volume
    surface_area = 4 * side * side + side * side
    
    return {
        "wallVolume": wall_volume,
        "baseVolume": base_volume,
        "coverVolume": cover_volume,
        "totalVolume": total_volume,
        "surfaceArea": surface_area,
    }


def calculate_soak_pit_quantities(details: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate soak pit concrete and surface area"""
    diameter = float(details.get("diameter", 0) or 0)
    depth = float(details.get("depth", 0) or 0)
    wall_thickness = float(details.get("wallThickness", 0.15) or 0.15)
    base_thickness = float(details.get("baseThickness", 0.2) or 0.2)
    gravel_depth = float(details.get("gravelDepth", 0.3) or 0.3)
    
    radius = diameter / 2
    inner_radius = radius - wall_thickness
    
    wall_volume = (
        math.pi * (radius * radius - inner_radius * inner_radius) * depth
    )
    base_volume = math.pi * radius * radius * base_thickness
    cover_volume = (
        0 if details.get("liningType") == "precast" 
        else math.pi * radius * radius * 0.15
    )
    total_volume = wall_volume + base_volume + cover_volume
    surface_area = 2 * math.pi * radius * depth + math.pi * radius * radius
    
    result = {
        "wallVolume": wall_volume,
        "baseVolume": base_volume,
        "coverVolume": cover_volume,
        "totalVolume": total_volume,
        "surfaceArea": surface_area,
    }
    
    if details.get("includesGravel"):
        result["gravelVolume"] = math.pi * inner_radius * inner_radius * gravel_depth
    
    return result


def calculate_soakaway_quantities(details: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate soakaway concrete and surface area"""
    length = float(details.get("length", 0) or 0)
    width = float(details.get("width", 0) or 0)
    depth = float(details.get("depth", 0) or 0)
    wall_thickness = float(details.get("wallThickness", 0.15) or 0.15)
    base_thickness = float(details.get("baseThickness", 0.2) or 0.2)
    gravel_depth = float(details.get("gravelDepth", 0.3) or 0.3)
    
    external_length = length
    external_width = width
    internal_length = length - 2 * wall_thickness
    internal_width = width - 2 * wall_thickness
    
    long_walls_volume = 2 * external_length * depth * wall_thickness
    short_walls_volume = (
        2 * (external_width - 2 * wall_thickness) * depth * wall_thickness
    )
    wall_volume = long_walls_volume + short_walls_volume
    base_volume = external_length * external_width * base_thickness
    total_volume = wall_volume + base_volume
    surface_area = (
        2 * (external_length + external_width) * depth 
        + external_length * external_width
    )
    
    result = {
        "wallVolume": wall_volume,
        "baseVolume": base_volume,
        "totalVolume": total_volume,
        "surfaceArea": surface_area,
    }
    
    if details.get("includesGravel"):
        result["gravelVolume"] = (
            internal_length * internal_width * gravel_depth
        )
    
    return result


def calculate_surface_area(
    element: str,
    length: float,
    width: float,
    height: float,
    num: int,
    staircase_details: Optional[Dict] = None,
) -> float:
    """Calculate surface area based on element type"""
    if element in ["slab", "raft-foundation", "paving"]:
        return length * width * num
    elif element == "beam":
        return (2 * (length * height) + length * width) * num
    elif element == "column":
        return 2 * (length + width) * height * num
    elif element in ["strip-footing", "pile-cap"]:
        return length * width * num
    elif element in ["septic-tank", "underground-tank", "water-tank", "swimming-pool"]:
        return 2 * (length + width) * height * num + length * width * num
    elif element == "staircase":
        tread_width = (staircase_details or {}).get("treadWidth", 0.3)
        riser_height = (staircase_details or {}).get("riserHeight", 0.15)
        steps = (staircase_details or {}).get("numberOfSteps", 10)
        return (tread_width + riser_height) * width * steps * num
    elif element == "ramp":
        return length * width * num
    elif element == "retaining-wall":
        return length * height * num * 2
    elif element == "culvert":
        return 2 * (length + width) * height * num + length * width * num
    elif element == "kerb":
        return (2 * height * length + width * length) * num
    elif element == "drainage-channel":
        return (length * height * 2 + length * width) * num
    elif element in ["manhole", "inspection-chamber"]:
        diameter = math.sqrt(length * width)
        circumference = math.pi * diameter
        return (circumference * height + length * width) * num
    elif element == "soak-pit":
        radius = length / 2
        return (
            2 * math.pi * radius * height + math.pi * radius * radius
        ) * num
    elif element == "soakaway":
        return 2 * (length + width) * height * num + length * width * num
    else:
        return length * width * num


def calculate_concrete(
    row: Dict[str, Any],
    materials: List[Dict[str, Any]],
    settings,
    quote: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Calculate concrete requirements for a single row"""
    length = float(row.get("length", 0) or 0)
    width = float(row.get("width", 0) or 0)
    height = float(row.get("height", 0) or 0)
    mix = row.get("mix", "1:2:4")
    element = row.get("element")
    number = int(row.get("number", 1) or 1)
    bed_depth = float(row.get("bedDepth", 0) or 0)
    aggregate_depth = float(row.get("aggregateDepth", 0) or 0)
    
    # Handle strip footing wall thickness
    if element == "strip-footing" and row.get("wallType"):
        wall_type = row.get("wallType")
        block_dimensions_map = {
            "Large Block": "0.2x0.2x0.2",
            "Standard Block": "0.15x0.2x0.15",
            "Small Block": "0.1x0.2x0.1",
        }
        
        walls = (quote or {}).get("wallSections", [])
        relevant_wall = next(
            (w for w in walls if w.get("type") == wall_type), None
        )
        
        if relevant_wall:
            block_type = relevant_wall.get("blockType", "Standard Block")
            block_dimensions = block_dimensions_map.get(
                block_type, "0.15x0.2x0.15"
            )
            try:
                dims = [float(d.strip()) for d in block_dimensions.split("x")]
                if len(dims) >= 3 and dims[2] > 0:
                    width = dims[2] * 3
            except (ValueError, IndexError):
                pass
    
    # Handle area selection mode
    effective_len = length
    effective_wid = width
    
    if (
        element != "slab"
        and row.get("areaSelectionMode") == "DIRECT_AREA"
        and row.get("area")
    ):
        direct_area = float(row.get("area") or 0)
        if direct_area > 0:
            if effective_wid > 0:
                effective_len = direct_area / effective_wid
            else:
                effective_len = math.sqrt(direct_area)
                effective_wid = effective_len
    
    # Calculate volume based on element type
    main_volume = 0.0
    surface_area_m2 = 0.0
    formwork_m2 = 0.0
    stepped_foundation_volume = 0.0
    gravel_volume = 0.0
    
    if element == "slab":
        slab_area = float(row.get("slabArea", 0) or 0) or (length * width)
        if row.get("verandahArea"):
            slab_area += float(row.get("verandahArea", 0) or 0)
        slab_area = max(0, slab_area)
        main_volume = slab_area * height * number
        surface_area_m2 = slab_area * number
        formwork_m2 = slab_area * number
    
    elif element == "raft-foundation":
        raft_area = float(row.get("slabArea", 0) or 0) or (length * width)
        raft_area = max(0, raft_area)
        main_volume = raft_area * height * number
        surface_area_m2 = raft_area * number
        formwork_m2 = raft_area * number
    
    elif element == "paving":
        paving_area = float(row.get("slabArea", 0) or 0) or (length * width)
        paving_area = max(0, paving_area)
        main_volume = paving_area * height * number
        surface_area_m2 = paving_area * number
        formwork_m2 = 2 * (length + width) * number
    
    elif element == "beam":
        main_volume = effective_len * effective_wid * height * number
        surface_area_m2 = calculate_surface_area(
            element, effective_len, effective_wid, height, number
        )
        formwork_m2 = (2 * height * effective_len + effective_wid * effective_len) * number
    
    elif element == "column":
        main_volume = effective_len * effective_wid * height * number
        surface_area_m2 = calculate_surface_area(
            element, effective_len, effective_wid, height, number
        )
        formwork_m2 = 2 * (effective_len + effective_wid) * height * number
    
    elif element in ["strip-footing", "pile-cap"]:
        is_stepped = row.get("isSteppedFoundation", False)
        foundation_steps = row.get("foundationSteps", [])
        
        if is_stepped and foundation_steps:
            stepped_foundation_volume = calculate_stepped_foundation_volume(
                foundation_steps, number
            )
            main_volume = stepped_foundation_volume
            surface_area_m2 = effective_len * effective_wid * number
            formwork_m2 = sum(
                2 * (float(step.get("length", 0) or 0) + float(step.get("width", 0) or 0)) 
                * float(step.get("depth", 0) or 0) * number
                for step in foundation_steps
            )
        else:
            main_volume = effective_len * effective_wid * height * number
            surface_area_m2 = calculate_surface_area(
                element, effective_len, effective_wid, height, number
            )
            formwork_m2 = 2 * (effective_len + effective_wid) * height * number
    
    elif element == "septic-tank":
        septic_details = row.get("septicTankDetails")
        if septic_details:
            tank_quantities = calculate_septic_tank_quantities(septic_details)
            main_volume = tank_quantities["totalVolume"] * number
            surface_area_m2 = tank_quantities["surfaceArea"] * number
            formwork_m2 = 2 * (tank_quantities["surfaceArea"] / 3) * number
        else:
            tank_wall_thickness = float(row.get("tankDetails", {}).get("wallThickness", 0.2) or 0.2)
            wall_volume = 2 * (length + width) * height * tank_wall_thickness * number
            base_volume = length * width * 0.25 * number
            cover_volume = length * width * 0.15 * number if row.get("tankDetails", {}).get("coverType") == "slab" else 0
            main_volume = wall_volume + base_volume + cover_volume
            surface_area_m2 = calculate_surface_area(element, length, width, height, number)
            formwork_m2 = 2 * (length + width) * height * number
    
    elif element in ["underground-tank", "water-tank"]:
        underground_details = row.get("undergroundTankDetails")
        if underground_details:
            tank_quantities = calculate_underground_tank_quantities(underground_details)
            main_volume = tank_quantities["totalVolume"] * number
            surface_area_m2 = tank_quantities["surfaceArea"] * number
            formwork_m2 = 2 * (tank_quantities["surfaceArea"] / 3) * number
        else:
            tank_wall_thickness = float(row.get("tankDetails", {}).get("wallThickness", 0.2) or 0.2)
            wall_volume = 2 * (length + width) * height * tank_wall_thickness * number
            base_volume = length * width * 0.15 * number
            cover_volume = length * width * 0.1 * number if row.get("tankDetails", {}).get("coverType") == "slab" else 0
            main_volume = wall_volume + base_volume + cover_volume
            surface_area_m2 = calculate_surface_area(element, length, width, height, number)
            formwork_m2 = 2 * (length + width) * height * number
    
    elif element == "soak-pit":
        soak_pit_details = row.get("soakPitDetails")
        if soak_pit_details:
            soakpit_quantities = calculate_soak_pit_quantities(soak_pit_details)
            main_volume = soakpit_quantities["totalVolume"] * number
            surface_area_m2 = soakpit_quantities["surfaceArea"] * number
            formwork_m2 = (
                math.pi
                * float(soak_pit_details.get("diameter", 0) or 0)
                * float(soak_pit_details.get("depth", 0) or 0)
                * number
            )
            if "gravelVolume" in soakpit_quantities:
                gravel_volume = soakpit_quantities["gravelVolume"] * number
    
    elif element == "soakaway":
        soakaway_details = row.get("soakawayDetails")
        if soakaway_details:
            soakaway_quantities = calculate_soakaway_quantities(soakaway_details)
            main_volume = soakaway_quantities["totalVolume"] * number
            surface_area_m2 = soakaway_quantities["surfaceArea"] * number
            formwork_m2 = (
                2
                * (float(soakaway_details.get("length", 0) or 0) + float(soakaway_details.get("width", 0) or 0))
                * float(soakaway_details.get("depth", 0) or 0)
                * number
            )
            if "gravelVolume" in soakaway_quantities:
                gravel_volume = soakaway_quantities["gravelVolume"] * number
    
    elif element == "staircase":
        staircase_details = row.get("staircaseDetails", {})
        riser_height = staircase_details.get("riserHeight", 0.15)
        tread_width = staircase_details.get("treadWidth", 0.3)
        num_steps = staircase_details.get("numberOfSteps", int(height / riser_height))
        
        step_volume = (tread_width * riser_height * width) / 2
        landing_volume = length * width * 0.15
        main_volume = (step_volume * num_steps + landing_volume) * number
        surface_area_m2 = calculate_surface_area(
            element, length, width, height, number, staircase_details
        )
        formwork_m2 = (
            (tread_width + riser_height) * width * num_steps * 2 * number
        )
    
    elif element == "ramp":
        main_volume = length * width * height * number
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = length * width * number
    
    elif element == "retaining-wall":
        main_volume = length * width * height * number
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = length * height * number
    
    elif element == "culvert":
        culvert_wall_thickness = 0.2
        culvert_base_thickness = 0.25
        culvert_cover_thickness = 0.2
        
        culvert_wall_volume = 2 * (length + width) * height * culvert_wall_thickness * number
        culvert_base_volume = length * width * culvert_base_thickness * number
        culvert_cover_volume = length * width * culvert_cover_thickness * number
        main_volume = culvert_wall_volume + culvert_base_volume + culvert_cover_volume
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = 2 * (length + width) * height * number
    
    elif element == "swimming-pool":
        pool_wall_thickness = 0.25
        pool_base_thickness = 0.2
        pool_wall_volume = 2 * (length + width) * height * pool_wall_thickness * number
        pool_base_volume = length * width * pool_base_thickness * number
        main_volume = pool_wall_volume + pool_base_volume
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = 2 * (length + width) * height * number
    
    elif element == "kerb":
        main_volume = length * width * height * number
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = 2 * height * length * number
    
    elif element == "drainage-channel":
        channel_base_volume = length * width * 0.15 * number
        channel_wall_volume = 2 * length * height * 0.15 * number
        main_volume = channel_base_volume + channel_wall_volume
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = (2 * height * length + width * length) * number
    
    elif element in ["manhole", "inspection-chamber"]:
        diameter = math.sqrt(length * width)
        radius = diameter / 2
        chamber_wall_thickness = 0.15
        chamber_base_thickness = 0.2
        chamber_cover_thickness = 0.1
        
        chamber_wall_volume = math.pi * diameter * height * chamber_wall_thickness * number
        chamber_base_volume = math.pi * radius * radius * chamber_base_thickness * number
        chamber_cover_volume = math.pi * radius * radius * chamber_cover_thickness * number
        main_volume = chamber_wall_volume + chamber_base_volume + chamber_cover_volume
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = math.pi * diameter * height * number
    
    else:
        main_volume = length * width * height * number
        surface_area_m2 = calculate_surface_area(element, length, width, height, number)
        formwork_m2 = length * width * number
    
    # Calculate bed and aggregate volumes
    bed_volume = 0.0
    bed_area = 0.0
    aggregate_volume = 0.0
    aggregate_area = 0.0
    
    if element in ["foundation", "strip-footing", "raft-foundation"]:
        if not row.get("isSteppedFoundation", False):
            if row.get("hasConcreteBed") and bed_depth > 0:
                bed_area = length * width * number
                bed_volume = bed_area * bed_depth
            if row.get("hasAggregateBed") and aggregate_depth > 0:
                aggregate_area = length * width * number
                aggregate_volume = aggregate_area * aggregate_depth
    
    total_concrete_volume = main_volume + bed_volume
    concrete_materials = calculate_concrete_materials(
        total_concrete_volume, mix, settings
    )
    
    water_calc = calculate_water_requirements(
        concrete_materials["cementMass"],
        row.get("cementWaterRatio", settings.cementWaterRatio),
        settings,
        concrete_materials["sandMass"],
        concrete_materials["stoneMass"],
        surface_area_m2,
        total_concrete_volume,
    )
    
    # Apply wastage
    gross_cement_bags = math.ceil(
        concrete_materials["cementBags"]
        * 1.54
        * (1 + settings.wastageConcrete / 100)
    )
    gross_sand_m3 = (
        concrete_materials["sandM3"]
        * 1.54
        * (1 + settings.wastageConcrete / 100)
    )
    gross_stone_m3 = (
        concrete_materials["stoneM3"]
        * 1.54
        * (1 + settings.wastageConcrete / 100)
    )
    gross_water_required_l = (
        water_calc["totalWaterL"]
        * 1.54
        * (1 + settings.wastageWater / 100)
    )
    
    # Calculate costs
    waterproofing = row.get("waterproofing")
    dpc_area = 0.0
    dpc_cost = 0.0
    polythene_area = 0.0
    polythene_cost = 0.0
    waterproofing_area = 0.0
    waterproofing_cost = 0.0
    gravel_cost = 0.0
    
    if waterproofing:
        if (
            waterproofing.get("includesDPC")
            and element in ["raft-foundation", "strip-footing"]
        ):
            dpc_width = float(waterproofing.get("dpcWidth", 0.225) or 0.225)
            dpc_area = length * dpc_width * number
            dpc_material = next(
                (m for m in materials if "dpc" in m.get("name", "").lower()),
                None,
            )
            if dpc_material:
                dpc_cost = dpc_area * (
                    dpc_material.get("type", {}).get(
                        waterproofing.get("dpcMaterial"), 0
                    ) or 0
                )
        
        if waterproofing.get("includesPolythene") and element == "slab":
            polythene_area = length * width * number
            polythene_material = next(
                (
                    m
                    for m in materials
                    if "polythene" in m.get("name", "").lower()
                ),
                None,
            )
            if polythene_material:
                polythene_cost = polythene_area * (
                    polythene_material.get("type", {}).get(
                        waterproofing.get("polytheneGauge"), 0
                    ) or 0
                )
        
        if waterproofing.get("includesWaterproofing"):
            waterproofing_area = surface_area_m2
            waterproofing_material = next(
                (
                    m
                    for m in materials
                    if "waterproof" in m.get("name", "").lower()
                ),
                None,
            )
            if waterproofing_material:
                waterproofing_cost = waterproofing_area * (
                    waterproofing_material.get("type", {}).get(
                        waterproofing.get("waterproofingType"), 0
                    ) or 0
                )
    
    if gravel_volume > 0:
        gravel_material = next(
            (
                m
                for m in materials
                if "aggregate" in m.get("name", "").lower()
            ),
            None,
        )
        if gravel_material:
            gravel_cost = gravel_volume * gravel_material.get("price", 0)
    
    # Blinding calculation
    blinding_volume = 0.0
    blinding_cost = 0.0
    if row.get("hasBlinding") and row.get("blindingDepth"):
        blinding_depth = float(row.get("blindingDepth", 0) or 0)
        blinding_volume = length * width * blinding_depth * number
        blinding_mix = row.get("blindingMix", "1:4:8")
        blinding_materials = calculate_concrete_materials(blinding_volume, blinding_mix, settings)
        
        cement = next((m for m in materials if m.get("name", "").lower() == "cement"), None)
        sand = next((m for m in materials if m.get("name", "").lower() == "sand"), None)
        stone = next((m for m in materials if m.get("name", "").lower() == "ballast"), None)
        
        if cement and sand and stone:
            blinding_cement_bags = math.ceil(
                blinding_materials["cementBags"]
                * 1.54
                * (1 + settings.wastageConcrete / 100)
            )
            blinding_sand_m3 = (
                blinding_materials["sandM3"]
                * 1.54
                * (1 + settings.wastageConcrete / 100)
            )
            blinding_stone_m3 = (
                blinding_materials["stoneM3"]
                * 1.54
                * (1 + settings.wastageConcrete / 100)
            )
            blinding_cost = (
                blinding_cement_bags * cement.get("price", 0)
                + blinding_sand_m3 * sand.get("price", 0)
                + blinding_stone_m3 * stone.get("price", 0)
            )
    
    # Maram blinding calculation
    maram_blinding_volume = 0.0
    maram_blinding_cost = 0.0
    if row.get("hasMaramBlinding") and row.get("maramBlindingDepth"):
        maram_depth = float(row.get("maramBlindingDepth", 0) or 0)
        maram_blinding_volume = length * width * maram_depth * number
        maram_material = next(
            (
                m
                for m in materials
                if "maram" in m.get("name", "").lower()
                or "binding" in m.get("name", "").lower()
            ),
            None,
        )
        if maram_material:
            maram_blinding_cost = maram_blinding_volume * maram_material.get("price", 0)
    
    # Compaction calculation
    compaction_area = 0.0
    compaction_cost = 0.0
    if row.get("hasCompaction"):
        compaction_area = float(row.get("compactionArea", 0) or 0) or (length * width * number)
        compaction_material = next(
            (
                m
                for m in materials
                if "compaction" in m.get("name", "").lower()
            ),
            None,
        )
        if compaction_material:
            compaction_cost = compaction_area * compaction_material.get("price", 0)
    
    # Anti-termite treatment calculation
    anti_termite_area = 0.0
    anti_termite_cost = 0.0
    if row.get("hasAntiTermiteTreatment"):
        anti_termite_area = length * width * number
        anti_termite_material = next(
            (
                m
                for m in materials
                if "anti-termite" in m.get("name", "").lower()
                or "termite" in m.get("name", "").lower()
            ),
            None,
        )
        if anti_termite_material:
            anti_termite_cost = anti_termite_area * anti_termite_material.get("price", 0)
    
    # Return fill calculation
    return_fill_volume = 0.0
    return_fill_cost = 0.0
    if row.get("hasReturnFill") and row.get("returnFillDepth"):
        return_depth = float(row.get("returnFillDepth", 0) or 0)
        return_fill_volume = length * width * return_depth * number
        fill_material = next(
            (
                m
                for m in materials
                if "aggregate" in m.get("name", "").lower()
                or "backfill" in m.get("name", "").lower()
            ),
            None,
        )
        if fill_material:
            return_fill_cost = return_fill_volume * fill_material.get("price", 0)
    
    # Back fill (hardcore) calculation
    # New rule: if row.hasBackFill and row.backFillDepth are set, compute
    # backFillVolume = length × width × backFillDepth × number
    # Cost is determined by a material named "aggregate" or "backfill" (price field)
    back_fill_volume = 0.0
    back_fill_cost = 0.0
    if row.get("hasBackFill") and row.get("backFillDepth"):
        back_depth = float(row.get("backFillDepth", 0) or 0)
        back_fill_volume = length * width * back_depth * number
        fill_material = next(
            (
                m
                for m in materials
                if "aggregate" in m.get("name", "").lower()
                or "backfill" in m.get("name", "").lower()
            ),
            None,
        )
        if fill_material:
            back_fill_cost = back_fill_volume * fill_material.get("price", 0)
    
    # Find materials
    cement = next((m for m in materials if m.get("name", "").lower() == "cement"), None)
    sand = next((m for m in materials if m.get("name", "").lower() == "sand"), None)
    stone = next((m for m in materials if m.get("name", "").lower() == "ballast"), None)
    water = next((m for m in materials if m.get("name", "").lower() == "water"), None)
    formwork_mat = next((m for m in materials if m.get("name", "").lower() == "formwork"), None)
    
    cement_cost = gross_cement_bags * (cement.get("price", 0) if cement else 0)
    sand_cost = gross_sand_m3 * (sand.get("price", 0) if sand else 0)
    stone_cost = gross_stone_m3 * (stone.get("price", 0) if stone else 0)
    water_cost = (
        0
        if settings.clientProvidesWater
        else (gross_water_required_l / 1000) * (water.get("price", 0) if water else 0)
    )
    formwork_cost = formwork_m2 * (formwork_mat.get("price", 0) if formwork_mat else 0)
    
    total_concrete_cost = cement_cost + sand_cost + water_cost + stone_cost
    material_cost = (
        total_concrete_cost
        + formwork_cost
        + polythene_cost
        + dpc_cost
        + waterproofing_cost
        + gravel_cost
        + blinding_cost
        + maram_blinding_cost
        + compaction_cost
        + anti_termite_cost
        + return_fill_cost
        + back_fill_cost
    )
    
    unit_rate = total_concrete_cost / total_concrete_volume if total_concrete_volume > 0 else 0
    
    return {
        "id": row.get("id"),
        "name": row.get("name"),
        "element": element,
        "number": str(number),
        "volumeM3": main_volume,
        "totalVolume": total_concrete_volume,
        "cementBags": gross_cement_bags,
        "sandM3": gross_sand_m3,
        "stoneM3": gross_stone_m3,
        "formworkM2": formwork_m2,
        "bedVolume": bed_volume,
        "bedArea": bed_area,
        "aggregateVolume": aggregate_volume,
        "aggregateArea": aggregate_area,
        "waterRequired": gross_water_required_l,
        "waterCost": water_cost,
        "cementWaterRatio": parse_cement_water_ratio(
            row.get("cementWaterRatio", settings.cementWaterRatio)
        ),
        "netCementBags": concrete_materials["cementBags"],
        "netSandM3": concrete_materials["sandM3"],
        "netStoneM3": concrete_materials["stoneM3"],
        "netWaterRequiredL": water_calc["totalWaterL"],
        "grossCementBags": gross_cement_bags,
        "grossSandM3": gross_sand_m3,
        "grossStoneM3": gross_stone_m3,
        "grossWaterRequiredL": gross_water_required_l,
        "waterMixingL": water_calc["waterMixingL"],
        "waterCuringL": water_calc["waterCuringL"],
        "waterOtherL": water_calc["waterOtherL"],
        "waterAggregateAdjustmentL": water_calc["waterAggregateAdjustmentL"],
        "materialCost": material_cost,
        "totalConcreteCost": total_concrete_cost,
        "unitRate": unit_rate,
        "steppedFoundationVolume": stepped_foundation_volume if row.get("isSteppedFoundation") else None,
        "dpcArea": dpc_area,
        "dpcCost": dpc_cost,
        "polytheneArea": polythene_area,
        "polytheneCost": polythene_cost,
        "waterproofingArea": waterproofing_area,
        "waterproofingCost": waterproofing_cost,
        "connectionDetails": (row.get("reinforcement") or {}).get("connectionDetails"),
        "gravelVolume": gravel_volume,
        "gravelCost": gravel_cost,
        "blindingVolume": blinding_volume,
        "blindingCost": blinding_cost,
        "maramBlindingVolume": maram_blinding_volume,
        "maramBlindingCost": maram_blinding_cost,
        "compactionArea": compaction_area,
        "compactionCost": compaction_cost,
        "antiTermiteTreatmentArea": anti_termite_area,
        "antiTermiteTreatmentCost": anti_termite_cost,
        "returnFillVolume": return_fill_volume,
        "returnFillCost": return_fill_cost,
        "backFillVolume": back_fill_volume,
        "backFillCost": back_fill_cost,
        "areaSelectionMode": row.get("areaSelectionMode"),
        "area": float(row.get("area", 0) or 0) if row.get("area") else None,
    }


def calculate_concrete_batch(
    rows: List[Dict[str, Any]],
    materials: List[Dict[str, Any]],
    settings,
    quote: Optional[Dict[str, Any]] = None,
) -> Tuple[List[Dict[str, Any]], Dict[str, float]]:
    """Calculate concrete for multiple rows and return results with totals"""
    results = []
    
    for row in rows:
        result = calculate_concrete(row, materials, settings, quote)
        results.append(result)
    
    # Calculate totals
    totals = {
        "volume": 0.0,
        "cement": 0,
        "sand": 0.0,
        "stone": 0.0,
        "mortarCementBags": 0,
        "formworkM2": 0.0,
        "mortarSandM3": 0.0,
        "aggregateVolume": 0.0,
        "totalBlocks": 0,
        "materialCost": 0.0,
        "waterRequired": 0.0,
        "waterCost": 0.0,
        "totalCost": 0.0,
        "dpcArea": 0.0,
        "dpcCost": 0.0,
        "polytheneArea": 0.0,
        "polytheneCost": 0.0,
        "waterproofingArea": 0.0,
        "waterproofingCost": 0.0,
        "gravelVolume": 0.0,
        "gravelCost": 0.0,
        "blindingVolume": 0.0,
        "blindingCost": 0.0,
        "maramBlindingVolume": 0.0,
        "maramBlindingCost": 0.0,
        "compactionArea": 0.0,
        "compactionCost": 0.0,
        "antiTermiteTreatmentArea": 0.0,
        "antiTermiteTreatmentCost": 0.0,
        "returnFillVolume": 0.0,
        "returnFillCost": 0.0,
        "backFillVolume": 0.0,
        "backFillCost": 0.0,
    }
    
    for result in results:
        totals["volume"] += result.get("totalVolume", 0)
        totals["cement"] += result.get("grossCementBags", 0)
        totals["sand"] += result.get("grossSandM3", 0)
        totals["stone"] += result.get("grossStoneM3", 0)
        totals["formworkM2"] += result.get("formworkM2", 0)
        totals["waterRequired"] += result.get("grossWaterRequiredL", 0)
        totals["waterCost"] += result.get("waterCost", 0)
        totals["aggregateVolume"] += result.get("aggregateVolume", 0)
        totals["materialCost"] += result.get("materialCost", 0)
        totals["totalCost"] += result.get("totalConcreteCost", 0)
        totals["dpcArea"] += result.get("dpcArea", 0)
        totals["dpcCost"] += result.get("dpcCost", 0)
        totals["polytheneArea"] += result.get("polytheneArea", 0)
        totals["polytheneCost"] += result.get("polytheneCost", 0)
        totals["waterproofingArea"] += result.get("waterproofingArea", 0)
        totals["waterproofingCost"] += result.get("waterproofingCost", 0)
        totals["gravelVolume"] += result.get("gravelVolume", 0)
        totals["gravelCost"] += result.get("gravelCost", 0)
        totals["blindingVolume"] += result.get("blindingVolume", 0)
        totals["blindingCost"] += result.get("blindingCost", 0)
        totals["maramBlindingVolume"] += result.get("maramBlindingVolume", 0)
        totals["maramBlindingCost"] += result.get("maramBlindingCost", 0)
        totals["compactionArea"] += result.get("compactionArea", 0)
        totals["compactionCost"] += result.get("compactionCost", 0)
        totals["antiTermiteTreatmentArea"] += result.get(
            "antiTermiteTreatmentArea", 0
        )
        totals["antiTermiteTreatmentCost"] += result.get(
            "antiTermiteTreatmentCost", 0
        )
        totals["returnFillVolume"] += result.get("returnFillVolume", 0)
        totals["returnFillCost"] += result.get("returnFillCost", 0)
        totals["backFillVolume"] += result.get("backFillVolume", 0)
        totals["backFillCost"] += result.get("backFillCost", 0)
    
    return results, totals
