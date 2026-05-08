# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class CableRunSchema(BaseModel):
    id: str
    type: str  # NYM-J, PVC/PVC, XLPE, etc.
    size: float  # mm²
    length: float  # meters
    quantity: float
    circuit: str
    protection: str
    installationMethod: str  # surface, concealed, underground, trunking


class ElectricalOutletSchema(BaseModel):
    id: str
    type: str  # power-socket, light-switch, dimmer-switch, etc.
    count: float
    location: str
    circuit: str
    rating: float  # Amps
    gang: float
    mounting: str  # surface or flush


class LightingFixtureSchema(BaseModel):
    id: str
    type: str  # led-downlight, fluorescent, etc.
    count: float
    location: str
    circuit: str
    wattage: float
    controlType: str  # switch, dimmer, sensor, smart
    emergency: bool


class DistributionBoardSchema(BaseModel):
    id: str
    type: str  # main or sub
    circuits: float
    rating: float  # Amps
    mounting: str  # surface or flush
    accessories: List[str]


class ElectricalSystemSchema(BaseModel):
    id: str
    name: str
    systemType: str
    cables: List[CableRunSchema]
    outlets: List[ElectricalOutletSchema]
    lighting: List[LightingFixtureSchema]
    distributionBoards: List[DistributionBoardSchema]
    protectionDevices: List[Any]
    isLumpsum: bool
    lumpsumAmount: Optional[float] = None
    voltage: float


class MaterialPriceSchema(BaseModel):
    name: str
    type: Optional[List[Dict[str, Any]]] = None
    price: Optional[float] = None


class ElectricalCalculateRequestSchema(BaseModel):
    electricalSystems: List[ElectricalSystemSchema]
    materialPrices: List[MaterialPriceSchema]
    wastagePercentage: Optional[float] = 0.1
    quoteSettings: Optional[Dict[str, Any]] = None


class WastageAdjustmentSchema(BaseModel):
    id: str
    originalQuantity: Optional[float] = None
    adjustedQuantity: Optional[float] = None
    originalCount: Optional[float] = None
    adjustedCount: Optional[float] = None
    wastageAmount: float


class BreakdownSchema(BaseModel):
    cables: float
    outlets: float
    lighting: float
    distribution: float
    protection: float
    accessories: float


class EfficiencySchema(BaseModel):
    cableUtilization: float
    circuitEfficiency: float
    energyEfficiency: float


class WastageSchema(BaseModel):
    percentage: float
    adjustedQuantities: Dict[str, List[WastageAdjustmentSchema]]
    totalWastageItems: float


class ElectricalCalculationSchema(BaseModel):
    id: str
    name: str
    systemType: str
    totalCableLength: float
    totalOutlets: float
    totalLighting: float
    materialCost: float
    totalCost: float
    breakdown: BreakdownSchema
    efficiency: EfficiencySchema
    powerLoad: float
    wastage: WastageSchema


class ElectricalTotalsSchema(BaseModel):
    totalCableLength: float
    totalOutlets: float
    totalLighting: float
    totalMaterialCost: float
    totalCost: float
    totalPowerLoad: float
    breakdown: BreakdownSchema
    wastage: Dict[str, Any]


class ElectricalCalculateResponseSchema(BaseModel):
    calculations: List[ElectricalCalculationSchema]
    totals: ElectricalTotalsSchema
