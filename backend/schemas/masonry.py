# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from pydantic import BaseModel
from typing import Optional, List, Dict, Any, Literal

# Rebar size type
RebarSize = Literal["R6", "D6", "D8", "D10", "D12", "D14", "D16", "D18", "D20", "D22", "D25", "D28", "D32", "D36", "D40", "D50"]

# Door interface
class DoorSchema(BaseModel):
    sizeType: Optional[str] = None
    standardSize: Optional[str] = None
    price: Optional[float] = None
    custom: Optional[Dict[str, Any]] = None
    type: Optional[str] = None
    count: Optional[int] = 1
    wallThickness: Optional[float] = None
    frame: Optional[Dict[str, Any]] = None
    architrave: Optional[Dict[str, Any]] = None
    quarterRound: Optional[Dict[str, Any]] = None
    ironmongery: Optional[Dict[str, Any]] = None
    transom: Optional[Dict[str, Any]] = None
    
    class Config:
        extra = "allow"

# Window interface
class WindowSchema(BaseModel):
    sizeType: Optional[str] = None
    standardSize: Optional[str] = None
    price: Optional[float] = None
    custom: Optional[Dict[str, Any]] = None
    type: Optional[str] = None
    count: Optional[int] = 1
    wallThickness: Optional[float] = None
    frame: Optional[Dict[str, Any]] = None
    architrave: Optional[Dict[str, Any]] = None
    quarterRound: Optional[Dict[str, Any]] = None
    ironmongery: Optional[Dict[str, Any]] = None
    glazing: Optional[Dict[str, Any]] = None
    glassType: Optional[str] = None
    glassThickness: Optional[int] = None
    span: Optional[float] = None
    isGlassUnderSized: Optional[bool] = None
    recommendedGlassThickness: Optional[int] = None
    
    class Config:
        extra = "allow"

# Wall section with doors/windows
class WallSectionSchema(BaseModel):
    type: Literal["external", "internal"]
    doors: Optional[List[Any]] = []  # Accept any door structure
    windows: Optional[List[Any]] = []  # Accept any window structure
    blockType: Optional[str] = None
    thickness: Optional[float] = None
    plaster: Optional[Literal["None", "One Side", "Both Sides"]] = "None"
    customBlockName: Optional[str] = None
    customBlockLength: Optional[float] = None
    customBlockHeight: Optional[float] = None
    customBlockPrice: Optional[float] = None

    class Config:
        # Allow extra fields for flexibility
        extra = "allow"

# Wall dimensions
class DimensionsSchema(BaseModel):
    externalWallPerimiter: Optional[float] = 0
    internalWallPerimiter: Optional[float] = 0
    externalWallHeight: Optional[float] = 0
    internalWallHeight: Optional[float] = 0
    length: Optional[float] = 0
    width: Optional[float] = 0
    
    class Config:
        extra = "allow"

# Wall properties (shared across all walls)
class WallPropertiesSchema(BaseModel):
    externalBlockType: Optional[str] = "Standard Block"
    internalBlockType: Optional[str] = "Standard Block"
    plaster: Optional[Literal["None", "One Side", "Both Sides"]] = "None"
    
    class Config:
        extra = "allow"

# Masonry QS settings
class MasonryQSSettingsSchema(BaseModel):
    wastageConcrete: float = 10
    wastageReinforcement: float = 10
    wastageMasonry: float = 5
    wastageRoofing: float = 10
    wastageFinishes: float = 10
    wastageFinishesFlooring: float = 10
    wastageFinishesWalls: float = 10
    wastageFinishesCeiling: float = 10
    wastageFinishesOthers: float = 10
    wastageElectricals: float = 10
    labour_fixed: float = 0
    overhead_fixed: float = 0
    profit_fixed: float = 0
    contingency_fixed: float = 0
    permit_cost_fixed: float = 0
    unknowns_contingency_fixed: float = 0
    financialModes: Optional[Dict[str, str]] = None
    wastageWater: float = 10
    wastagePlumbing: float = 10
    clientProvidesWater: bool = False
    cementWaterRatio: str = "1:0.55"
    sandMoistureContentPercent: float = 5
    otherSiteWaterAllowanceLM3: float = 2
    aggregateMoistureContentPercent: float = 5
    aggregateAbsorptionPercent: float = 1
    curingWaterRateLM2PerDay: float = 20
    curingDays: int = 7
    mortarJointThicknessM: float = 0.015
    includesLintels: bool = False
    includesReinforcement: bool = False
    includesDPC: bool = False
    includesScaffolding: bool = False
    includesMovementJoints: bool = False
    includesWasteRemoval: bool = False
    includesRingBeams: bool = False
    lintelDepth: float = 0.3
    lintelWidth: float = 0.23
    ringBeamDepth: Optional[float] = 0.3
    ringBeamWidth: Optional[float] = 0.23
    reinforcementSpacing: float = 0.6
    verticalReinforcementSpacing: float = 0.6
    DPCWidth: float = 0.23
    movementJointSpacing: float = 3
    scaffoldingDailyRate: float = 5000
    wasteRemovalRate: float = 5000
    concreteMixRatio: str = "1:2:4"
    concreteWaterCementRatio: float = 0.55
    lintelRebarSize: RebarSize = "D12"
    verticalRebarSize: RebarSize = "D12"
    bedJointRebarSize: RebarSize = "D6"
    ringBeamRebarSize: Optional[RebarSize] = "D12"
    ringBeamMainBarsCount: Optional[int] = 4
    ringBeamStirrupSize: Optional[RebarSize] = "D6"
    ringBeamStirrupSpacing: Optional[float] = 0.3
    developmentLengthFactor: Optional[float] = 50
    lapLengthFactor: Optional[float] = 50
    mortarRatio: Optional[str] = "1:4"
    plaster_ratio: Optional[str] = "1:4"

# Request schema
class MasonryCalculateRequestSchema(BaseModel):
    wallDimensions: DimensionsSchema
    wallSections: List[WallSectionSchema]
    wallProperties: WallPropertiesSchema
    qsSettings: Any = {}  # Accept any dict instead of strict schema
    materialPrices: Optional[Any] = None  # Accept any format (List or Dict)
    userMaterialPrices: Optional[Any] = None  # Accept any format
    regionalMultipliers: Optional[Any] = None  # Accept any format
    userRegion: str = "default"
    mortarRatio: Optional[str] = None
    joint_thickness: Optional[float] = None

    class Config:
        # Allow extra fields
        extra = "allow"

# Calculation totals response
class CalculationTotalsSchema(BaseModel):
    netArea: float = 0
    netBlocks: float = 0
    netBlocksFeet: float = 0
    netMortar: float = 0
    netPlaster: float = 0
    netCement: float = 0
    netSand: float = 0
    netWater: float = 0
    netDoors: float = 0
    netWindows: float = 0
    netDoorFrames: float = 0
    netWindowFrames: float = 0
    grossArea: float = 0
    grossBlocks: float = 0
    grossBlocksFeet: float = 0
    grossMortar: float = 0
    grossPlaster: float = 0
    grossCement: float = 0
    grossSand: float = 0
    grossWater: float = 0
    grossDoors: float = 0
    grossWindows: float = 0
    grossDoorFrames: float = 0
    grossWindowFrames: float = 0
    netBlocksCost: float = 0
    netMortarCost: float = 0
    netPlasterCost: float = 0
    netWaterCost: float = 0
    netDoorsCost: float = 0
    netWindowsCost: float = 0
    netDoorFramesCost: float = 0
    netWindowFramesCost: float = 0
    netOpeningsCost: float = 0
    netTotalCost: float = 0
    grossBlocksCost: float = 0
    grossMortarCost: float = 0
    grossPlasterCost: float = 0
    grossWaterCost: float = 0
    grossDoorsCost: float = 0
    grossWindowsCost: float = 0
    grossDoorFramesCost: float = 0
    grossWindowFramesCost: float = 0
    grossOpeningsCost: float = 0
    grossTotalCost: float = 0
    waterPrice: float = 0
    netConcrete: float = 0
    grossConcrete: float = 0
    netConcreteCement: float = 0
    grossConcreteCement: float = 0
    netConcreteSand: float = 0
    grossConcreteSand: float = 0
    netReinforcementKg: float = 0
    netReinforcementBars: float = 0
    grossReinforcementKg: float = 0
    grossReinforcementBars: float = 0
    netConcreteBallast: float = 0
    netDPC: float = 0
    grossDPC: float = 0
    netSealantLiters: float = 0
    grossSealantLiters: float = 0
    grossConcreteBallast: float = 0
    netConcreteWater: float = 0
    grossConcreteWater: float = 0
    breakdown: List[Dict[str, Any]] = []
    netLintelsCost: float = 0
    grossLintelsCost: float = 0
    netLintelRebar: float = 0
    grossLintelRebar: float = 0
    netLintelRebarCost: float = 0
    grossLintelRebarCost: float = 0
    netLintelConcrete: Optional[float] = 0
    grossLintelConcrete: Optional[float] = 0
    netRingBeamsCost: Optional[float] = 0
    grossRingBeamsCost: Optional[float] = 0
    netRingBeamRebar: Optional[float] = 0
    grossRingBeamRebar: Optional[float] = 0
    netRingBeamRebarCost: Optional[float] = 0
    grossRingBeamRebarCost: Optional[float] = 0
    netRingBeamConcrete: Optional[float] = 0
    grossRingBeamConcrete: Optional[float] = 0
    netWallRebar: float = 0
    grossWallRebar: float = 0
    netWallRebarCost: float = 0
    grossWallRebarCost: float = 0
    netDPCArea: float = 0
    grossDPCArea: float = 0
    netDPCCost: float = 0
    grossDPCCost: float = 0
    netMovementJoints: float = 0
    grossMovementJoints: float = 0
    netMovementJointsCost: float = 0
    grossMovementJointsCost: float = 0
    netScaffoldingArea: float = 0
    grossScaffoldingArea: float = 0
    netScaffoldingCost: float = 0
    grossScaffoldingCost: float = 0
    netWasteVolume: float = 0
    grossWasteVolume: float = 0
    netWasteRemovalCost: float = 0
    grossWasteRemovalCost: float = 0
    netDoorArchitraveCost: float = 0
    grossDoorArchitraveCost: float = 0
    netWindowArchitraveCost: float = 0
    grossWindowArchitraveCost: float = 0
    netDoorArchitraveQty: float = 0
    grossDoorArchitraveQty: float = 0
    netWindowArchitraveQty: float = 0
    grossWindowArchitraveQty: float = 0
    netDoorQuarterRoundCost: float = 0
    grossDoorQuarterRoundCost: float = 0
    netDoorQuarterRoundQty: float = 0
    grossDoorQuarterRoundQty: float = 0
    netDoorIronmongCost: float = 0
    grossDoorIronmongCost: float = 0
    netDoorIronmongQty: float = 0
    grossDoorIronmongQty: float = 0
    netDoorTransomCost: float = 0
    grossDoorTransomCost: float = 0
    netDoorTransomQty: float = 0
    grossDoorTransomQty: float = 0
    netWindowGlassArea: float = 0
    grossWindowGlassArea: float = 0
    netWindowPuttyLength: float = 0
    grossWindowPuttyLength: float = 0
    netWindowGlassCost: float = 0
    grossWindowGlassCost: float = 0
    netWindowPuttyCost: float = 0
    grossWindowPuttyCost: float = 0
    netTransomGlassArea: float = 0
    grossTransomGlassArea: float = 0
    netTransomPuttyLength: float = 0
    grossTransomPuttyLength: float = 0
    netTransomGlassCost: float = 0
    grossTransomGlassCost: float = 0
    netTransomPuttyCost: float = 0
    grossTransomPuttyCost: float = 0
    professionalElementsTotalCost: float = 0
    hoopIronLength: float = 0
    hoopIronCoils: float = 0

# Response schema
class MasonryCalculateResponseSchema(BaseModel):
    results: CalculationTotalsSchema
    success: bool = True
    message: str = "Masonry calculation completed successfully"
