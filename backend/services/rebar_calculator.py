from typing import Dict, Tuple, List, Any, Optional
import math
from schemas.rebar import (
    RebarCalculateInputSchema,
    RebarQSSettingsSchema,
    RebarCalculateResultSchema,
    BarScheduleItemSchema,
    BreakdownSchema,
    WeightBreakdownSchema,
    EfficiencyMetricsSchema,
    ComplianceSchema,
    WasteOptimizationSchema,
    MeshReinforcementResultSchema,
)

# Rebar Properties - matches TypeScript REBAR_PROPERTIES
REBAR_PROPERTIES: Dict[str, Dict[str, Any]] = {
    "R6": {"diameterMm": 6, "weightKgPerM": 0.222, "areaMm2": 28.27, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D6": {"diameterMm": 6, "weightKgPerM": 0.222, "areaMm2": 28.27, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D8": {"diameterMm": 8, "weightKgPerM": 0.395, "areaMm2": 50.27, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D10": {"diameterMm": 10, "weightKgPerM": 0.617, "areaMm2": 78.54, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D12": {"diameterMm": 12, "weightKgPerM": 0.888, "areaMm2": 113.1, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D14": {"diameterMm": 14, "weightKgPerM": 1.209, "areaMm2": 153.94, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D16": {"diameterMm": 16, "weightKgPerM": 1.58, "areaMm2": 201.06, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D18": {"diameterMm": 18, "weightKgPerM": 2.0, "areaMm2": 254.47, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D20": {"diameterMm": 20, "weightKgPerM": 2.466, "areaMm2": 314.16, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D22": {"diameterMm": 22, "weightKgPerM": 2.985, "areaMm2": 380.13, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D25": {"diameterMm": 25, "weightKgPerM": 3.853, "areaMm2": 490.87, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D28": {"diameterMm": 28, "weightKgPerM": 4.834, "areaMm2": 615.75, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D32": {"diameterMm": 32, "weightKgPerM": 6.313, "areaMm2": 804.25, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D36": {"diameterMm": 36, "weightKgPerM": 7.99, "areaMm2": 1017.88, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D40": {"diameterMm": 40, "weightKgPerM": 9.864, "areaMm2": 1256.64, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
    "D50": {"diameterMm": 50, "weightKgPerM": 15.413, "areaMm2": 1963.5, "yieldStrength": 500, "standardLengths": [6, 9, 12]},
}

# Mesh Properties
MESH_PROPERTIES: Dict[str, Dict[str, Any]] = {
    "A98": {"weightPerSqm": 1.54, "wireDiameter": 5, "spacing": 200},
    "A142": {"weightPerSqm": 2.22, "wireDiameter": 6, "spacing": 200},
    "A193": {"weightPerSqm": 3.02, "wireDiameter": 7, "spacing": 200},
    "A252": {"weightPerSqm": 3.95, "wireDiameter": 8, "spacing": 200},
    "A393": {"weightPerSqm": 6.16, "wireDiameter": 10, "spacing": 200},
    "B196": {"weightPerSqm": 2.45, "wireDiameter": 6, "spacing": 100},
    "B283": {"weightPerSqm": 3.73, "wireDiameter": 7, "spacing": 100},
    "B385": {"weightPerSqm": 5.0, "wireDiameter": 8, "spacing": 100},
    "B503": {"weightPerSqm": 6.72, "wireDiameter": 9, "spacing": 100},
    "B785": {"weightPerSqm": 10.9, "wireDiameter": 11, "spacing": 100},
    "C283": {"weightPerSqm": 4.34, "wireDiameter": 7, "spacing": 100},
    "C385": {"weightPerSqm": 6.0, "wireDiameter": 8.5, "spacing": 100},
}

# Standard Mesh Sheets
STANDARD_MESH_SHEETS = [
    {"width": 2.4, "length": 4.8},
    {"width": 2.4, "length": 6.0},
    {"width": 2.4, "length": 7.2},
    {"width": 3.0, "length": 6.0},
    {"width": 3.6, "length": 6.0},
]

# BRC Rolls
BRC_ROLLS = [
    {"width": 2.1, "length": 48, "name": "2.1m × 48m"},
    {"width": 2.4, "length": 48, "name": "2.4m × 48m"},
]

default_steel_intensities = {
    "strip-footing": 80,
    "slab": 80,
    "beam": 120,
    "column": 150,
    "raft-foundation": 90,
    "retaining-wall": 110,
    "tank": 100,
}


# Helper functions
def safe_parse_float(value: Optional[str], default: float = 0) -> float:
    if not value:
        return default
    try:
        parsed = float(value)
        return parsed if not math.isnan(parsed) else default
    except (ValueError, TypeError):
        return default


def safe_parse_int(value: Optional[str], default: int = 0) -> int:
    if not value or (isinstance(value, str) and value.strip() == ""):
        return default
    try:
        parsed = int(value)
        return parsed if not math.isnan(parsed) else default
    except (ValueError, TypeError):
        return default


def mm_to_m(mm: float) -> float:
    return mm / 1000 if not math.isnan(mm) else 0


def with_waste(quantity: float, waste_pct: float) -> float:
    if math.isnan(quantity) or math.isnan(waste_pct):
        return 0
    return quantity * (1 + waste_pct / 100)


def get_weight(length: float, bar_size: str) -> float:
    return length * (REBAR_PROPERTIES.get(bar_size, {}).get("weightKgPerM", 0.888) or 0.888)


# Calculation functions
def calculate_development_length(factor: float, bar_size: str) -> float:
    diameter_mm = REBAR_PROPERTIES.get(bar_size, {}).get("diameterMm", 12)
    return factor * diameter_mm / 1000


def calculate_hook_length(bar_size: str) -> float:
    diameter_mm = REBAR_PROPERTIES.get(bar_size, {}).get("diameterMm", 8)
    return max(0.075, 10 * diameter_mm / 1000)


def calculate_lap_length(factor: float, bar_size: str) -> float:
    diameter_mm = REBAR_PROPERTIES.get(bar_size, {}).get("diameterMm", 12)
    return factor * diameter_mm / 1000


def calculate_bend_deduction(bar_size: str, num_bends: int = 2) -> float:
    diameter_mm = REBAR_PROPERTIES.get(bar_size, {}).get("diameterMm", 8)
    return 2 * diameter_mm / 1000 * num_bends


def calculate_optimized_bars(required_length: float, standard_length: float, lap_length: float) -> Dict[str, Any]:
    if standard_length <= 0:
        standard_length = 12
    
    bars_needed = math.ceil(required_length / (standard_length - lap_length))
    total_length = bars_needed * standard_length
    
    return {
        "barsNeeded": bars_needed,
        "totalLength": total_length,
        "wasteLength": total_length - required_length,
    }


def calculate_bar_counts_by_ratio(
    element_type: str, cross_section: float, bar_size: str, ratio: float, min_bars: int
) -> Dict[str, Any]:
    required_area = cross_section * 1000000 * ratio
    provided_area = REBAR_PROPERTIES.get(bar_size, {}).get("areaMm2", 113.1)
    bar_count = max(min_bars, math.ceil(required_area / provided_area))
    actual_area = bar_count * provided_area
    actual_ratio = actual_area / (cross_section * 1000000)
    
    return {
        "barCount": bar_count,
        "requiredArea": required_area,
        "providedArea": actual_area,
        "actualRatio": actual_ratio,
    }


def calculate_mesh_reinforcement(
    element_type: str,
    length: float,
    width: float,
    mesh_grade: str,
    settings: RebarQSSettingsSchema,
    mesh_prices: Dict[str, float],
    product_type: str = "sheet",
) -> Dict[str, Any]:
    """Calculate mesh reinforcement requirements"""
    mesh_props = MESH_PROPERTIES.get(mesh_grade, {})
    weight_per_sqm = mesh_props.get("weightPerSqm", 2.22)
    
    required_area = length * width
    # Add lap area (typically 15% of width)
    lap_area = length * (width * settings.standardMeshLap)
    total_area = required_area + lap_area
    
    if product_type == "roll":
        roll_type = "2.1x48"
        roll_width = 2.1
        roll_length = 48
        roll_area = roll_width * roll_length
        sheets_needed = math.ceil(total_area / roll_area)
        total_weight = sheets_needed * roll_area * weight_per_sqm
    else:
        # Sheet calculation
        best_sheet = None
        min_sheets = float('inf')
        
        for sheet in STANDARD_MESH_SHEETS:
            sheet_area = sheet["width"] * sheet["length"]
            sheets = math.ceil(total_area / sheet_area)
            if sheets < min_sheets:
                min_sheets = sheets
                best_sheet = sheet
        
        if not best_sheet:
            best_sheet = STANDARD_MESH_SHEETS[0]
        
        sheets_needed = math.ceil(total_area / (best_sheet["width"] * best_sheet["length"]))
        total_weight = sheets_needed * best_sheet["width"] * best_sheet["length"] * weight_per_sqm
    
    # Apply wastage to mesh weight and compute price
    total_weight_with_waste = with_waste(total_weight, settings.meshWastagePercent)
    price_per_sqm = mesh_prices.get(mesh_grade, 0)

    return {
        "totalSheets": sheets_needed,
        "totalArea": total_area,
        # totalWeight now includes wastage so downstream totals reflect actual used weight
        "totalWeight": total_weight_with_waste,
        "lapArea": lap_area,
        "netArea": required_area,
        "wastePercentage": settings.meshWastagePercent,
        "productType": product_type,
        "productArea": (best_sheet["width"] * best_sheet["length"]) if product_type == "sheet" else (2.1 * 48),
        "totalPrice": total_weight_with_waste * price_per_sqm,
        "pricePerSqm": price_per_sqm,
    }


def calculate_beam_reinforcement(
    input_data: RebarCalculateInputSchema,
    settings: RebarQSSettingsSchema,
    rebar_prices: Dict[str, float],
    binding_wire_price: float,
) -> Dict[str, Any]:
    """Calculate beam reinforcement"""
    L = safe_parse_float(input_data.length)
    W = safe_parse_float(input_data.width)
    D = safe_parse_float(input_data.depth)
    count = safe_parse_int(input_data.number, 1)
    
    main_bar_size = input_data.mainBarSize or "D12"
    dist_bar_size = input_data.distributionBarSize or main_bar_size
    stirrup_size = input_data.stirrupSize or "D8"
    
    crossSection = W * D
    
    # Calculate main bars
    user_main_count = safe_parse_int(input_data.mainBarsCount, 0)
    if user_main_count > 0:
        main_bars_count = user_main_count
        area = main_bars_count * REBAR_PROPERTIES.get(main_bar_size, {}).get("areaMm2", 113.1)
        main_calc = {
            "barCount": main_bars_count,
            "requiredArea": 0,
            "providedArea": area,
            "actualRatio": area / (crossSection * 1000000) if crossSection > 0 else 0,
        }
    else:
        main_calc = calculate_bar_counts_by_ratio(
            "beam",
            crossSection,
            main_bar_size,
            settings.beamMainReinforcementRatio,
            settings.minBeamMainBars,
        )
        main_bars_count = main_calc["barCount"]
    
    # Calculate distribution bars
    user_dist_count = safe_parse_int(input_data.distributionBarsCount, 0)
    if user_dist_count > 0:
        dist_bars_count = user_dist_count
        area = dist_bars_count * REBAR_PROPERTIES.get(dist_bar_size, {}).get("areaMm2", 113.1)
        dist_calc = {
            "barCount": dist_bars_count,
            "requiredArea": 0,
            "providedArea": area,
            "actualRatio": area / (crossSection * 1000000) if crossSection > 0 else 0,
        }
    else:
        dist_calc = calculate_bar_counts_by_ratio(
            "beam",
            crossSection,
            dist_bar_size,
            settings.beamDistributionReinforcementRatio,
            settings.minBeamDistributionBars,
        )
        dist_bars_count = dist_calc["barCount"]
    
    cover = settings.beamCover
    dev_length_main = calculate_development_length(settings.developmentLengthFactor, main_bar_size)
    dev_length_dist = calculate_development_length(settings.developmentLengthFactor, dist_bar_size)
    hook_length_stirrup = calculate_hook_length(stirrup_size)
    lap_length = calculate_lap_length(settings.lapLengthFactor, main_bar_size)
    
    clear_length = max(0, L - 2 * cover)
    req_main_length = clear_length + 2 * dev_length_main
    req_dist_length = clear_length + 2 * dev_length_dist
    
    main_bar_opt = calculate_optimized_bars(req_main_length, settings.standardBarLength, lap_length)
    dist_bar_opt = calculate_optimized_bars(req_dist_length, settings.standardBarLength, lap_length)
    
    main_bars_length = main_bars_count * main_bar_opt["totalLength"] * count
    dist_bars_length = dist_bars_count * dist_bar_opt["totalLength"] * count
    
    stirrup_spacing = mm_to_m(safe_parse_float(input_data.stirrupSpacing, 200))
    stirrups_count = max(2, math.floor(clear_length / max(stirrup_spacing, 0.001)) + 1)
    
    stirrup_width = max(0, W - 2 * cover)
    stirrup_height = max(0, D - 2 * cover)
    stirrup_perimeter = 2 * (stirrup_width + stirrup_height)
    stirrup_bend_deduction = calculate_bend_deduction(stirrup_size, 2)
    stirrup_length = max(0, stirrup_perimeter + 2 * hook_length_stirrup - stirrup_bend_deduction)
    stirrups_length = stirrups_count * stirrup_length * count
    
    main_bars_weight = get_weight(main_bars_length, main_bar_size)
    dist_bars_weight = get_weight(dist_bars_length, dist_bar_size)
    stirrups_weight = get_weight(stirrups_length, stirrup_size)
    
    total_weight = main_bars_weight + dist_bars_weight + stirrups_weight
    total_weight_with_waste = with_waste(total_weight, settings.wastagePercent)
    
    binding_wire_weight = math.ceil(total_weight_with_waste * (settings.bindingWirePercent / 100))
    
    price_per_kg = rebar_prices.get(main_bar_size, 0)
    total_price = round(total_weight_with_waste * price_per_kg)
    binding_wire_price_total = round(binding_wire_weight * binding_wire_price)
    
    return {
        "mainBarsLength": round(main_bars_length),
        "mainBarsCount": main_bars_count,
        "distributionBarsLength": round(dist_bars_length),
        "distributionBarsCount": dist_bars_count,
        "stirrupsLength": round(stirrups_length),
        "stirrupsCount": stirrups_count,
        "totalLengthM": round(main_bars_length + dist_bars_length + stirrups_length),
        "totalBars": (main_bars_count + dist_bars_count + stirrups_count) * count,
        "totalWeightKg": round(total_weight_with_waste),
        "bindingWireWeightKg": binding_wire_weight,
        "totalPrice": total_price,
        "bindingWirePrice": binding_wire_price_total,
        "pricePerKg": price_per_kg,
        "requiredSteelAreaMm2": main_calc["requiredArea"] + dist_calc["requiredArea"],
        "providedSteelAreaMm2": main_calc["providedArea"] + dist_calc["providedArea"],
        "reinforcementRatio": (main_calc["providedArea"] + dist_calc["providedArea"]) / (crossSection * 1000000) if crossSection > 0 else 0,
    }


def calculate_slab_reinforcement(
    input_data: RebarCalculateInputSchema,
    settings: RebarQSSettingsSchema,
    rebar_prices: Dict[str, float],
    binding_wire_price: float,
) -> Dict[str, Any]:
    """Calculate slab reinforcement"""
    L = safe_parse_float(input_data.length)
    W = safe_parse_float(input_data.width)
    layers = safe_parse_int(input_data.slabLayers, 1)
    count = safe_parse_int(input_data.number, 1)
    
    # Handle area selection mode
    if input_data.areaSelectionMode == "DIRECT_AREA" and input_data.area:
        direct_area = safe_parse_float(input_data.area)
        if direct_area > 0:
            if W > 0:
                L = direct_area / W
            else:
                L = math.sqrt(direct_area)
                W = L
    
    main_bar_size = input_data.mainBarSize or "D12"
    dist_bar_size = input_data.distributionBarSize or main_bar_size
    
    main_spacing = mm_to_m(safe_parse_float(input_data.mainBarSpacing, 200))
    dist_spacing = mm_to_m(safe_parse_float(input_data.distributionBarSpacing, 200))
    
    dev_length_main = calculate_development_length(settings.developmentLengthFactor, main_bar_size)
    dev_length_dist = calculate_development_length(settings.developmentLengthFactor, dist_bar_size)
    
    main_bars_count_raw = math.ceil(L / max(main_spacing, 0.001)) + 1
    dist_bars_count_raw = math.ceil(W / max(dist_spacing, 0.001)) + 1
    
    main_bars_count = max(settings.minSlabBars, main_bars_count_raw)
    dist_bars_count = max(settings.minSlabBars, dist_bars_count_raw)
    
    main_bar_length = W + 2 * dev_length_main
    dist_bar_length = L + 2 * dev_length_dist
    
    main_bars_length = main_bars_count * main_bar_length * layers * count
    dist_bars_length = dist_bars_count * dist_bar_length * layers * count
    
    main_bars_weight = get_weight(main_bars_length, main_bar_size)
    dist_bars_weight = get_weight(dist_bars_length, dist_bar_size)
    
    total_weight = main_bars_weight + dist_bars_weight
    total_weight_with_waste = with_waste(total_weight, settings.wastagePercent)
    
    binding_wire_weight = math.ceil(total_weight_with_waste * (settings.bindingWirePercent / 100))
    
    price_per_kg = rebar_prices.get(main_bar_size, 0)
    total_price = round(total_weight_with_waste * price_per_kg)
    binding_wire_price_total = round(binding_wire_weight * binding_wire_price)
    
    return {
        "mainBarsLength": round(main_bars_length),
        "mainBarsCount": main_bars_count,
        "distributionBarsLength": round(dist_bars_length),
        "distributionBarsCount": dist_bars_count,
        "stirrupsLength": 0,
        "stirrupsCount": 0,
        "totalLengthM": round(main_bars_length + dist_bars_length),
        "totalBars": (main_bars_count + dist_bars_count) * layers * count,
        "totalWeightKg": round(total_weight_with_waste),
        "bindingWireWeightKg": binding_wire_weight,
        "totalPrice": total_price,
        "bindingWirePrice": binding_wire_price_total,
        "pricePerKg": price_per_kg,
    }


def calculate_rebar_batch(
    rows: List[RebarCalculateInputSchema],
    settings: RebarQSSettingsSchema,
    region: str,
    rebar_prices: Dict[str, float],
    binding_wire_price: float,
    mesh_prices: Dict[str, float],
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """Calculate rebar for multiple rows"""
    
    results = []
    totals = {
        "totalWeightKg": 0,
        "totalLengthM": 0,
        "totalBars": 0,
        "totalPrice": 0,
        "bindingWireWeightKg": 0,
        "bindingWirePrice": 0,
        "meshArea": 0,
        "breakdown": {
            "mainBarsLength": 0,
            "distributionBarsLength": 0,
            "stirrupsLength": 0,
            "tiesLength": 0,
        },
        "weightBreakdown": {
            "mainBars": 0,
            "distributionBars": 0,
            "stirrups": 0,
            "ties": 0,
        },
    }
    
    for row in rows:
        try:
            # --- Kg/m3 (steel intensity) calculation mode ---
            # If steel intensity and concrete volume are provided, compute weight = intensity(kg/m3) * volume(m3)
            # Apply wastage and price using price per kg for the main bar size
            if (row.rebarCalculationMode == "BBS_MODE" or row.rebarCalculationMode == "NORMAL_REBAR_MODE") and (row.steelIntensityKgPerM3 or row.concreteVolumeM3):
                intensity = safe_parse_float(row.steelIntensityKgPerM3, default=0) or default_steel_intensities.get(row.element, 80)
                volume_m3 = float(row.concreteVolumeM3 or 0) or 0
                weight_kg = volume_m3 * intensity
                weight_with_waste = with_waste(weight_kg, settings.wastagePercent)
                price_per_kg = rebar_prices.get(row.mainBarSize, 0)
                total_price = round(weight_with_waste * price_per_kg)

                result = {
                    "id": row.id,
                    "name": row.name,
                    "element": row.element,
                    "mainBarSize": row.mainBarSize,
                    "totalBars": 0,
                    "totalLengthM": 0,
                    "totalWeightKg": round(weight_with_waste),
                    "pricePerKg": price_per_kg,
                    "totalPrice": total_price,
                    "bindingWireWeightKg": 0,
                    "bindingWirePrice": 0,
                    "number": row.number,
                    "rate": price_per_kg,
                    "category": row.category,
                    "reinforcementType": row.reinforcementType,
                    "breakdown": BreakdownSchema(),
                    "weightBreakdownKg": WeightBreakdownSchema(),
                    "barSchedule": [],
                    "efficiency": EfficiencyMetricsSchema(
                        materialUtilization=100,
                        standardBarUtilization=100,
                        wastePercentage=settings.wastagePercent,
                        cuttingEfficiency=100,
                        complianceScore=100,
                    ),
                    "compliance": ComplianceSchema(isValid=True, warnings=[], errors=[], score=100),
                    "wasteOptimization": WasteOptimizationSchema(
                        actualWastePercentage=settings.wastagePercent,
                        optimizedWastePercentage=settings.wastagePercent,
                        cuttingPatterns=[],
                        savedMaterialKg=0,
                    ),
                    "requiredSteelAreaMm2": None,
                    "providedSteelAreaMm2": None,
                    "reinforcementRatio": None,
                    "rebarCalculationMode": row.rebarCalculationMode,
                    "steelIntensityKgPerM3": intensity,
                    "concreteVolumeM3": volume_m3,
                }
                results.append(result)
                # update totals
                totals["totalWeightKg"] += result["totalWeightKg"]
                totals["totalPrice"] += result["totalPrice"]
                continue
            if row.element == "slab" or row.element == "raft-foundation":
                if row.reinforcementType == "mesh":
                    # Mesh reinforcement
                    mesh_result = calculate_mesh_reinforcement(
                        row.element,
                        safe_parse_float(row.length),
                        safe_parse_float(row.width),
                        row.meshGrade or "A142",
                        settings,
                        mesh_prices,
                        row.brcProductType or "sheet",
                    )
                    
                    result = {
                        "id": row.id,
                        "name": row.name,
                        "element": row.element,
                        "mainBarSize": row.mainBarSize,
                        "totalBars": mesh_result["totalSheets"],
                        "totalLengthM": 0,
                        "totalWeightKg": round(mesh_result["totalWeight"]),
                        "pricePerKg": mesh_result["pricePerSqm"],
                        "totalPrice": round(mesh_result["totalPrice"]),
                        "bindingWireWeightKg": 0,
                        "bindingWirePrice": 0,
                        "number": row.number,
                        "rate": rebar_prices.get(row.mainBarSize, 0),
                        "category": row.category,
                        "reinforcementType": "mesh",
                        "breakdown": BreakdownSchema(
                            mainBarsLength=0,
                            distributionBarsLength=0,
                            mainBarsCount=mesh_result["totalSheets"],
                        ),
                        "weightBreakdownKg": WeightBreakdownSchema(mainBars=round(mesh_result["totalWeight"])),
                        "barSchedule": [],
                        "efficiency": EfficiencyMetricsSchema(
                            materialUtilization=100,
                            standardBarUtilization=100,
                            wastePercentage=settings.meshWastagePercent,
                            cuttingEfficiency=100,
                            complianceScore=100,
                        ),
                        "compliance": ComplianceSchema(isValid=True, warnings=[], errors=[], score=100),
                        "wasteOptimization": WasteOptimizationSchema(
                            actualWastePercentage=settings.meshWastagePercent,
                            optimizedWastePercentage=settings.meshWastagePercent,
                            cuttingPatterns=[],
                            savedMaterialKg=0,
                        ),
                        "meshResult": MeshReinforcementResultSchema(**mesh_result),
                        "meshPricePerSqm": mesh_result["pricePerSqm"],
                        "meshTotalPrice": round(mesh_result["totalPrice"]),
                    }
                else:
                    # Individual bar reinforcement
                    calc_result = calculate_slab_reinforcement(row, settings, rebar_prices, binding_wire_price)
                    
                    result = {
                        "id": row.id,
                        "name": row.name,
                        "element": row.element,
                        "mainBarSize": row.mainBarSize,
                        "totalBars": calc_result["totalBars"],
                        "totalLengthM": calc_result["totalLengthM"],
                        "totalWeightKg": calc_result["totalWeightKg"],
                        "pricePerKg": calc_result["pricePerKg"],
                        "totalPrice": calc_result["totalPrice"],
                        "bindingWireWeightKg": calc_result["bindingWireWeightKg"],
                        "bindingWirePrice": calc_result["bindingWirePrice"],
                        "number": row.number,
                        "rate": rebar_prices.get(row.mainBarSize, 0),
                        "category": row.category,
                        "reinforcementType": "individual_bars",
                        "breakdown": BreakdownSchema(
                            mainBarsLength=calc_result["mainBarsLength"],
                            distributionBarsLength=calc_result["distributionBarsLength"],
                            mainBarsCount=calc_result["mainBarsCount"],
                            distributionBarsCount=calc_result["distributionBarsCount"],
                        ),
                        "weightBreakdownKg": WeightBreakdownSchema(
                            mainBars=round(get_weight(calc_result["mainBarsLength"], row.mainBarSize)),
                            distributionBars=round(get_weight(calc_result["distributionBarsLength"], row.distributionBarSize or row.mainBarSize)),
                        ),
                        "barSchedule": [],
                        "efficiency": EfficiencyMetricsSchema(
                            materialUtilization=95,
                            standardBarUtilization=100,
                            wastePercentage=settings.wastagePercent,
                            cuttingEfficiency=95,
                            complianceScore=100,
                        ),
                        "compliance": ComplianceSchema(isValid=True, warnings=[], errors=[], score=100),
                        "wasteOptimization": WasteOptimizationSchema(
                            actualWastePercentage=settings.wastagePercent,
                            optimizedWastePercentage=settings.wastagePercent,
                            cuttingPatterns=[],
                            savedMaterialKg=0,
                        ),
                    }
            
            elif row.element == "beam":
                calc_result = calculate_beam_reinforcement(row, settings, rebar_prices, binding_wire_price)
                
                result = {
                    "id": row.id,
                    "name": row.name,
                    "element": row.element,
                    "mainBarSize": row.mainBarSize,
                    "totalBars": calc_result["totalBars"],
                    "totalLengthM": calc_result["totalLengthM"],
                    "totalWeightKg": calc_result["totalWeightKg"],
                    "pricePerKg": calc_result["pricePerKg"],
                    "totalPrice": calc_result["totalPrice"],
                    "bindingWireWeightKg": calc_result["bindingWireWeightKg"],
                    "bindingWirePrice": calc_result["bindingWirePrice"],
                    "number": row.number,
                    "rate": rebar_prices.get(row.mainBarSize, 0),
                    "category": row.category,
                    "reinforcementType": "individual_bars",
                    "breakdown": BreakdownSchema(
                        mainBarsLength=calc_result["mainBarsLength"],
                        distributionBarsLength=calc_result["distributionBarsLength"],
                        stirrupsLength=calc_result["stirrupsLength"],
                        mainBarsCount=calc_result["mainBarsCount"],
                        distributionBarsCount=calc_result["distributionBarsCount"],
                        stirrupsCount=calc_result["stirrupsCount"],
                    ),
                    "weightBreakdownKg": WeightBreakdownSchema(
                        mainBars=round(get_weight(calc_result["mainBarsLength"], row.mainBarSize)),
                        distributionBars=round(get_weight(calc_result["distributionBarsLength"], row.distributionBarSize or row.mainBarSize)),
                        stirrups=round(get_weight(calc_result["stirrupsLength"], row.stirrupSize or "D8")),
                    ),
                    "barSchedule": [],
                    "efficiency": EfficiencyMetricsSchema(
                        materialUtilization=95,
                        standardBarUtilization=100,
                        wastePercentage=settings.wastagePercent,
                        cuttingEfficiency=95,
                        complianceScore=100,
                    ),
                    "compliance": ComplianceSchema(isValid=True, warnings=[], errors=[], score=100),
                    "wasteOptimization": WasteOptimizationSchema(
                        actualWastePercentage=settings.wastagePercent,
                        optimizedWastePercentage=settings.wastagePercent,
                        cuttingPatterns=[],
                        savedMaterialKg=0,
                    ),
                    "requiredSteelAreaMm2": calc_result["requiredSteelAreaMm2"],
                    "providedSteelAreaMm2": calc_result["providedSteelAreaMm2"],
                    "reinforcementRatio": calc_result["reinforcementRatio"],
                }
            else:
                # For other element types, return a basic result (can be extended later)
                result = {
                    "id": row.id,
                    "name": row.name,
                    "element": row.element,
                    "mainBarSize": row.mainBarSize,
                    "totalBars": 0,
                    "totalLengthM": 0,
                    "totalWeightKg": 0,
                    "pricePerKg": 0,
                    "totalPrice": 0,
                    "bindingWireWeightKg": 0,
                    "bindingWirePrice": 0,
                    "number": row.number,
                    "rate": 0,
                    "category": row.category,
                    "reinforcementType": row.reinforcementType,
                    "breakdown": BreakdownSchema(),
                    "weightBreakdownKg": WeightBreakdownSchema(),
                    "barSchedule": [],
                    "efficiency": EfficiencyMetricsSchema(
                        materialUtilization=0,
                        standardBarUtilization=0,
                        wastePercentage=0,
                        cuttingEfficiency=0,
                        complianceScore=0,
                    ),
                    "compliance": ComplianceSchema(isValid=True, warnings=["Element type calculation not yet implemented"], errors=[], score=0),
                    "wasteOptimization": WasteOptimizationSchema(
                        actualWastePercentage=0,
                        optimizedWastePercentage=0,
                        cuttingPatterns=[],
                        savedMaterialKg=0,
                    ),
                }
            
            results.append(result)
            
            # Update totals
            if result.get("reinforcementType") == "mesh":
                totals["totalWeightKg"] += result["totalWeightKg"]
                totals["totalPrice"] += result["totalPrice"]
                totals["totalBars"] += result["totalBars"]
                totals["meshArea"] += result.get("meshResult", {}).get("netArea", 0)
            else:
                totals["totalWeightKg"] += result["totalWeightKg"]
                totals["totalLengthM"] += result["totalLengthM"]
                totals["totalBars"] += result["totalBars"]
                totals["totalPrice"] += result["totalPrice"]
                totals["bindingWireWeightKg"] += result["bindingWireWeightKg"]
                totals["bindingWirePrice"] += result["bindingWirePrice"]
                
                totals["breakdown"]["mainBarsLength"] += result["breakdown"].mainBarsLength or 0
                totals["breakdown"]["distributionBarsLength"] += result["breakdown"].distributionBarsLength or 0
                totals["breakdown"]["stirrupsLength"] += result["breakdown"].stirrupsLength or 0
                totals["breakdown"]["tiesLength"] += result["breakdown"].tiesLength or 0
                
                totals["weightBreakdown"]["mainBars"] += result["weightBreakdownKg"].mainBars or 0
                totals["weightBreakdown"]["distributionBars"] += result["weightBreakdownKg"].distributionBars or 0
                totals["weightBreakdown"]["stirrups"] += result["weightBreakdownKg"].stirrups or 0
                totals["weightBreakdown"]["ties"] += result["weightBreakdownKg"].ties or 0
        
        except Exception as e:
            print(f"Error calculating rebar for {row.name}: {str(e)}")
            continue
    
    return results, totals
