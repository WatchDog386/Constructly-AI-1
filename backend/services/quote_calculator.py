# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from typing import Dict, Any, List, Tuple
from schemas.quote import (
    QuoteCalculateRequestSchema,
    CalculationResultSchema,
    PercentageSchema,
    SubcontractorSchema,
)


def calculate_preliminaries_total(preliminaries: List[Dict[str, Any]]) -> float:
    """Calculate total preliminary costs from sections"""
    total = 0.0
    for section in preliminaries or []:
        if isinstance(section, dict) and "items" in section:
            for item in section["items"]:
                if not item.get("isHeader", False):
                    total += float(item.get("amount", 0))
    return total


def calculate_material_totals(boq_data: List[Dict[str, Any]]) -> float:
    """Calculate total material costs from BOQ"""
    total = 0.0
    for section in boq_data or []:
        if isinstance(section, dict) and "items" in section:
            for item in section["items"]:
                if not item.get("isHeader", False):
                    total += float(item.get("amount", 0))
    return total


def calculate_quote(request: QuoteCalculateRequestSchema) -> CalculationResultSchema:
    """
    Comprehensive quote calculation matching the frontend logic.
    Calculates all cost components and returns total project cost.
    """
    
    # Get percentage settings
    percentage_settings = None
    if request.percentages and len(request.percentages) > 0:
        percentage_settings = request.percentages[0]
    else:
        percentage_settings = PercentageSchema(
            labour=request.labor_percentages,
            overhead=request.overhead_percentages,
            profit=request.profit_percentages,
            contingency=request.contingency_percentages,
            unknowns_contingency=request.unknown_contingency_percentages,
            labourMode="percent",
            overheadMode="percent",
            profitMode="percent",
            contingencyMode="percent",
            unknownMode="percent",
        )

    # Calculate material costs from BOQ
    boq_items = request.boq_data or request.boqData or []
    materials_cost = calculate_material_totals(boq_items)

    # Calculate preliminaries cost
    preliminaries_cost = calculate_preliminaries_total(request.preliminaries or [])

    # Get QS settings with defaults. If it's a Pydantic model, convert to dict
    raw_qs = request.qsSettings
    if raw_qs is None:
        qs_settings = {}
    else:
        try:
            # Pydantic models have .dict()
            qs_settings = raw_qs.dict()
        except Exception:
            # Fallback if it's already a dict-like
            try:
                qs_settings = dict(raw_qs)
            except Exception:
                qs_settings = {}

    # Calculate material profits
    material_profits = 0.0
    if qs_settings.get("financialModes", {}).get("profit") == "percentage":
        material_profits = materials_cost * (percentage_settings.profit / 100)

    # Calculate equipment cost
    equipment_cost = sum(float(item.total_cost) for item in request.equipment)

    # Calculate subcontractor costs and profits
    updated_subcontractors = []
    subcontractor_rates = 0.0
    subcontractor_profit = 0.0

    for sub in request.subcontractors or []:
        total = 0.0
        if sub.subcontractor_payment_plan.lower() == "daily":
            total = float(sub.price) * float(sub.days)
        elif sub.subcontractor_payment_plan.lower() == "full":
            total = float(sub.total)

        # Calculate subcontractor profit
        if qs_settings.get("financialModes", {}).get("profit") == "percentage":
            subcontractor_profit += total * (percentage_settings.profit / 100)

        subcontractor_rates += total
        updated_subcontractors.append(
            SubcontractorSchema(
                **{**sub.dict(), "total": total}
            )
        )

    # Calculate services cost
    services_cost = sum(float(s.price) for s in request.services)

    # Calculate permit cost
    permit_cost_mode = qs_settings.get("financialModes", {}).get("permit_cost")
    permit_cost = (
        request.permit_cost
        if permit_cost_mode == "percentage"
        else qs_settings.get("permit_cost_fixed", 0)
    )

    # Calculate labor cost
    labor_cost = 0.0
    if qs_settings.get("financialModes", {}).get("labour") == "percentage":
        labor_cost = round(
            materials_cost * (percentage_settings.labour / 100)
        )
    else:
        labor_cost = qs_settings.get("labour_fixed", 0)

    # Calculate subtotal based on contract type
    if request.contract_type == "full_contract":
        subtotal_before_extras = (
            materials_cost
            + labor_cost
            + subcontractor_rates
            + preliminaries_cost
        )
    else:
        subtotal_before_extras = (
            labor_cost + preliminaries_cost + subcontractor_rates
        )

    # Calculate overhead
    overhead_mode = qs_settings.get("financialModes", {}).get("overhead")
    overhead_amount = 0.0
    if overhead_mode == "percentage":
        overhead_amount = round(
            subtotal_before_extras * (percentage_settings.overhead / 100)
        )
    else:
        overhead_amount = qs_settings.get("overhead_fixed", 0)

    # Calculate contingency
    contingency_mode = qs_settings.get("financialModes", {}).get("contingency")
    contingency_amount = 0.0
    if contingency_mode == "percentage":
        contingency_amount = round(
            subtotal_before_extras * (percentage_settings.contingency / 100)
        )
    else:
        contingency_amount = qs_settings.get("contingency_fixed", 0)

    # Calculate unknown contingency
    unknown_contingency_mode = qs_settings.get("financialModes", {}).get(
        "unknowns_contingency"
    )
    unknown_contingency_amount = 0.0
    if unknown_contingency_mode == "percentage":
        unknown_contingency_amount = round(
            subtotal_before_extras
            * (percentage_settings.unknowns_contingency / 100)
        )
    else:
        unknown_contingency_amount = qs_settings.get(
            "unknown_contingency_amount", 0
        )

    # Calculate profit
    profit_mode = qs_settings.get("financialModes", {}).get("profit")
    profit_amount = 0.0
    if profit_mode == "percentage":
        profit_amount = round(subcontractor_profit + material_profits)
    else:
        profit_amount = qs_settings.get("profit_fixed", 0)

    # Calculate final totals
    subtotal_with_extras = (
        subtotal_before_extras
        + overhead_amount
        + contingency_amount
        + unknown_contingency_amount
    )
    total_amount = round(subtotal_with_extras + profit_amount)

    return CalculationResultSchema(
        labor_cost=labor_cost,
        equipment_cost=equipment_cost,
        transport_cost=request.transport_costs,
        selected_services_cost=services_cost,
        subcontractors_cost=subcontractor_rates,
        subcontractors_profit=subcontractor_profit,
        material_profits=material_profits,
        distance_km=request.distance_km,
        permit_cost=permit_cost,
        contingency_amount=contingency_amount,
        subtotal=subtotal_before_extras,
        overhead_amount=overhead_amount,
        profit_amount=profit_amount,
        total_amount=total_amount,
        materials_cost=materials_cost,
        preliminariesCost=preliminaries_cost,
        subcontractors=[s for s in updated_subcontractors],
        unknown_contingency_amount=unknown_contingency_amount,
        contract_type=request.contract_type,
        percentages=[percentage_settings],
        labor=[
            {
                "type": "calculated" if percentage_settings.labour else "fixed",
                "percentage": percentage_settings.labour,
                "cost": labor_cost,
            }
        ],
        equipment=[
            {
                "name": item.name,
                "total_cost": item.total_cost,
            }
            for item in request.equipment
        ],
        services=[
            {
                "id": s.id,
                "name": s.name,
                "price": s.price,
            }
            for s in request.services
        ],
    )
