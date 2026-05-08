# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import math
from typing import Dict, Any, List, Optional, Tuple
from schemas.electrical import (
    ElectricalSystemSchema,
    MaterialPriceSchema,
    ElectricalCalculationSchema,
    ElectricalTotalsSchema,
    BreakdownSchema,
    EfficiencySchema,
    WastageSchema,
    WastageAdjustmentSchema,
    CableRunSchema,
    ElectricalOutletSchema,
    LightingFixtureSchema,
    DistributionBoardSchema,
)


def get_material_price(
    category: str,
    name: str,
    material_prices: List[Dict[str, Any]],
    options: Optional[Dict[str, Any]] = None,
) -> float:
    """Get material price based on category and specifications"""
    options = options or {}
    price = 0.0

    if category == "cable":
        cable = next(
            (c for c in material_prices if c.get("name", "").lower() == category.lower()),
            None,
        )
        if not cable:
            return 0.0

        cable_types = cable.get("type", [])
        cable_type_name = name.lower() if name else None
        size = options.get("size")

        if not cable_type_name or not size:
            return 0.0

        cable_type_obj = next(
            (c for c in cable_types if c.get("type", "").lower() == cable_type_name),
            None,
        )

        if not cable_type_obj:
            return 0.0

        size_key_mm2 = f"{size} mm²"
        size_key_core = f"{size} core"
        price_kes_per_meter = cable_type_obj.get("price_kes_per_meter", {})

        price = price_kes_per_meter.get(size_key_mm2) or price_kes_per_meter.get(
            size_key_core, 0.0
        )

    elif category == "outlets":
        outlet = next(
            (o for o in material_prices if o.get("name", "").lower() == category.lower()),
            None,
        )
        if not outlet:
            return 0.0

        outlet_types = outlet.get("type", [])
        outlet_type_name = name.lower() if name else None
        rating = options.get("rating")

        if not outlet_type_name or not rating:
            return 0.0

        outlet_type_obj = next(
            (t for t in outlet_types if t.get("type", "").lower() == outlet_type_name),
            None,
        )

        if not outlet_type_obj:
            print(f"No outlet type found for {outlet_type_name}")
            return 0.0

        rating_key = f"{rating} A"
        price_kes_per_unit = outlet_type_obj.get("price_kes_per_unit", {})
        price = price_kes_per_unit.get(rating_key) or price_kes_per_unit.get(
            "default", 0.0
        )

    elif category == "lighting":
        light = next(
            (l for l in material_prices if l.get("name", "").lower() == category.lower()),
            None,
        )

        if not light:
            return 0.0

        light_types = light.get("type", [])
        light_type_name = name.lower() if name else None
        wattage = options.get("wattage")
        control_type = options.get("controlType")

        if not light_type_name or not wattage or not control_type:
            print(
                f"Missing lighting parameters: {light_type_name}, {wattage}, {control_type}"
            )
            return 0.0

        light_type_obj = next(
            (t for t in light_types if t.get("type", "").lower() == light_type_name),
            None,
        )

        if not light_type_obj:
            print(f"No light type found for {light_type_name}")
            return 0.0

        formatted_control_type = (
            control_type.capitalize() if control_type else ""
        )

        key = f"{wattage}W - {formatted_control_type}"
        price_kes_per_unit = light_type_obj.get("price_kes_per_unit", {})
        price = price_kes_per_unit.get(key) or price_kes_per_unit.get("default", 0.0)

    elif category == "distribution-board":
        db_price_item = next(
            (item for item in material_prices if item.get("name", "").lower() == "distribution_board"),
            None,
        )
        db_price = db_price_item.get("price", 0) if db_price_item else 0
        target_rating = options.get("rating", 100)
        target_circuits = options.get("circuits", 12)

        # Calculate price based on DB specifications
        rating_multiplier = target_rating / 100
        circuit_multiplier = target_circuits / 12
        accessories_count = len(options.get("accessories", []))
        accessories_multiplier = 1 + (accessories_count * 0.05)

        price = db_price * rating_multiplier * circuit_multiplier * accessories_multiplier

    return price


def apply_wastage_to_quantity(quantity: float, wastage_percentage: float) -> float:
    """Apply wastage to quantity and round up"""
    adjusted_quantity = quantity * (1 + wastage_percentage)
    return math.ceil(adjusted_quantity)


def calculate_cable_cost(
    cable: CableRunSchema,
    wastage_percentage: float,
    material_prices: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Calculate cable cost with wastage"""
    cost_per_meter = get_material_price(
        "cable", cable.type, material_prices, {"size": cable.size}
    )

    # Apply wastage to quantity and round up
    adjusted_quantity = apply_wastage_to_quantity(cable.quantity, wastage_percentage)
    wastage_amount = adjusted_quantity - cable.quantity

    material_cost = cable.length * adjusted_quantity * cost_per_meter

    return {
        "id": cable.id,
        "materialCost": material_cost,
        "adjustedQuantity": adjusted_quantity,
        "wastageAmount": wastage_amount,
        "originalQuantity": cable.quantity,
    }


def calculate_outlet_cost(
    outlet: ElectricalOutletSchema,
    wastage_percentage: float,
    material_prices: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Calculate outlet cost with wastage"""
    cost_per_unit = get_material_price(
        "outlets", outlet.type, material_prices, {"rating": outlet.rating}
    )

    # Apply wastage to count and round up
    adjusted_count = apply_wastage_to_quantity(outlet.count, wastage_percentage)
    wastage_amount = adjusted_count - outlet.count

    material_cost = adjusted_count * cost_per_unit

    return {
        "id": outlet.id,
        "materialCost": material_cost,
        "adjustedCount": adjusted_count,
        "wastageAmount": wastage_amount,
        "originalCount": outlet.count,
    }


def calculate_lighting_cost(
    light: LightingFixtureSchema,
    wastage_percentage: float,
    material_prices: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Calculate lighting fixture cost with wastage"""
    cost_per_unit = get_material_price(
        "lighting",
        light.type,
        material_prices,
        {"wattage": light.wattage, "controlType": light.controlType},
    )

    # Apply wastage to count and round up
    adjusted_count = apply_wastage_to_quantity(light.count, wastage_percentage)
    wastage_amount = adjusted_count - light.count

    material_cost = adjusted_count * cost_per_unit

    return {
        "id": light.id,
        "materialCost": material_cost,
        "adjustedCount": adjusted_count,
        "wastageAmount": wastage_amount,
        "originalCount": light.count,
    }


def calculate_db_cost(
    db: DistributionBoardSchema,
    wastage_percentage: float,
    material_prices: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Calculate distribution board cost with wastage"""
    base_price = get_material_price(
        "distribution-board",
        "distribution",
        material_prices,
        {
            "type": db.type,
            "rating": db.rating,
            "circuits": db.circuits,
            "accessories": db.accessories,
        },
    )

    # Calculate material cost with wastage
    adjusted_quantity = apply_wastage_to_quantity(1.0, wastage_percentage)
    wastage_amount = adjusted_quantity - 1.0

    material_cost = base_price * adjusted_quantity

    return {
        "materialCost": material_cost,
        "adjustedQuantity": adjusted_quantity,
        "wastageAmount": wastage_amount,
        "basePrice": base_price,
        "originalQuantity": 1.0,
    }


def calculate_power_load(system: ElectricalSystemSchema) -> float:
    """Calculate total power load in kW"""
    lighting_load = sum(
        (light.wattage * light.count) / 1000 for light in system.lighting
    )
    outlet_load = (
        sum(
            (outlet.rating * outlet.count * system.voltage) / 1000
            for outlet in system.outlets
        )
        * 0.7
    )

    return lighting_load + outlet_load


def calculate_efficiency_metrics(system: ElectricalSystemSchema) -> EfficiencySchema:
    """Calculate efficiency metrics for the system"""
    total_cable_length = sum(
        cable.length * cable.quantity for cable in system.cables
    )
    theoretical_length = (len(system.outlets) + len(system.lighting)) * 20
    cable_utilization = (
        (total_cable_length / theoretical_length) * 100
        if theoretical_length > 0
        else 100
    )

    total_circuits = sum(db.circuits for db in system.distributionBoards)
    circuit_efficiency = (
        min(
            100,
            (
                (len(system.outlets) + len(system.lighting)) / total_circuits
            ) * 100,
        )
        if total_circuits > 0
        else 100
    )

    efficient_lights = sum(1 for light in system.lighting if light.wattage <= 20)
    energy_efficiency = (
        (efficient_lights / len(system.lighting)) * 100
        if system.lighting
        else 100
    )

    return EfficiencySchema(
        cableUtilization=min(150, cable_utilization),
        circuitEfficiency=min(100, circuit_efficiency),
        energyEfficiency=energy_efficiency,
    )


def calculate_electrical_system(
    system: ElectricalSystemSchema,
    material_prices: List[Dict[str, Any]],
    wastage_percentage: float,
) -> ElectricalCalculationSchema:
    """Calculate electrical system costs and metrics"""
    # Handle lumpsum case
    if system.isLumpsum and system.lumpsumAmount:
        return ElectricalCalculationSchema(
            id=system.id,
            name=system.name,
            systemType=system.systemType,
            totalCableLength=0,
            totalOutlets=0,
            totalLighting=0,
            materialCost=system.lumpsumAmount,
            totalCost=system.lumpsumAmount,
            breakdown=BreakdownSchema(
                cables=0,
                outlets=0,
                lighting=0,
                distribution=0,
                protection=0,
                accessories=0,
            ),
            efficiency=EfficiencySchema(
                cableUtilization=100,
                circuitEfficiency=100,
                energyEfficiency=100,
            ),
            powerLoad=0,
            wastage=WastageSchema(
                percentage=0,
                adjustedQuantities={"cables": [], "outlets": [], "lighting": []},
                totalWastageItems=0,
            ),
        )

    # Calculate costs with wastage applied
    cable_calculations = [
        calculate_cable_cost(cable, wastage_percentage, material_prices)
        for cable in system.cables
    ]
    cable_material_cost = sum(calc["materialCost"] for calc in cable_calculations)
    total_cable_length = sum(
        cable.length * cable.quantity for cable in system.cables
    )

    outlet_calculations = [
        calculate_outlet_cost(outlet, wastage_percentage, material_prices)
        for outlet in system.outlets
    ]
    outlet_material_cost = sum(calc["materialCost"] for calc in outlet_calculations)
    total_outlets = sum(outlet.count for outlet in system.outlets)

    lighting_calculations = [
        calculate_lighting_cost(light, wastage_percentage, material_prices)
        for light in system.lighting
    ]
    lighting_material_cost = sum(calc["materialCost"] for calc in lighting_calculations)
    total_lighting = sum(light.count for light in system.lighting)

    db_calculations = [
        calculate_db_cost(db, wastage_percentage, material_prices)
        for db in system.distributionBoards
    ]
    db_material_cost = sum(calc["materialCost"] for calc in db_calculations)
    db_wastage_amount = sum(calc["wastageAmount"] for calc in db_calculations)

    material_cost = (
        cable_material_cost
        + outlet_material_cost
        + lighting_material_cost
        + db_material_cost
    )
    total_cost = material_cost
    power_load = calculate_power_load(system)
    efficiency = calculate_efficiency_metrics(system)

    # Calculate wastage details
    total_wastage_items = (
        sum(calc["wastageAmount"] for calc in cable_calculations)
        + sum(calc["wastageAmount"] for calc in outlet_calculations)
        + sum(calc["wastageAmount"] for calc in lighting_calculations)
        + db_wastage_amount
    )

    # Build adjusted quantities
    cable_adjustments = [
        WastageAdjustmentSchema(
            id=calc["id"],
            originalQuantity=calc["originalQuantity"],
            adjustedQuantity=calc["adjustedQuantity"],
            wastageAmount=calc["wastageAmount"],
        )
        for calc in cable_calculations
    ]

    outlet_adjustments = [
        WastageAdjustmentSchema(
            id=calc["id"],
            originalCount=calc["originalCount"],
            adjustedCount=calc["adjustedCount"],
            wastageAmount=calc["wastageAmount"],
        )
        for calc in outlet_calculations
    ]

    lighting_adjustments = [
        WastageAdjustmentSchema(
            id=calc["id"],
            originalCount=calc["originalCount"],
            adjustedCount=calc["adjustedCount"],
            wastageAmount=calc["wastageAmount"],
        )
        for calc in lighting_calculations
    ]

    return ElectricalCalculationSchema(
        id=system.id,
        name=system.name,
        systemType=system.systemType,
        totalCableLength=total_cable_length,
        totalOutlets=total_outlets,
        totalLighting=total_lighting,
        materialCost=material_cost,
        totalCost=total_cost,
        breakdown=BreakdownSchema(
            cables=cable_material_cost,
            outlets=outlet_material_cost,
            lighting=lighting_material_cost,
            distribution=db_material_cost,
            protection=material_cost * 0.03,
            accessories=material_cost * 0.08,
        ),
        efficiency=efficiency,
        powerLoad=power_load,
        wastage=WastageSchema(
            percentage=wastage_percentage,
            adjustedQuantities={
                "cables": [adj.__dict__ for adj in cable_adjustments],
                "outlets": [adj.__dict__ for adj in outlet_adjustments],
                "lighting": [adj.__dict__ for adj in lighting_adjustments],
            },
            totalWastageItems=total_wastage_items,
        ),
    )


def calculate_electrical_batch(
    electrical_systems: List[ElectricalSystemSchema],
    material_prices: List[Dict[str, Any]],
    wastage_percentage: float = 0.1,
) -> Tuple[List[ElectricalCalculationSchema], ElectricalTotalsSchema]:
    """Calculate all electrical systems and return calculations + totals"""
    # Check if lumpsum mode is enabled
    if not electrical_systems:
        empty_totals = ElectricalTotalsSchema(
            totalCableLength=0,
            totalOutlets=0,
            totalLighting=0,
            totalMaterialCost=0,
            totalCost=0,
            totalPowerLoad=0,
            breakdown=BreakdownSchema(
                cables=0,
                outlets=0,
                lighting=0,
                distribution=0,
                protection=0,
                accessories=0,
            ),
            wastage={
                "percentage": wastage_percentage,
                "totalAdjustedItems": 0,
                "totalWastageItems": 0,
            },
        )
        return [], empty_totals

    calculated_results = [
        calculate_electrical_system(system, material_prices, wastage_percentage)
        for system in electrical_systems
    ]

    # Aggregate totals
    totals_dict = {
        "totalCableLength": sum(calc.totalCableLength for calc in calculated_results),
        "totalOutlets": sum(calc.totalOutlets for calc in calculated_results),
        "totalLighting": sum(calc.totalLighting for calc in calculated_results),
        "totalMaterialCost": sum(calc.materialCost for calc in calculated_results),
        "totalCost": sum(calc.totalCost for calc in calculated_results),
        "totalPowerLoad": sum(calc.powerLoad for calc in calculated_results),
        "breakdown": BreakdownSchema(
            cables=sum(calc.breakdown.cables for calc in calculated_results),
            outlets=sum(calc.breakdown.outlets for calc in calculated_results),
            lighting=sum(calc.breakdown.lighting for calc in calculated_results),
            distribution=sum(
                calc.breakdown.distribution for calc in calculated_results
            ),
            protection=sum(
                calc.breakdown.protection for calc in calculated_results
            ),
            accessories=sum(
                calc.breakdown.accessories for calc in calculated_results
            ),
        ),
        "wastage": {
            "percentage": wastage_percentage,
            "totalAdjustedItems": sum(
                int(calc.totalOutlets)
                + int(calc.totalLighting)
                + sum(
                    adj["adjustedQuantity"]
                    for adj in (
                        calc.wastage.adjustedQuantities.get("cables", [])
                        if isinstance(calc.wastage.adjustedQuantities.get("cables"), list)
                        else []
                    )
                )
                for calc in calculated_results
            ),
            "totalWastageItems": sum(
                calc.wastage.totalWastageItems for calc in calculated_results
            ),
        },
    }

    totals = ElectricalTotalsSchema(**totals_dict)

    return calculated_results, totals
