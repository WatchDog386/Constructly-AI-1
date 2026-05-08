# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from pydantic import BaseModel
from typing import Optional, List, Dict, Any


# Finish Element Schema
class FinishElementSchema(BaseModel):
    id: str
    material: str
    quantity: float
    unit: str
    specifications: Optional[Dict[str, Any]] = None


# Finish Calculation Schema
class FinishCalculationSchema(BaseModel):
    id: str
    material: str
    quantity: float
    adjustedQuantity: float
    unit: str
    unitRate: float
    materialCost: float
    materialCostWithWastage: float
    totalCost: float
    totalCostWithWastage: float
    wastage: Dict[str, Any]


# Finish Totals Schema
class FinishTotalsSchema(BaseModel):
    totalArea: float
    totalQuantity: float
    totalAdjustedQuantity: float
    totalMaterialCost: float
    totalMaterialCostWithWastage: float
    totalCost: float
    totalCostWithWastage: float
    wastage: Dict[str, Any]


# Internal Finishes Request Schema
class InternalFinishesCalculateRequestSchema(BaseModel):
    finishes: List[FinishElementSchema]
    materialPrices: List[Dict[str, Any]] = []
    quote: Optional[Dict[str, Any]] = None


# Internal Finishes Response Schema
class InternalFinishesCalculateResponseSchema(BaseModel):
    calculations: List[FinishCalculationSchema]
    totals: FinishTotalsSchema
    success: bool
    message: str


# External Finishes Request Schema
class ExternalFinishesCalculateRequestSchema(BaseModel):
    finishes: List[FinishElementSchema]
    materialPrices: List[Dict[str, Any]] = []
    quote: Optional[Dict[str, Any]] = None
    externalWallArea: float = 0
    wallPointingEnabled: bool = False


# External Finishes Response Schema
class ExternalFinishesCalculateResponseSchema(BaseModel):
    calculations: List[FinishCalculationSchema]
    totals: FinishTotalsSchema
    externalPlasterThickness: int
    success: bool
    message: str
