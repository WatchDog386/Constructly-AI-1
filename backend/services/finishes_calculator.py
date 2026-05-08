# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

"""
Internal and external finishes calculator service
Handles material calculations, wastage, and costing for wall finishes
"""

from typing import Dict, List, Optional, Any

EXTERNAL_PLASTER_THICKNESS_MM = 25  # Do not change


def get_walling_rate(finish: Dict[str, Any], prices: List[Dict[str, Any]], finish_type: str = "internal") -> float:
    """
    Get walling material unit rate from materialPrices
    finish_type: "internal" or "external"
    """
    if not finish or not prices:
        return 0
    
    walling_category = next(
        (p for p in prices if p.get("name", "").lower() == "wall-finishes"),
        None
    )
    
    if not walling_category:
        return 0
    
    category_type = walling_category.get("type", {})
    
    # Get materials based on finish type
    if finish_type == "internal":
        all_materials = (
            category_type.get("internalWallingMaterials", []) +
            category_type.get("tilingMaterials", [])
        )
    else:  # external
        all_materials = (
            category_type.get("externalWallingMaterials", []) +
            category_type.get("tilingMaterials", [])
        )
    
    # Find exact material match
    material = next(
        (m for m in all_materials if m.get("name", "").lower() == finish["material"].lower()),
        None
    )
    
    # Fall back to partial match
    if not material:
        material = next(
            (m for m in all_materials if finish["material"].lower() in m.get("name", "").lower()),
            None
        )
    
    if not material:
        return 0
    
    material_types = material.get("type", [])
    if not material_types or not isinstance(material_types, list):
        return 0
    
    return material_types[0].get("price_kes", 0)


def apply_wastage_to_quantity(quantity: float, wastage_percentage: float) -> float:
    """Apply wastage to quantity and round up to 2 decimal places"""
    adjusted_quantity = quantity * (1 + wastage_percentage)
    return round(int(adjusted_quantity * 100 + 0.5) / 100, 2)


def get_wastage_percentage(quote: Optional[Dict[str, Any]]) -> float:
    """Get wastage percentage from quote settings with fallback"""
    if not quote:
        return 0.1
    
    qs_settings = quote.get("qsSettings", {})
    wastage_setting = qs_settings.get("wastageFinishes")
    
    if isinstance(wastage_setting, (int, float)):
        return wastage_setting / 100
    
    if isinstance(wastage_setting, str):
        try:
            return float(wastage_setting) / 100
        except ValueError:
            return 0.1
    
    return 0.1


def calculate_finish(
    finish: Dict[str, Any],
    material_prices: List[Dict[str, Any]],
    wastage_percentage: float,
    finish_type: str = "internal",
) -> Dict[str, Any]:
    """Calculate a single finish material"""
    unit_rate = get_walling_rate(finish, material_prices, finish_type)
    
    # Apply wastage to quantity
    adjusted_quantity = apply_wastage_to_quantity(finish["quantity"], wastage_percentage)
    wastage_quantity = adjusted_quantity - finish["quantity"]
    
    # Calculate costs
    material_cost = finish["quantity"] * unit_rate
    material_cost_with_wastage = adjusted_quantity * unit_rate
    total_wastage_cost = wastage_quantity * unit_rate
    
    return {
        "id": finish["id"],
        "material": finish["material"],
        "quantity": finish["quantity"],
        "adjustedQuantity": adjusted_quantity,
        "unit": finish.get("unit", ""),
        "unitRate": unit_rate,
        "materialCost": material_cost,
        "materialCostWithWastage": material_cost_with_wastage,
        "totalCost": material_cost,
        "totalCostWithWastage": material_cost_with_wastage,
        "wastage": {
            "percentage": wastage_percentage,
            "wastageQuantity": wastage_quantity,
            "totalWastageCost": total_wastage_cost,
        },
    }


def calculate_finishes_totals(calculations: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculate totals across all finishes"""
    totals = {
        "totalArea": 0,
        "totalQuantity": 0,
        "totalAdjustedQuantity": 0,
        "totalMaterialCost": 0,
        "totalMaterialCostWithWastage": 0,
        "totalCost": 0,
        "totalCostWithWastage": 0,
        "wastage": {
            "percentage": 0,
            "totalWastageQuantity": 0,
            "totalWastageCost": 0,
        },
    }
    
    if not calculations:
        return totals
    
    for calc in calculations:
        unit = calc.get("unit", "")
        if unit in ["m²", "m"]:
            totals["totalArea"] += calc["quantity"]
        
        totals["totalQuantity"] += calc["quantity"]
        totals["totalAdjustedQuantity"] += calc["adjustedQuantity"]
        totals["totalMaterialCost"] += calc["materialCost"]
        totals["totalMaterialCostWithWastage"] += calc["materialCostWithWastage"]
        totals["totalCost"] += calc["totalCost"]
        totals["totalCostWithWastage"] += calc["totalCostWithWastage"]
        totals["wastage"]["totalWastageQuantity"] += calc["wastage"]["wastageQuantity"]
        totals["wastage"]["totalWastageCost"] += calc["wastage"]["totalWastageCost"]
    
    # Set wastage percentage from first calculation
    if calculations:
        totals["wastage"]["percentage"] = calculations[0]["wastage"]["percentage"]
    
    return totals


def calculate_internal_finishes_batch(
    finishes: List[Dict[str, Any]],
    material_prices: List[Dict[str, Any]],
    quote: Optional[Dict[str, Any]] = None,
) -> tuple:
    """
    Calculate all internal finishes
    Returns: (calculated_finishes, totals)
    """
    wastage_percentage = get_wastage_percentage(quote)
    
    calculated = [
        calculate_finish(finish, material_prices, wastage_percentage, "internal")
        for finish in finishes
    ]
    
    totals = calculate_finishes_totals(calculated)
    
    return calculated, totals


def calculate_external_finishes_batch(
    finishes: List[Dict[str, Any]],
    material_prices: List[Dict[str, Any]],
    quote: Optional[Dict[str, Any]] = None,
    external_wall_area: float = 0,
    wall_pointing_enabled: bool = False,
) -> tuple:
    """
    Calculate all external finishes
    Adjusts plaster quantity based on fixed thickness (25mm)
    Returns: (calculated_finishes, totals)
    """
    wastage_percentage = get_wastage_percentage(quote)
    
    # Filter and adjust finishes
    processed_finishes = []
    for finish in finishes:
        # Skip plaster if wall pointing is enabled
        if wall_pointing_enabled and finish.get("material", "").lower() == "plaster":
            continue
        
        # Adjust plaster quantity for fixed 25mm thickness
        if finish.get("material", "").lower().startswith("plaster") and external_wall_area > 0:
            # External plaster volume = area × 0.025m (25mm)
            plaster_volume = external_wall_area * (EXTERNAL_PLASTER_THICKNESS_MM / 1000)
            finish = {
                **finish,
                "quantity": plaster_volume,
                "specifications": {
                    **(finish.get("specifications") or {}),
                    "thickness": EXTERNAL_PLASTER_THICKNESS_MM,
                },
            }
        
        processed_finishes.append(finish)
    
    calculated = [
        calculate_finish(finish, material_prices, wastage_percentage, "external")
        for finish in processed_finishes
    ]
    
    totals = calculate_finishes_totals(calculated)
    
    return calculated, totals
