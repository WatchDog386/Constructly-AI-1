from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any, Literal

# Roof Types
RoofType = Literal["gable", "hip", "pitched", "flat"]

# Roof Material Types
RoofMaterial = Literal[
    "concrete-tiles",
    "clay-tiles",
    "metal-sheets",
    "box-profile",
    "thatch",
    "slate",
    "asphalt-shingles",
]


# Roof Defaults Schema
class RoofDefaultsSchema(BaseModel):
    roofType: RoofType = "gable"
    pitchDegrees: float = 25
    eaveWidthM: float = 0.8
    rasterSpacingMm: float = 600
    trussSpacingMm: float = 600
    structuralTimberWastagePercent: float = 15
    roofingSheetWastagePercent: float = 15
    miscellaneousAllowancePercent: float = 5


# Roof Geometry Schema
class RoofGeometrySchema(BaseModel):
    projectedRoofAreaM2: float
    effectiveRoofAreaM2: float
    halfSpanM: float
    rasterLengthM: float
    pitchRadians: float


# Timber Calculation Schema
class TimberCalculationSchema(BaseModel):
    name: str
    sizeXxY: str
    quantityPcs: int = 0
    quantityWithWastagePercent: int = 0
    lengthPerPieceM: float
    totalLengthM: float
    totalLengthWithWastageM: float
    wasteageAllowanceM: float
    unitLm: str = "m"
    unitPrice: Optional[float] = None
    totalPrice: Optional[float] = None
    totalPriceWithWastage: Optional[float] = None


# Roofing Sheet Calculation Schema
class RoofingSheetCalculationSchema(BaseModel):
    sheetCoverAreaM2: float
    quantityRequired: int
    quantityWithWastagePercent: int
    wastageAllowancePercent: float
    unitPcs: str = "pcs"
    unitPrice: Optional[float] = None
    totalPrice: Optional[float] = None
    totalPriceWithWastage: Optional[float] = None


# Building Inputs Schema
class BuildingInputsSchema(BaseModel):
    footprintAreaM2: float
    externalPerimeterM: float
    internalPerimeterM: Optional[float] = None
    roofTrussTypeKingPost: bool
    purlinSpacingM: float
    roofingSheetEffectiveCoverWidthM: float
    roofingSheetLengthM: float
    roofType: Optional[RoofType] = None
    pitchDegrees: Optional[float] = None
    eaveWidthM: Optional[float] = None
    rasterSpacingMm: Optional[float] = None
    trussSpacingMm: Optional[float] = None
    structuralTimberWastagePercent: Optional[float] = None
    roofingSheetWastagePercent: Optional[float] = None
    miscellaneousAllowancePercent: Optional[float] = None


# Breakdown Schema
class RoofBreakdownSchema(BaseModel):
    timber: float = 0
    covering: float = 0
    wallPlates: float = 0
    tieBeams: float = 0
    kingPosts: float = 0
    rafters: float = 0
    purlins: float = 0
    struts: float = 0
    gutters: float = 0
    fascia: float = 0
    roofingSheets: float = 0
    accessories: Optional[float] = 0
    insulation: Optional[float] = 0
    underlayment: Optional[float] = 0


# Wastage Schema
class WastageSchema(BaseModel):
    percentage: float = 0
    totalAdjustedItems: Optional[int] = 0
    totalWastageItems: Optional[int] = 0


# Roofing Calculation Result Schema
class RoofingCalculationSchema(BaseModel):
    id: str
    name: str
    type: RoofType
    material: RoofMaterial
    area: float
    totalTimberVolume: float = 0
    coveringArea: float
    materialCost: float
    materialCostWithWastage: float
    totalCost: float
    totalCostWithWastage: float
    breakdown: RoofBreakdownSchema
    breakdownWithWastage: RoofBreakdownSchema
    efficiency: Dict[str, Any] = {}
    wastage: WastageSchema
    # Material breakdown details for frontend rendering
    geometry: Optional[RoofGeometrySchema] = None
    wallPlates: Optional[TimberCalculationSchema] = None
    tieBeams: Optional[TimberCalculationSchema] = None
    kingPosts: Optional[TimberCalculationSchema] = None
    rafters: Optional[TimberCalculationSchema] = None
    purlins: Optional[TimberCalculationSchema] = None
    struts: Optional[TimberCalculationSchema] = None
    gutters: Optional[TimberCalculationSchema] = None
    fascia: Optional[TimberCalculationSchema] = None
    roofingSheets: Optional[RoofingSheetCalculationSchema] = None
    model_config = ConfigDict(extra="allow")


# Roofing Totals Schema
class RoofingTotalsSchema(BaseModel):
    totalArea: float = 0
    totalTimberVolume: float = 0
    totalCoveringArea: float = 0
    totalMaterialCost: float = 0
    totalMaterialCostWithWastage: float = 0
    totalCost: float = 0
    totalCostWithWastage: float = 0
    breakdown: RoofBreakdownSchema
    breakdownWithWastage: RoofBreakdownSchema
    wastage: WastageSchema


# Roof Structure Input Schema
class RoofStructureInputSchema(BaseModel):
    id: str
    name: str
    type: RoofType
    material: RoofMaterial
    area: float
    pitch: float
    length: Optional[float] = None
    width: Optional[float] = None
    eavesOverhang: float
    externalPerimeterM: float
    internalPerimeterM: Optional[float] = None
    roofTrussTypeKingPost: bool
    purlinSpacingM: float
    roofingSheetEffectiveCoverWidthM: float
    roofingSheetLengthM: float
    ridgeLength: Optional[float] = None
    rasterSpacingMm: Optional[float] = None
    trussSpacingMm: Optional[float] = None
    structuralTimberWastagePercent: Optional[float] = None
    roofingSheetWastagePercent: Optional[float] = None
    miscellaneousAllowancePercent: Optional[float] = None


# Request Schema
class RoofingCalculateRequestSchema(BaseModel):
    roofStructures: List[RoofStructureInputSchema]
    materialPrices: List[Dict[str, Any]]


# Response Schema
class RoofingCalculateResponseSchema(BaseModel):
    calculations: List[RoofingCalculationSchema]
    totals: RoofingTotalsSchema
    success: bool = True
    message: str = "Roofing calculation completed successfully"
