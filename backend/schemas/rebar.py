from pydantic import BaseModel
from typing import Optional, List, Dict, Any, Literal

# Rebar Sizes Type
RebarSize = Literal["R6", "D6", "D8", "D10", "D12", "D14", "D16", "D18", "D20", "D22", "D25", "D28", "D32", "D36", "D40", "D50"]

# Element Types
ElementType = Literal["slab", "beam", "column", "raft-foundation", "strip-footing", "retaining-wall", "tank"]

# Reinforcement Types
ReinforcementType = Literal["individual_bars", "mesh"]

# Rebar Calculation Modes
RebarCalculationMode = Literal["DETAILED_REBAR_MODE", "NORMAL_REBAR_MODE", "BBS_MODE"]

# Steel Grades
SteelGrade = Literal["415", "500", "550", "600"]

# Area Selection Mode
AreaSelectionMode = Literal["LENGTH_WIDTH", "DIRECT_AREA"]

# Footing Types
FootingType = Literal["isolated", "strip", "combined"]

# Tank Types
TankType = Literal["septic", "underground", "overhead", "water", "circular"]

# Tank Wall Types
TankWallType = Literal["walls", "base", "cover", "all"]

# Retaining Wall Type
RetainingWallType = Literal["cantilever", "gravity", "counterfort"]

# Wall Section
WallSection = Literal["stem", "base", "heel", "toe"]


# Bar Schedule Item Schema
class BarScheduleItemSchema(BaseModel):
    barMark: str
    diameter: float
    shape: str
    cuttingLength: float
    numberRequired: int
    totalLength: float
    weight: float
    bendingInstructions: Optional[str] = None
    bendingDiagram: Optional[str] = None


# Weight Breakdown Schema
class WeightBreakdownSchema(BaseModel):
    mainBars: Optional[float] = 0
    distributionBars: Optional[float] = 0
    stirrups: Optional[float] = 0
    ties: Optional[float] = 0
    wallVerticalBars: Optional[float] = 0
    wallHorizontalBars: Optional[float] = 0
    baseMainBars: Optional[float] = 0
    baseDistributionBars: Optional[float] = 0
    coverMainBars: Optional[float] = 0
    coverDistributionBars: Optional[float] = 0
    stemVerticalBars: Optional[float] = 0
    stemHorizontalBars: Optional[float] = 0
    heelMainBars: Optional[float] = 0
    heelDistributionBars: Optional[float] = 0
    toeMainBars: Optional[float] = 0
    toeDistributionBars: Optional[float] = 0


# Breakdown Schema
class BreakdownSchema(BaseModel):
    mainBarsLength: Optional[float] = 0
    distributionBarsLength: Optional[float] = 0
    stirrupsLength: Optional[float] = 0
    tiesLength: Optional[float] = 0
    mainBarsCount: Optional[int] = 0
    distributionBarsCount: Optional[int] = 0
    stirrupsCount: Optional[int] = 0
    tiesCount: Optional[int] = 0
    wallVerticalBarsLength: Optional[float] = 0
    wallHorizontalBarsLength: Optional[float] = 0
    baseMainBarsLength: Optional[float] = 0
    baseDistributionBarsLength: Optional[float] = 0
    coverMainBarsLength: Optional[float] = 0
    coverDistributionBarsLength: Optional[float] = 0
    wallVerticalBarsCount: Optional[int] = 0
    wallHorizontalBarsCount: Optional[int] = 0
    baseMainBarsCount: Optional[int] = 0
    baseDistributionBarsCount: Optional[int] = 0
    coverMainBarsCount: Optional[int] = 0
    coverDistributionBarsCount: Optional[int] = 0
    stemVerticalBarsLength: Optional[float] = 0
    stemHorizontalBarsLength: Optional[float] = 0
    heelMainBarsLength: Optional[float] = 0
    heelDistributionBarsLength: Optional[float] = 0
    toeMainBarsLength: Optional[float] = 0
    toeDistributionBarsLength: Optional[float] = 0
    stemVerticalBarsCount: Optional[int] = 0
    stemHorizontalBarsCount: Optional[int] = 0
    heelMainBarsCount: Optional[int] = 0
    heelDistributionBarsCount: Optional[int] = 0
    toeMainBarsCount: Optional[int] = 0
    toeDistributionBarsCount: Optional[int] = 0
    weightBreakdownKg: Optional[WeightBreakdownSchema] = None


# Efficiency Metrics
class EfficiencyMetricsSchema(BaseModel):
    materialUtilization: float
    standardBarUtilization: float
    wastePercentage: float
    cuttingEfficiency: float
    complianceScore: float


# Mesh Reinforcement Result
class MeshReinforcementResultSchema(BaseModel):
    totalSheets: int
    totalArea: float
    totalWeight: float
    lapArea: float
    netArea: float
    wastePercentage: float
    productType: Literal["sheet", "roll"]
    rollType: Optional[Literal["2.1x48", "2.4x48"]] = None
    productArea: Optional[float] = None


# Compliance Schema
class ComplianceSchema(BaseModel):
    isValid: bool
    warnings: List[str] = []
    errors: List[str] = []
    score: float


# Waste Optimization Schema
class WasteOptimizationSchema(BaseModel):
    actualWastePercentage: float
    optimizedWastePercentage: float
    cuttingPatterns: List[Dict[str, Any]] = []
    savedMaterialKg: float


# Calculation Input Schema
class RebarCalculateInputSchema(BaseModel):
    id: str
    element: ElementType
    name: str
    length: str
    width: str
    depth: str
    columnHeight: Optional[str] = None
    mainBarSpacing: Optional[str] = "200"
    distributionBarSpacing: Optional[str] = "200"
    mainBarsCount: Optional[str] = None
    distributionBarsCount: Optional[str] = None
    slabLayers: Optional[str] = "1"
    mainBarSize: RebarSize
    distributionBarSize: Optional[RebarSize] = None
    stirrupSize: Optional[RebarSize] = "D8"
    tieSize: Optional[RebarSize] = "D8"
    stirrupSpacing: Optional[str] = "200"
    tieSpacing: Optional[str] = "250"
    category: str = "superstructure"
    number: str = "1"
    reinforcementType: ReinforcementType = "individual_bars"
    meshGrade: Optional[str] = "A142"
    meshSheetWidth: Optional[str] = None
    meshSheetLength: Optional[str] = None
    meshLapLength: Optional[str] = None
    brcProductType: Optional[Literal["sheet", "roll"]] = None
    brcRollType: Optional[Literal["2.1x48", "2.4x48"]] = "2.1x48"
    footingType: Optional[FootingType] = None
    longitudinalBars: Optional[str] = None
    transverseBars: Optional[str] = None
    topReinforcement: Optional[str] = None
    bottomReinforcement: Optional[str] = None
    tankType: Optional[TankType] = None
    tankShape: Optional[Literal["rectangular", "circular"]] = None
    wallThickness: Optional[str] = None
    baseThickness: Optional[str] = None
    coverThickness: Optional[str] = None
    includeCover: Optional[bool] = False
    wallVerticalBarSize: Optional[RebarSize] = None
    wallHorizontalBarSize: Optional[RebarSize] = None
    wallVerticalSpacing: Optional[str] = None
    wallHorizontalSpacing: Optional[str] = None
    baseMainBarSize: Optional[RebarSize] = None
    baseDistributionBarSize: Optional[RebarSize] = None
    baseMainSpacing: Optional[str] = None
    baseDistributionSpacing: Optional[str] = None
    coverMainBarSize: Optional[RebarSize] = None
    coverDistributionBarSize: Optional[RebarSize] = None
    coverMainSpacing: Optional[str] = None
    coverDistributionSpacing: Optional[str] = None
    retainingWallType: Optional[RetainingWallType] = None
    heelLength: Optional[str] = None
    toeLength: Optional[str] = None
    stemVerticalBarSize: Optional[RebarSize] = None
    stemHorizontalBarSize: Optional[RebarSize] = None
    stemVerticalSpacing: Optional[str] = None
    stemHorizontalSpacing: Optional[str] = None
    rebarCalculationMode: Optional[RebarCalculationMode] = None
    steelIntensityKgPerM3: Optional[str] = None
    concreteVolumeM3: Optional[float] = None
    steelGrade: Optional[SteelGrade] = None
    areaSelectionMode: Optional[AreaSelectionMode] = "LENGTH_WIDTH"
    area: Optional[str] = None


# QS Settings Schema
class RebarQSSettingsSchema(BaseModel):
    wastagePercent: float = 5
    bindingWirePercent: float = 2
    standardBarLength: float = 12
    lapLengthFactor: float = 50
    developmentLengthFactor: float = 50
    slabCover: float = 0.025
    beamCover: float = 0.040
    columnCover: float = 0.040
    foundationCover: float = 0.075
    beamMainReinforcementRatio: float = 0.02
    beamDistributionReinforcementRatio: float = 0.0015
    columnReinforcementRatio: float = 0.01
    stripFootingMainReinforcementRatio: float = 0.0012
    stripFootingDistributionReinforcementRatio: float = 0.0012
    minSlabBars: int = 4
    minBeamMainBars: int = 2
    minBeamDistributionBars: int = 2
    minColumnBars: int = 4
    minStripFootingBars: int = 3
    optimizeCutting: bool = True
    allowMultipleStandardLengths: bool = False
    meshWastagePercent: float = 5
    standardMeshLap: float = 0.15
    tankWallReinforcementRatio: float = 0.003
    tankBaseReinforcementRatio: float = 0.002
    tankCoverReinforcementRatio: float = 0.001
    minTankWallBars: int = 2
    minTankBaseBars: int = 2
    minTankCoverBars: int = 2
    retainingWallStemReinforcementRatio: float = 0.003
    retainingWallBaseReinforcementRatio: float = 0.002
    retainingWallHeelReinforcementRatio: float = 0.002
    retainingWallToeReinforcementRatio: float = 0.001
    minRetainingWallStemBars: int = 2
    minRetainingWallBaseBars: int = 2
    minRetainingWallHeelBars: int = 2
    minRetainingWallToeBars: int = 2


# Result Schema
class RebarCalculateResultSchema(BaseModel):
    id: str
    name: str
    element: ElementType
    mainBarSize: str
    totalBars: int
    totalLengthM: float
    totalWeightKg: float
    pricePerKg: float
    totalPrice: float
    bindingWireWeightKg: float
    bindingWirePrice: float
    number: str
    rate: float
    category: str
    reinforcementType: ReinforcementType
    breakdown: BreakdownSchema
    weightBreakdownKg: WeightBreakdownSchema
    barSchedule: List[BarScheduleItemSchema]
    efficiency: EfficiencyMetricsSchema
    compliance: ComplianceSchema
    wasteOptimization: WasteOptimizationSchema
    requiredSteelAreaMm2: Optional[float] = None
    providedSteelAreaMm2: Optional[float] = None
    reinforcementRatio: Optional[float] = None
    meshResult: Optional[MeshReinforcementResultSchema] = None
    meshPricePerSqm: Optional[float] = None
    meshTotalPrice: Optional[float] = None
    footingType: Optional[FootingType] = None
    rebarCalculationMode: Optional[RebarCalculationMode] = None
    steelIntensityKgPerM3: Optional[float] = None
    concreteVolumeM3: Optional[float] = None
    steelGrade: Optional[SteelGrade] = None
    areaSelectionMode: Optional[AreaSelectionMode] = None
    area: Optional[float] = None


# Request Schema for batch calculation
class RebarCalculateRequestSchema(BaseModel):
    rows: List[RebarCalculateInputSchema]
    settings: RebarQSSettingsSchema
    region: str
    rebarPrices: Dict[str, float]  # Price per kg for each rebar size
    bindingWirePrice: float
    meshPrices: Dict[str, float]  # Price per m² for mesh


# Response Schema
class RebarCalculateResponseSchema(BaseModel):
    results: List[RebarCalculateResultSchema]
    totals: Dict[str, Any]
    success: bool = True
    message: str = "Rebar calculation completed successfully"
