# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

"""
Painting calculator service
Handles multi-layer painting calculations for construction quotes
"""

from typing import Dict, List, Optional, Any


def calculate_layer_quantity(
    surface_area: float, coats: int, coverage: float, unit: str
) -> Dict[str, float]:
    """
    Calculate quantity required for a layer
    Returns: { raw, rounded }
    """
    raw = (surface_area / coverage) * coats
    
    # Round up to purchasable units
    if unit == "bags":
        rounded = int(raw) if raw == int(raw) else int(raw) + 1
    else:  # litres
        # Round up to nearest 0.5 litre
        rounded = int(raw * 2) / 2 if raw * 2 == int(raw * 2) else (int(raw * 2) + 1) / 2
    
    return {"raw": raw, "rounded": rounded}


def calculate_layer(
    surface_area: float,
    layer_type: str,
    config: Dict[str, Any],
    coverage_rates: Dict[str, float],
    material_price: float,
    wastage_percentage: float = 0.1,
) -> Optional[Dict[str, Any]]:
    """Calculate a single layer"""
    if not config.get("enabled") and layer_type != "finishing":
        return None
    
    material = ""
    coats = 1
    coverage = 0
    unit = "litres"
    
    if layer_type == "skimming":
        material = "Skimming Filler"
        coats = config.get("coats", 2)
        coverage = coverage_rates.get("skimming", 11)
        unit = "bags"
    elif layer_type == "undercoat":
        material = "Undercoat / Covermat"
        coats = 1  # Fixed at 1 coat
        coverage = coverage_rates.get("undercoat", 11)
        unit = "litres"
    elif layer_type == "finishing":
        category = config.get("category", "emulsion")
        subtype = config.get("subtype", "vinyl-matt")
        material = f"{category} - {subtype}"
        coats = config.get("coats", 2)
        coverage = coverage_rates.get("finishPaint", 11)
        unit = "litres"
    
    qty = calculate_layer_quantity(surface_area, coats, coverage, unit)
    raw = qty["raw"]
    rounded = qty["rounded"]
    
    # Apply wastage to gross quantity for pricing
    adjusted_quantity = rounded * (1 + wastage_percentage)
    if unit == "bags":
        gross_quantity = int(adjusted_quantity) if adjusted_quantity == int(adjusted_quantity) else int(adjusted_quantity) + 1
    else:
        gross_quantity = int(adjusted_quantity * 2) / 2 if adjusted_quantity * 2 == int(adjusted_quantity * 2) else (int(adjusted_quantity * 2) + 1) / 2
    
    total_cost = raw * material_price
    total_cost_with_wastage = gross_quantity * material_price
    
    return {
        "layerType": layer_type,
        "material": material,
        "enabled": True,
        "coats": coats,
        "coverage": coverage,
        "quantity": raw,
        "roundedQuantity": rounded,
        "grossQuantity": gross_quantity,
        "unit": unit,
        "unitRate": material_price,
        "totalCost": total_cost,
        "totalCostWithWastage": total_cost_with_wastage,
    }


def calculate_painting_layers(
    spec: Dict[str, Any],
    coverage_rates: Dict[str, float],
    material_prices: Optional[Dict[str, float]] = None,
    wastage_percentage: float = 0.1,
) -> Dict[str, Any]:
    """Calculate all layers for a painting specification"""
    if material_prices is None:
        material_prices = {}
    
    prices = {
        "skimming": material_prices.get("skimming", 0),
        "undercoat": material_prices.get("undercoat", 0),
        "finishing": material_prices.get("finishing", 0),
    }
    
    surface_area = spec.get("surfaceArea", 0)
    
    skimming_calc = None
    if spec.get("skimming", {}).get("enabled") and surface_area > 0:
        skimming_calc = calculate_layer(
            surface_area,
            "skimming",
            spec.get("skimming", {}),
            coverage_rates,
            prices["skimming"],
            wastage_percentage,
        )
    
    undercoat_calc = None
    if spec.get("undercoat", {}).get("enabled") and surface_area > 0:
        undercoat_calc = calculate_layer(
            surface_area,
            "undercoat",
            spec.get("undercoat", {}),
            coverage_rates,
            prices["undercoat"],
            wastage_percentage,
        )
    
    finishing_calc = None
    if surface_area > 0:
        finishing_calc = calculate_layer(
            surface_area,
            "finishing",
            spec.get("finishingPaint", {}),
            coverage_rates,
            prices["finishing"],
            wastage_percentage,
        )
    
    return {
        **spec,
        "calculations": {
            "skimming": skimming_calc,
            "undercoat": undercoat_calc,
            "finishing": finishing_calc,
        },
    }


def calculate_painting_totals(specifications: List[Dict[str, Any]]) -> Dict[str, float]:
    """Calculate totals across all painting surfaces"""
    totals = {
        "totalArea": 0,
        "skimmingBags": 0,
        "skimmingCost": 0,
        "undercoatLitres": 0,
        "undercoatCost": 0,
        "finishingLitres": 0,
        "finishingCost": 0,
        "totalLitres": 0,
        "totalBags": 0,
        "totalCost": 0,
        "totalCostWithWastage": 0,
    }
    
    for spec in specifications:
        totals["totalArea"] += spec.get("surfaceArea", 0)
        
        if spec.get("calculations", {}).get("skimming"):
            skimming = spec["calculations"]["skimming"]
            totals["skimmingBags"] += skimming.get("roundedQuantity", 0)
            totals["skimmingCost"] += skimming.get("totalCostWithWastage", 0)
        
        if spec.get("calculations", {}).get("undercoat"):
            undercoat = spec["calculations"]["undercoat"]
            totals["undercoatLitres"] += undercoat.get("roundedQuantity", 0)
            totals["undercoatCost"] += undercoat.get("totalCostWithWastage", 0)
        
        if spec.get("calculations", {}).get("finishing"):
            finishing = spec["calculations"]["finishing"]
            totals["finishingLitres"] += finishing.get("roundedQuantity", 0)
            totals["finishingCost"] += finishing.get("totalCostWithWastage", 0)
    
    totals["totalLitres"] = totals["undercoatLitres"] + totals["finishingLitres"]
    totals["totalBags"] = totals["skimmingBags"]
    totals["totalCost"] = totals["skimmingCost"] + totals["undercoatCost"] + totals["finishingCost"]
    totals["totalCostWithWastage"] = totals["totalCost"]  # Already includes wastage in layer calc
    
    return totals


def calculate_painting_batch(
    specifications: List[Dict[str, Any]],
    material_prices: Optional[Dict[str, float]] = None,
    wastage_percentage: float = 0.1,
) -> tuple:
    """
    Calculate all painting specifications
    Returns: (calculated_specifications, totals)
    """
    coverage_rates = {
        "skimming": 11,
        "undercoat": 11,
        "finishPaint": 11,
    }
    
    calculated = []
    for spec in specifications:
        calculated_spec = calculate_painting_layers(
            spec,
            coverage_rates,
            material_prices,
            wastage_percentage,
        )
        calculated.append(calculated_spec)
    
    totals = calculate_painting_totals(calculated)
    
    return calculated, totals
