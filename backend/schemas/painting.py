# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from pydantic import BaseModel
from typing import Optional, List, Dict, Any, Literal

# Paint Types
PaintCategory = Literal["emulsion", "enamel", "wood-finish", "metal-finish"]
PaintSubtype = Literal["vinyl-matt", "vinyl-silk", "antibacterial", "eggshell", "gloss", "satin", "semi-gloss"]


# Layer Calculation Schema
class LayerCalculationSchema(BaseModel):
    layerType: str
    material: str
    enabled: bool
    coats: int
    coverage: float
    quantity: float  # raw calculated quantity
    roundedQuantity: float  # rounded to purchasable units
    grossQuantity: float  # with wastage
    unit: str  # "bags" or "litres"
    unitRate: float
    totalCost: float
    totalCostWithWastage: float


# Skimming Config Schema
class SkimmingConfigSchema(BaseModel):
    enabled: bool
    coats: int
    coverage: float


# Undercoat Config Schema
class UndercoatConfigSchema(BaseModel):
    enabled: bool
    coverage: float


# Finishing Paint Config Schema
class FinishingPaintConfigSchema(BaseModel):
    category: PaintCategory
    subtype: PaintSubtype
    coats: int
    coverage: float
    finishType: Optional[str] = None


# Painting Calculations Schema
class PaintingCalculationsSchema(BaseModel):
    skimming: Optional[LayerCalculationSchema] = None
    undercoat: Optional[LayerCalculationSchema] = None
    finishing: Optional[LayerCalculationSchema] = None


# Painting Specification Schema
class PaintingSpecificationSchema(BaseModel):
    id: str
    surfaceArea: float  # m²
    location: Optional[str] = None
    skimming: SkimmingConfigSchema
    undercoat: UndercoatConfigSchema
    finishingPaint: FinishingPaintConfigSchema
    calculations: PaintingCalculationsSchema
    createdAt: str
    updatedAt: str
    finishType: Optional[str] = None
    legacyPaintingData: Optional[Dict[str, Any]] = None


# Painting Totals Schema
class PaintingTotalsSchema(BaseModel):
    totalArea: float
    skimmingBags: float
    skimmingCost: float
    undercoatLitres: float
    undercoatCost: float
    finishingLitres: float
    finishingCost: float
    totalLitres: float
    totalBags: float
    totalCost: float
    totalCostWithWastage: float


# Request Schema
class PaintingCalculateRequestSchema(BaseModel):
    specifications: List[PaintingSpecificationSchema]
    materialPrices: Optional[Dict[str, float]] = None
    wastagePercentage: Optional[float] = 0.1


# Response Schema
class PaintingCalculateResponseSchema(BaseModel):
    specifications: List[PaintingSpecificationSchema]
    totals: PaintingTotalsSchema
    success: bool
    message: str
