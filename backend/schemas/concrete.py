# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from typing import Optional, List
from pydantic import BaseModel


class FoundationStepSchema(BaseModel):
    id: str
    length: str
    width: str
    depth: str
    offset: str


class ConnectionDetailsSchema(BaseModel):
    lapLength: Optional[float] = None
    developmentLength: Optional[float] = None
    hookType: Optional[str] = None
    spliceType: Optional[str] = None


class WaterproofingDetailsSchema(BaseModel):
    includesDPC: bool
    dpcWidth: Optional[str] = None
    dpcMaterial: Optional[str] = None
    dpcSize: Optional[str] = None
    includesPolythene: bool
    polytheneGauge: Optional[str] = None
    includesWaterproofing: bool
    waterproofingType: Optional[str] = None


class SepticTankDetailsSchema(BaseModel):
    capacity: str
    numberOfChambers: int
    wallThickness: str
    baseThickness: str
    coverType: str
    depth: str
    includesBaffles: bool
    includesManhole: bool
    manholeSize: Optional[str] = None


class UndergroundTankDetailsSchema(BaseModel):
    capacity: str
    wallThickness: str
    baseThickness: str
    coverType: str
    includesManhole: bool
    manholeSize: Optional[str] = None
    waterProofingRequired: bool


class SoakPitDetailsSchema(BaseModel):
    diameter: str
    depth: str
    wallThickness: str
    baseThickness: str
    liningType: str
    includesGravel: bool
    gravelDepth: Optional[str] = None
    includesGeotextile: bool


class SoakawayDetailsSchema(BaseModel):
    length: str
    width: str
    depth: str
    wallThickness: str
    baseThickness: str
    includesGravel: bool
    gravelDepth: Optional[str] = None
    includesPerforatedPipes: bool


class ReinforcementSchema(BaseModel):
    mainBarSize: Optional[str] = None
    mainBarSpacing: Optional[str] = None
    distributionBarSize: Optional[str] = None
    distributionBarSpacing: Optional[str] = None
    connectionDetails: Optional[ConnectionDetailsSchema] = None


class ConcreteRowSchema(BaseModel):
    id: str
    name: str
    element: str
    length: str
    width: str
    height: str
    mix: str
    formwork: Optional[str] = None
    category: str
    number: str
    hasConcreteBed: Optional[bool] = False
    bedDepth: Optional[str] = None
    hasAggregateBed: Optional[bool] = False
    aggregateDepth: Optional[str] = None
    hasBlinding: Optional[bool] = False
    blindingDepth: Optional[str] = None
    blindingRatio: Optional[str] = None
    blindingMix: Optional[str] = None
    hasMaramBlinding: Optional[bool] = False
    maramBlindingDepth: Optional[str] = None
    hasAntiTermiteTreatment: Optional[bool] = False
    hasCompaction: Optional[bool] = False
    compactionArea: Optional[str] = None
    hasReturnFill: Optional[bool] = False
    returnFillDepth: Optional[str] = None
    hasBackFill: Optional[bool] = False
    backFillDepth: Optional[str] = None
    foundationType: Optional[str] = None
    clientProvidesWater: Optional[bool] = False
    cementWaterRatio: Optional[str] = None
    isSteppedFoundation: Optional[bool] = False
    foundationSteps: Optional[List[FoundationStepSchema]] = None
    totalFoundationDepth: Optional[str] = None
    waterproofing: Optional[WaterproofingDetailsSchema] = None
    reinforcement: Optional[ReinforcementSchema] = None
    staircaseDetails: Optional[dict] = None
    tankDetails: Optional[dict] = None
    septicTankDetails: Optional[SepticTankDetailsSchema] = None
    undergroundTankDetails: Optional[UndergroundTankDetailsSchema] = None
    soakPitDetails: Optional[SoakPitDetailsSchema] = None
    soakawayDetails: Optional[SoakawayDetailsSchema] = None
    slabArea: Optional[str] = None
    verandahArea: Optional[str] = None
    corridorLobbyArea: Optional[str] = None
    areaSelectionMode: Optional[str] = None
    area: Optional[str] = None
    wallType: Optional[str] = None


class MasonryQSSettingsSchema(BaseModel):
    cementWaterRatio: float = 0.5
    wastageConcrete: float = 15
    wastageWater: float = 10
    aggregateMoistureContentPercent: float = 5
    aggregateAbsorptionPercent: float = 2
    curingWaterRateLM2PerDay: float = 1.5
    curingDays: int = 7
    otherSiteWaterAllowanceLM3: float = 20
    mortarJointThicknessM: float = 0.01
    clientProvidesWater: bool = False


class MaterialSchema(BaseModel):
    id: str
    name: str
    category: str
    price: float
    unit: str
    type: Optional[dict] = None


class ConcreteCalculateRequestSchema(BaseModel):
    rows: List[ConcreteRowSchema]
    materials: List[MaterialSchema]
    settings: MasonryQSSettingsSchema
    quote: Optional[dict] = None


class ConcreteResultSchema(BaseModel):
    id: str
    name: str
    element: str
    number: str
    volumeM3: float
    totalVolume: float
    cementBags: int
    sandM3: float
    stoneM3: float
    formworkM2: float
    bedVolume: Optional[float] = 0
    bedArea: Optional[float] = 0
    aggregateVolume: Optional[float] = 0
    aggregateArea: Optional[float] = 0
    waterRequired: Optional[float] = 0
    waterCost: Optional[float] = 0
    cementWaterRatio: Optional[float] = None
    netCementBags: float
    netSandM3: float
    netStoneM3: float
    netWaterRequiredL: float
    grossCementBags: int
    grossSandM3: float
    grossStoneM3: float
    grossWaterRequiredL: float
    waterMixingL: float
    waterCuringL: float
    waterOtherL: float
    waterAggregateAdjustmentL: float
    materialCost: float
    totalConcreteCost: float
    unitRate: float
    steppedFoundationVolume: Optional[float] = None
    dpcArea: Optional[float] = 0
    dpcCost: Optional[float] = 0
    polytheneArea: Optional[float] = 0
    polytheneCost: Optional[float] = 0
    waterproofingArea: Optional[float] = 0
    waterproofingCost: Optional[float] = 0
    connectionDetails: Optional[ConnectionDetailsSchema] = None
    gravelVolume: Optional[float] = 0
    gravelCost: Optional[float] = 0
    blindingVolume: Optional[float] = 0
    blindingCost: Optional[float] = 0
    maramBlindingVolume: Optional[float] = 0
    maramBlindingCost: Optional[float] = 0
    compactionArea: Optional[float] = 0
    compactionCost: Optional[float] = 0
    antiTermiteTreatmentArea: Optional[float] = 0
    antiTermiteTreatmentCost: Optional[float] = 0
    returnFillVolume: Optional[float] = 0
    returnFillCost: Optional[float] = 0
    backFillVolume: Optional[float] = 0
    backFillCost: Optional[float] = 0
    areaSelectionMode: Optional[str] = None
    area: Optional[float] = None


class ConcreteCalculateTotalsSchema(BaseModel):
    volume: float = 0
    cement: int = 0
    sand: float = 0
    stone: float = 0
    mortarCementBags: int = 0
    formworkM2: float = 0
    mortarSandM3: float = 0
    aggregateVolume: float = 0
    totalBlocks: int = 0
    materialCost: float = 0
    waterRequired: float = 0
    waterCost: float = 0
    totalCost: float = 0
    dpcArea: float = 0
    dpcCost: float = 0
    polytheneArea: float = 0
    polytheneCost: float = 0
    waterproofingArea: float = 0
    waterproofingCost: float = 0
    gravelVolume: float = 0
    gravelCost: float = 0
    blindingVolume: float = 0
    blindingCost: float = 0
    maramBlindingVolume: float = 0
    maramBlindingCost: float = 0
    compactionArea: float = 0
    compactionCost: float = 0
    antiTermiteTreatmentArea: float = 0
    antiTermiteTreatmentCost: float = 0
    returnFillVolume: float = 0
    returnFillCost: float = 0
    backFillVolume: float = 0
    backFillCost: float = 0


class ConcreteCalculateResponseSchema(BaseModel):
    results: List[ConcreteResultSchema]
    totals: ConcreteCalculateTotalsSchema
