import math
from typing import Dict, List, Optional, Tuple, Any
from schemas.roofing import (
    RoofDefaultsSchema,
    RoofGeometrySchema,
    BuildingInputsSchema,
    TimberCalculationSchema,
    RoofingSheetCalculationSchema,
    RoofBreakdownSchema,
    WastageSchema,
    RoofingCalculationSchema,
    RoofingTotalsSchema,
    RoofStructureInputSchema,
)

# Global Defaults
GLOBAL_DEFAULTS = {
    "roofType": "gable",
    "pitchDegrees": 25,
    "eaveWidthM": 0.8,
    "rasterSpacingMm": 600,
    "trussSpacingMm": 600,
    "structuralTimberWastagePercent": 15,
    "roofingSheetWastagePercent": 15,
    "miscellaneousAllowancePercent": 5,
}


def safe_float(value: Optional[float], default: float = 0.0) -> float:
    """Safely convert value to float with default fallback"""
    if value is None:
        return default
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def degree_to_radian(degrees: float) -> float:
    """Convert degrees to radians"""
    return (degrees * math.pi) / 180


def derive_building_dimensions(
    footprint_area_m2: float, external_perimeter_m: float
) -> Dict[str, float]:
    """
    Derive building dimensions from footprint area and perimeter
    For a rectangular building: A = L × W, P = 2(L + W)
    Solving: L² - (P/2)L + A = 0
    """
    semi_perimeter = external_perimeter_m / 2

    discriminant = semi_perimeter * semi_perimeter - 4 * footprint_area_m2

    if discriminant < 0:
        avg_dimension = external_perimeter_m / 4
        return {"length": avg_dimension, "width": avg_dimension}

    sqrt_discriminant = math.sqrt(discriminant)
    dimension1 = (semi_perimeter + sqrt_discriminant) / 2
    dimension2 = (semi_perimeter - sqrt_discriminant) / 2

    length = max(dimension1, dimension2)
    width = min(dimension1, dimension2)

    return {"length": length, "width": width}


def calculate_projected_roof_area(
    footprint_area_m2: float,
    external_perimeter_m: float,
    eave_width_m: float,
) -> float:
    """projected_roof_area = A + (P × eave_width)"""
    return footprint_area_m2 + external_perimeter_m * eave_width_m


def calculate_effective_roof_area(
    projected_area_m2: float, pitch_degrees: float
) -> float:
    """effective_roof_area = projected_roof_area / cos(pitch)"""
    pitch_rad = degree_to_radian(pitch_degrees)
    return projected_area_m2 / math.cos(pitch_rad)


def calculate_raster_length(
    half_span_m: float, eave_width_m: float, pitch_degrees: float
) -> float:
    """raster_length = (half_span + eave_width) / cos(pitch)"""
    pitch_rad = degree_to_radian(pitch_degrees)
    return (half_span_m + eave_width_m) / math.cos(pitch_rad)


def calculate_wall_plates(
    external_perimeter_m: float,
    internal_perimeter_m: float = 0,
    defaults: Optional[Dict] = None,
) -> TimberCalculationSchema:
    """wall_plate_length = P × (1 + 0.10 wastage), 100 × 50 mm timber"""
    wastage_ratio = 0.1
    perimeter_before_wastage = external_perimeter_m + internal_perimeter_m
    total_length_m = perimeter_before_wastage * (1 + wastage_ratio)

    return TimberCalculationSchema(
        name="Wall Plates",
        sizeXxY="100x50",
        quantityPcs=0,
        lengthPerPieceM=perimeter_before_wastage,
        totalLengthM=perimeter_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=perimeter_before_wastage * wastage_ratio,
        unitLm="m",
    )


def calculate_truss_count(
    building_length_m: float, truss_spacing_mm: float
) -> int:
    """truss_count = ceil(L / truss_spacing)"""
    truss_spacing_m = truss_spacing_mm / 1000
    return max(2, math.ceil(building_length_m / truss_spacing_m))


def calculate_tie_beams(
    truss_count: int, building_width_m: float, defaults: Optional[Dict] = None
) -> TimberCalculationSchema:
    """Tie beams: 100 × 50 mm horizontal members"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    wastage_ratio = defaults.get("structuralTimberWastagePercent", 15) / 100
    total_length_before_wastage = truss_count * building_width_m
    total_length_m = total_length_before_wastage * (1 + wastage_ratio)
    wastage_m = total_length_m - total_length_before_wastage

    return TimberCalculationSchema(
        name="Tie Beams",
        sizeXxY="100x50",
        quantityPcs=0,
        lengthPerPieceM=building_width_m,
        totalLengthM=total_length_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=wastage_m,
        unitLm="m",
    )


def calculate_king_posts(
    truss_count: int,
    half_span_m: float,
    pitch_degrees: float,
    defaults: Optional[Dict] = None,
) -> Optional[TimberCalculationSchema]:
    """King posts: only if enabled"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    pitch_rad = degree_to_radian(pitch_degrees)
    king_post_length_per_truss = half_span_m * math.tan(pitch_rad)
    wastage_ratio = defaults.get("structuralTimberWastagePercent", 15) / 100
    total_length_before_wastage = truss_count * king_post_length_per_truss
    total_length_m = total_length_before_wastage * (1 + wastage_ratio)
    wastage_m = total_length_m - total_length_before_wastage

    return TimberCalculationSchema(
        name="King Posts",
        sizeXxY="100x50",
        quantityPcs=0,
        lengthPerPieceM=king_post_length_per_truss,
        totalLengthM=total_length_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=wastage_m,
        unitLm="m",
    )


def calculate_rafters(
    building_length_m: float,
    raster_spacing_mm: float,
    effective_roof_area_m2: float,
    defaults: Optional[Dict] = None,
) -> TimberCalculationSchema:
    """Rafters: 75 × 50 mm timber"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    raster_spacing_m = raster_spacing_mm / 1000
    raster_count = math.floor(building_length_m / raster_spacing_m) + 1
    rafter_meter_per_m2 = 1.68
    length_per_rafter = effective_roof_area_m2 / building_length_m
    wastage_ratio = defaults.get("structuralTimberWastagePercent", 15) / 100
    total_length_before_wastage = effective_roof_area_m2 * rafter_meter_per_m2
    total_length_m = total_length_before_wastage * (1 + wastage_ratio)
    wastage_m = total_length_m - total_length_before_wastage

    return TimberCalculationSchema(
        name="Rafters",
        sizeXxY="75x50",
        quantityPcs=raster_count,
        lengthPerPieceM=length_per_rafter,
        totalLengthM=total_length_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=wastage_m,
        unitLm="m",
    )


def calculate_purlins(
    raster_length_m: float,
    external_perimeter_m: float,
    purlin_spacing_m: float,
    defaults: Optional[Dict] = None,
) -> TimberCalculationSchema:
    """Purlins: 50 × 50 mm timber"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    purlin_rows = math.ceil(raster_length_m / purlin_spacing_m)
    wastage_ratio = defaults.get("structuralTimberWastagePercent", 15) / 100
    effective_length = external_perimeter_m / 2
    total_length_before_wastage = purlin_rows * effective_length * 2
    total_length_m = total_length_before_wastage * (1 + wastage_ratio)
    wastage_m = total_length_m - total_length_before_wastage

    return TimberCalculationSchema(
        name="Purlins",
        sizeXxY="50x50",
        quantityPcs=0,
        lengthPerPieceM=effective_length * 2,
        totalLengthM=total_length_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=wastage_m,
        unitLm="m",
    )


def calculate_struts(
    truss_count: int, raster_length_m: float, defaults: Optional[Dict] = None
) -> TimberCalculationSchema:
    """Struts: 50 × 50 mm timber, approximately 2 per truss"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    strut_length = raster_length_m / 2
    wastage_ratio = defaults.get("structuralTimberWastagePercent", 15) / 100
    total_length_before_wastage = truss_count * 2 * strut_length
    total_length_m = total_length_before_wastage * (1 + wastage_ratio)
    wastage_m = total_length_m - total_length_before_wastage

    return TimberCalculationSchema(
        name="Struts",
        sizeXxY="50x50",
        quantityPcs=truss_count * 2,
        lengthPerPieceM=strut_length,
        totalLengthM=total_length_before_wastage,
        totalLengthWithWastageM=total_length_m,
        wasteageAllowanceM=wastage_m,
        unitLm="m",
    )


def calculate_gutters(external_perimeter_m: float) -> TimberCalculationSchema:
    """Gutters: run along perimeter, no wastage"""
    return TimberCalculationSchema(
        name="Gutters",
        sizeXxY="Gutter Section",
        quantityPcs=0,
        lengthPerPieceM=external_perimeter_m,
        totalLengthM=external_perimeter_m,
        totalLengthWithWastageM=external_perimeter_m,
        wasteageAllowanceM=0,
        unitLm="m",
    )


def calculate_fascia(external_perimeter_m: float) -> TimberCalculationSchema:
    """Fascia: run along perimeter, no wastage"""
    return TimberCalculationSchema(
        name="Fascia",
        sizeXxY="Fascia Board",
        quantityPcs=0,
        lengthPerPieceM=external_perimeter_m,
        totalLengthM=external_perimeter_m,
        totalLengthWithWastageM=external_perimeter_m,
        wasteageAllowanceM=0,
        unitLm="m",
    )


def calculate_roofing_sheets(
    effective_roof_area_m2: float,
    sheet_effective_cover_width_m: float,
    sheet_length_m: float,
    defaults: Optional[Dict] = None,
) -> RoofingSheetCalculationSchema:
    """Calculate roofing sheet requirements"""
    if defaults is None:
        defaults = GLOBAL_DEFAULTS

    sheet_cover_area_m2 = sheet_effective_cover_width_m * sheet_length_m
    quantity_required = effective_roof_area_m2 / sheet_cover_area_m2
    wastage_ratio = defaults.get("roofingSheetWastagePercent", 15) / 100
    quantity_with_wastage = quantity_required * (1 + wastage_ratio)

    return RoofingSheetCalculationSchema(
        sheetCoverAreaM2=sheet_cover_area_m2,
        quantityRequired=math.ceil(quantity_required),
        quantityWithWastagePercent=math.ceil(quantity_with_wastage),
        wastageAllowancePercent=defaults.get("roofingSheetWastagePercent", 15),
        unitPcs="pcs",
    )


def get_timber_price(material_prices: List[Dict], timber_size: str) -> float:
    """Extract timber price from material prices"""
    if not isinstance(material_prices, list):
        return 0

    roofing_material = next(
        (m for m in material_prices if m.get("name", "").lower() == "roof-covering"),
        None,
    )

    if not roofing_material or not isinstance(roofing_material.get("type"), list):
        return 0

    structural_timber_obj = next(
        (
            item
            for item in roofing_material["type"]
            if isinstance(item.get("structuralTimber"), list)
        ),
        None,
    )

    if not structural_timber_obj:
        return 0

    timber = next(
        (
            t
            for t in structural_timber_obj["structuralTimber"]
            if t.get("size", "").lower() == timber_size.lower()
        ),
        None,
    )

    return timber.get("price_kes", 0) if timber else 0


def get_roofing_sheet_price(
    material_prices: List[Dict], sheet_type: str = "metal-sheet"
) -> float:
    """Extract roofing sheet price from material prices"""
    if not isinstance(material_prices, list):
        return 0

    roofing_material = next(
        (m for m in material_prices if m.get("name", "").lower() == "roof-covering"),
        None,
    )

    if not roofing_material or not isinstance(roofing_material.get("type"), list):
        return 0

    roofing_sheets_obj = next(
        (
            item
            for item in roofing_material["type"]
            if isinstance(item.get("roofingSheets"), list)
        ),
        None,
    )

    if not roofing_sheets_obj:
        return 0

    sheet = next(
        (
            s
            for s in roofing_sheets_obj["roofingSheets"]
            if s.get("type", "").lower() == sheet_type.lower()
        ),
        None,
    )

    return sheet.get("price_kes", 0) if sheet else 0


def get_finishing_price(
    material_prices: List[Dict], finish_type: str, item_type: str
) -> float:
    """Extract finishing (gutter/fascia) price from material prices"""
    if not isinstance(material_prices, list):
        return 0

    roofing_material = next(
        (m for m in material_prices if m.get("name", "").lower() == "roof-covering"),
        None,
    )

    if not roofing_material or not isinstance(roofing_material.get("type"), list):
        return 0

    roofing_finishing_obj = next(
        (
            item
            for item in roofing_material["type"]
            if isinstance(item.get("roofingFinishing"), list)
        ),
        None,
    )

    if not roofing_finishing_obj:
        return 0

    category = next(
        (
            f
            for f in roofing_finishing_obj["roofingFinishing"]
            if f.get("name", "").lower() == finish_type.lower()
        ),
        None,
    )

    if not category or not isinstance(category.get("types"), list):
        return 0

    item = next(
        (t for t in category["types"] if t.get("name", "").lower() == item_type.lower()),
        None,
    )

    return item.get("price_kes", 0) if item else 0


def apply_timber_pricing(
    timber: TimberCalculationSchema, material_prices: List[Dict]
) -> TimberCalculationSchema:
    """Apply pricing to timber calculation"""
    unit_price = get_timber_price(material_prices, timber.sizeXxY)
    total_price = timber.totalLengthM * unit_price
    total_price_with_wastage = timber.totalLengthWithWastageM * unit_price

    timber.unitPrice = unit_price
    timber.totalPrice = total_price
    timber.totalPriceWithWastage = total_price_with_wastage
    return timber


def apply_roofing_sheet_pricing(
    sheets: RoofingSheetCalculationSchema, material_prices: List[Dict]
) -> RoofingSheetCalculationSchema:
    """Apply pricing to roofing sheets"""
    unit_price = get_roofing_sheet_price(material_prices, "metal-sheet")
    total_price = sheets.quantityRequired * unit_price
    total_price_with_wastage = sheets.quantityWithWastagePercent * unit_price

    sheets.unitPrice = unit_price
    sheets.totalPrice = total_price
    sheets.totalPriceWithWastage = total_price_with_wastage
    return sheets


def apply_gutter_pricing(
    gutter: TimberCalculationSchema, material_prices: List[Dict]
) -> TimberCalculationSchema:
    """Apply pricing to gutters"""
    unit_price = get_finishing_price(material_prices, "Gutters", "steel-gutter")
    total_price = gutter.totalLengthM * unit_price
    total_price_with_wastage = gutter.totalLengthWithWastageM * unit_price

    gutter.unitPrice = unit_price
    gutter.totalPrice = total_price
    gutter.totalPriceWithWastage = total_price_with_wastage
    return gutter


def apply_fascia_pricing(
    fascia: TimberCalculationSchema, material_prices: List[Dict]
) -> TimberCalculationSchema:
    """Apply pricing to fascia"""
    unit_price = get_finishing_price(material_prices, "Fascia", "timber-fascia")
    total_price = fascia.totalLengthM * unit_price
    total_price_with_wastage = fascia.totalLengthWithWastageM * unit_price

    fascia.unitPrice = unit_price
    fascia.totalPrice = total_price
    fascia.totalPriceWithWastage = total_price_with_wastage
    return fascia


def resolve_defaults(inputs: BuildingInputsSchema) -> Dict[str, Any]:
    """Merge user inputs with global defaults"""
    return {
        "roofType": inputs.roofType or GLOBAL_DEFAULTS["roofType"],
        "pitchDegrees": inputs.pitchDegrees if inputs.pitchDegrees is not None else GLOBAL_DEFAULTS["pitchDegrees"],
        "eaveWidthM": inputs.eaveWidthM if inputs.eaveWidthM is not None else GLOBAL_DEFAULTS["eaveWidthM"],
        "rasterSpacingMm": inputs.rasterSpacingMm if inputs.rasterSpacingMm is not None else GLOBAL_DEFAULTS["rasterSpacingMm"],
        "trussSpacingMm": inputs.trussSpacingMm if inputs.trussSpacingMm is not None else GLOBAL_DEFAULTS["trussSpacingMm"],
        "structuralTimberWastagePercent": inputs.structuralTimberWastagePercent if inputs.structuralTimberWastagePercent is not None else GLOBAL_DEFAULTS["structuralTimberWastagePercent"],
        "roofingSheetWastagePercent": inputs.roofingSheetWastagePercent if inputs.roofingSheetWastagePercent is not None else GLOBAL_DEFAULTS["roofingSheetWastagePercent"],
        "miscellaneousAllowancePercent": inputs.miscellaneousAllowancePercent if inputs.miscellaneousAllowancePercent is not None else GLOBAL_DEFAULTS["miscellaneousAllowancePercent"],
    }


def calculate_roofing_materials(
    inputs: BuildingInputsSchema, material_prices: List[Dict]
) -> Dict[str, Any]:
    """Main calculation function for roof materials"""
    
    defaults = resolve_defaults(inputs)

    # Calculate roof geometry
    projected_roof_area = calculate_projected_roof_area(
        inputs.footprintAreaM2,
        inputs.externalPerimeterM,
        defaults["eaveWidthM"],
    )

    effective_roof_area = calculate_effective_roof_area(
        projected_roof_area,
        defaults["pitchDegrees"],
    )

    dimensions = derive_building_dimensions(
        inputs.footprintAreaM2,
        inputs.externalPerimeterM,
    )
    half_span = dimensions["width"] / 2

    raster_length = calculate_raster_length(
        half_span,
        defaults["eaveWidthM"],
        defaults["pitchDegrees"],
    )

    geometry = {
        "projectedRoofAreaM2": projected_roof_area,
        "effectiveRoofAreaM2": effective_roof_area,
        "halfSpanM": half_span,
        "rasterLengthM": raster_length,
        "pitchRadians": degree_to_radian(defaults["pitchDegrees"]),
    }

    # Calculate all timber components
    wall_plates = apply_timber_pricing(
        calculate_wall_plates(
            inputs.externalPerimeterM,
            inputs.internalPerimeterM or 0,
            defaults,
        ),
        material_prices,
    )

    truss_count = calculate_truss_count(
        dimensions["length"],
        defaults["trussSpacingMm"],
    )

    tie_beams = apply_timber_pricing(
        calculate_tie_beams(truss_count, dimensions["width"], defaults),
        material_prices,
    )

    king_posts = None
    if inputs.roofTrussTypeKingPost:
        king_posts = apply_timber_pricing(
            calculate_king_posts(
                truss_count,
                half_span,
                defaults["pitchDegrees"],
                defaults,
            ),
            material_prices,
        )

    rafters = apply_timber_pricing(
        calculate_rafters(
            dimensions["length"],
            defaults["rasterSpacingMm"],
            effective_roof_area,
            defaults,
        ),
        material_prices,
    )

    purlins = apply_timber_pricing(
        calculate_purlins(
            raster_length,
            inputs.externalPerimeterM,
            inputs.purlinSpacingM,
            defaults,
        ),
        material_prices,
    )

    struts = apply_timber_pricing(
        calculate_struts(truss_count, raster_length, defaults),
        material_prices,
    )

    gutters = apply_gutter_pricing(
        calculate_gutters(inputs.externalPerimeterM),
        material_prices,
    )

    fascia = apply_fascia_pricing(
        calculate_fascia(inputs.externalPerimeterM),
        material_prices,
    )

    roofing_sheets = apply_roofing_sheet_pricing(
        calculate_roofing_sheets(
            effective_roof_area,
            inputs.roofingSheetEffectiveCoverWidthM,
            inputs.roofingSheetLengthM,
            defaults,
        ),
        material_prices,
    )

    # Calculate totals
    timber_items = [wall_plates, tie_beams, king_posts, rafters, purlins, struts, gutters, fascia]
    timber_items = [item for item in timber_items if item is not None]

    total_timber_cost = sum(item.totalPrice or 0 for item in timber_items)
    total_timber_cost_with_wastage = sum(item.totalPriceWithWastage or 0 for item in timber_items)

    total_sheets_cost = roofing_sheets.totalPrice or 0
    total_sheets_cost_with_wastage = roofing_sheets.totalPriceWithWastage or 0

    total_cost = total_timber_cost + total_sheets_cost
    total_cost_with_wastage = total_timber_cost_with_wastage + total_sheets_cost_with_wastage

    return {
        "defaults": defaults,
        "buildingInputs": inputs,
        "geometry": geometry,
        "wallPlates": wall_plates,
        "tieBeams": tie_beams,
        "kingPosts": king_posts,
        "rafters": rafters,
        "purlins": purlins,
        "struts": struts,
        "gutters": gutters,
        "fascia": fascia,
        "roofingSheets": roofing_sheets,
        "miscellaneousAllowancePercent": defaults["miscellaneousAllowancePercent"],
        "totalCost": total_cost,
        "totalCostWithWastage": total_cost_with_wastage,
    }


def calculate_roofing_batch(
    roof_structures: List[RoofStructureInputSchema],
    material_prices: List[Dict],
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """Calculate roofing for all structures"""
    
    calculations = []

    for roof in roof_structures:
        try:
            building_inputs = BuildingInputsSchema(
                footprintAreaM2=roof.area,
                externalPerimeterM=roof.externalPerimeterM,
                internalPerimeterM=roof.internalPerimeterM,
                roofTrussTypeKingPost=roof.roofTrussTypeKingPost,
                purlinSpacingM=roof.purlinSpacingM,
                roofingSheetEffectiveCoverWidthM=roof.roofingSheetEffectiveCoverWidthM,
                roofingSheetLengthM=roof.roofingSheetLengthM,
                roofType=roof.type,
                pitchDegrees=roof.pitch,
                eaveWidthM=roof.eavesOverhang,
                rasterSpacingMm=roof.rasterSpacingMm,
                trussSpacingMm=roof.trussSpacingMm,
                structuralTimberWastagePercent=roof.structuralTimberWastagePercent,
                roofingSheetWastagePercent=roof.roofingSheetWastagePercent,
                miscellaneousAllowancePercent=roof.miscellaneousAllowancePercent,
            )

            material_breakdown = calculate_roofing_materials(building_inputs, material_prices)

            timber_items = [
                material_breakdown["wallPlates"],
                material_breakdown["tieBeams"],
                material_breakdown["kingPosts"],
                material_breakdown["rafters"],
                material_breakdown["purlins"],
                material_breakdown["struts"],
                material_breakdown["gutters"],
                material_breakdown["fascia"],
            ]
            timber_items = [item for item in timber_items if item is not None]

            total_timber_cost = sum(item.totalPrice or 0 for item in timber_items)
            total_timber_cost_with_wastage = sum(
                item.totalPriceWithWastage or 0 for item in timber_items
            )

            total_sheets_cost = material_breakdown["roofingSheets"].totalPrice or 0
            total_sheets_cost_with_wastage = (
                material_breakdown["roofingSheets"].totalPriceWithWastage or 0
            )

            breakdown = RoofBreakdownSchema(
                timber=total_timber_cost,
                covering=total_sheets_cost,
                wallPlates=material_breakdown["wallPlates"].totalPrice or 0,
                tieBeams=material_breakdown["tieBeams"].totalPrice or 0,
                kingPosts=material_breakdown["kingPosts"].totalPrice or 0 if material_breakdown["kingPosts"] else 0,
                rafters=material_breakdown["rafters"].totalPrice or 0,
                purlins=material_breakdown["purlins"].totalPrice or 0,
                struts=material_breakdown["struts"].totalPrice or 0,
                gutters=material_breakdown["gutters"].totalPrice or 0,
                fascia=material_breakdown["fascia"].totalPrice or 0,
                roofingSheets=total_sheets_cost,
            )

            breakdown_with_wastage = RoofBreakdownSchema(
                timber=total_timber_cost_with_wastage,
                covering=total_sheets_cost_with_wastage,
                wallPlates=material_breakdown["wallPlates"].totalPriceWithWastage or 0,
                tieBeams=material_breakdown["tieBeams"].totalPriceWithWastage or 0,
                kingPosts=material_breakdown["kingPosts"].totalPriceWithWastage or 0 if material_breakdown["kingPosts"] else 0,
                rafters=material_breakdown["rafters"].totalPriceWithWastage or 0,
                purlins=material_breakdown["purlins"].totalPriceWithWastage or 0,
                struts=material_breakdown["struts"].totalPriceWithWastage or 0,
                gutters=material_breakdown["gutters"].totalPriceWithWastage or 0,
                fascia=material_breakdown["fascia"].totalPriceWithWastage or 0,
                roofingSheets=total_sheets_cost_with_wastage,
            )

            calculation = {
                "id": roof.id,
                "name": roof.name,
                "type": roof.type,
                "material": roof.material,
                "area": roof.area,
                "totalTimberVolume": 0,
                "coveringArea": material_breakdown["geometry"]["effectiveRoofAreaM2"],
                "materialCost": total_timber_cost + total_sheets_cost,
                "materialCostWithWastage": total_timber_cost_with_wastage + total_sheets_cost_with_wastage,
                "totalCost": total_timber_cost + total_sheets_cost,
                "totalCostWithWastage": total_timber_cost_with_wastage + total_sheets_cost_with_wastage,
                "breakdown": breakdown,
                "breakdownWithWastage": breakdown_with_wastage,
                "efficiency": {},
                "wastage": WastageSchema(
                    percentage=material_breakdown["miscellaneousAllowancePercent"]
                ),
                # Include full material breakdown for frontend rendering
                "geometry": material_breakdown["geometry"],
                "wallPlates": material_breakdown["wallPlates"],
                "tieBeams": material_breakdown["tieBeams"],
                "kingPosts": material_breakdown["kingPosts"],
                "rafters": material_breakdown["rafters"],
                "purlins": material_breakdown["purlins"],
                "struts": material_breakdown["struts"],
                "gutters": material_breakdown["gutters"],
                "fascia": material_breakdown["fascia"],
                "roofingSheets": material_breakdown["roofingSheets"],
            }

            calculations.append(calculation)

        except Exception as e:
            print(f"Error calculating roofing for {roof.name}: {str(e)}")
            continue

    # Calculate totals
    total_area = sum(roof.area for roof in roof_structures)
    total_covering_area = sum(c["coveringArea"] for c in calculations)
    total_cost = sum(c["totalCost"] for c in calculations)
    total_cost_with_wastage = sum(c["totalCostWithWastage"] for c in calculations)

    breakdown_totals = RoofBreakdownSchema(
        timber=sum(c["breakdown"].timber for c in calculations),
        covering=sum(c["breakdown"].covering for c in calculations),
        wallPlates=sum(c["breakdown"].wallPlates for c in calculations),
        tieBeams=sum(c["breakdown"].tieBeams for c in calculations),
        kingPosts=sum(c["breakdown"].kingPosts for c in calculations),
        rafters=sum(c["breakdown"].rafters for c in calculations),
        purlins=sum(c["breakdown"].purlins for c in calculations),
        struts=sum(c["breakdown"].struts for c in calculations),
        gutters=sum(c["breakdown"].gutters for c in calculations),
        fascia=sum(c["breakdown"].fascia for c in calculations),
        roofingSheets=sum(c["breakdown"].roofingSheets for c in calculations),
    )

    breakdown_with_wastage_totals = RoofBreakdownSchema(
        timber=sum(c["breakdownWithWastage"].timber for c in calculations),
        covering=sum(c["breakdownWithWastage"].covering for c in calculations),
        wallPlates=sum(c["breakdownWithWastage"].wallPlates for c in calculations),
        tieBeams=sum(c["breakdownWithWastage"].tieBeams for c in calculations),
        kingPosts=sum(c["breakdownWithWastage"].kingPosts for c in calculations),
        rafters=sum(c["breakdownWithWastage"].rafters for c in calculations),
        purlins=sum(c["breakdownWithWastage"].purlins for c in calculations),
        struts=sum(c["breakdownWithWastage"].struts for c in calculations),
        gutters=sum(c["breakdownWithWastage"].gutters for c in calculations),
        fascia=sum(c["breakdownWithWastage"].fascia for c in calculations),
        roofingSheets=sum(c["breakdownWithWastage"].roofingSheets for c in calculations),
    )

    totals = {
        "totalArea": total_area,
        "totalTimberVolume": 0,
        "totalCoveringArea": total_covering_area,
        "totalMaterialCost": total_cost,
        "totalMaterialCostWithWastage": total_cost_with_wastage,
        "totalCost": total_cost,
        "totalCostWithWastage": total_cost_with_wastage,
        "breakdown": breakdown_totals,
        "breakdownWithWastage": breakdown_with_wastage_totals,
        "wastage": WastageSchema(percentage=5),
    }

    return calculations, totals
