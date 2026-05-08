# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class EquipmentItemSchema(BaseModel):
    name: str
    total_cost: float
    equipment_type_id: str
    rate_per_unit: Optional[float] = None
    usage_quantity: float
    usage_unit: str


class PercentageSchema(BaseModel):
    labour: float
    overhead: float
    profit: float
    contingency: float
    unknowns_contingency: float
    labourMode: str = "percent"
    overheadMode: str = "percent"
    profitMode: str = "percent"
    contingencyMode: str = "percent"
    unknownMode: str = "percent"


class AdditionalServiceSchema(BaseModel):
    id: str
    name: str
    price: float


class SubcontractorSchema(BaseModel):
    id: str
    name: str
    subcontractor_payment_plan: str
    price: float
    days: float
    total: float


class PreliminaryItemSchema(BaseModel):
    isHeader: bool
    amount: float = 0.0


class PreliminarySectionSchema(BaseModel):
    items: List[PreliminaryItemSchema]


class BOQItemSchema(BaseModel):
    isHeader: bool
    amount: float = 0.0


class BOQSectionSchema(BaseModel):
    items: List[BOQItemSchema]


class QSSettingsSchema(BaseModel):
    financialModes: Optional[Dict[str, str]] = None
    labour_fixed: Optional[float] = None
    overhead_fixed: Optional[float] = None
    contingency_fixed: Optional[float] = None
    profit_fixed: Optional[float] = None
    unknown_contingency_amount: Optional[float] = None
    permit_cost_fixed: Optional[float] = None


class QuoteCalculateRequestSchema(BaseModel):
    # Core quote info
    include_wastage: bool = False
    location: str
    region: str
    distance_km: float = 0
    permit_cost: float = 0
    contract_type: str = "full_contract"
    
    # Financial data
    boq_data: List[BOQSectionSchema] = []
    boqData: List[BOQSectionSchema] = []
    equipment: List[EquipmentItemSchema]
    services: List[AdditionalServiceSchema]
    subcontractors: List[SubcontractorSchema]
    preliminaries: List[PreliminarySectionSchema]
    percentages: Optional[List[PercentageSchema]] = None
    
    # Legacy percentage fields
    labor_percentages: float = 0
    overhead_percentages: float = 0
    profit_percentages: float = 0
    contingency_percentages: float = 0
    unknown_contingency_percentages: float = 0
    
    # Settings
    qsSettings: Optional[QSSettingsSchema] = None
    transport_costs: float = 0


class CalculationResultSchema(BaseModel):
    labor_cost: float
    subcontractors_profit: float
    subcontractors_cost: float
    material_profits: float
    equipment_cost: float
    transport_cost: float
    selected_services_cost: float
    distance_km: float
    permit_cost: float
    contract_type: str
    contingency_amount: float
    subtotal: float
    overhead_amount: float
    profit_amount: float
    unknown_contingency_amount: float = 0
    total_amount: float
    materials_cost: float
    preliminariesCost: float
    regional_multiplier: float = 1.0
    subcontractors: List[SubcontractorSchema] = []
    percentages: List[PercentageSchema] = []
    labor: List[Dict[str, Any]] = []
    equipment: List[Dict[str, Any]] = []
    services: List[Dict[str, Any]] = []


class QuoteCalculateResponseSchema(BaseModel):
    success: bool = True
    message: Optional[str] = None
    result: Optional[CalculationResultSchema] = None
