from pydantic import BaseModel, Field
from typing import List, Optional

class NutritionValues(BaseModel):
    calories: Optional[float] = None
    sugar: Optional[float] = None
    fiber: Optional[float] = None
    protein: Optional[float] = None
    fat: Optional[float] = None
    sodium: Optional[float] = None

class ReceiptItem(BaseModel):
    name: str
    price: float
    category: str
    nutrition: NutritionValues
    potentialSavings: float = Field(default=0.0, alias="potentialSavings")

    class Config:
        populate_by_name = True

class SpendingCategory(BaseModel):
    category: str
    amount: float
    percentage: float

class NutrientSummary(BaseModel):
    name: str
    amount: float
    unit: str
    recommendation: float
    status: str  # 'high', 'low', 'normal'

class ReceiptAnalysis(BaseModel):
    id: Optional[str] = None
    store: str
    date: str  # YYYY-MM-DD
    total: float
    items: List[ReceiptItem] = []
    spendingBreakdown: List[SpendingCategory] = Field(default=[], alias="spendingBreakdown")
    nutritionData: List[NutrientSummary] = Field(default=[], alias="nutritionData")
    smartSuggestions: List[str] = Field(default=[], alias="smartSuggestions")
    nutritionInsights: List[str] = Field(default=[], alias="nutritionInsights")
    shoppingHabitAnalysis: str = Field(..., alias="shoppingHabitAnalysis")
    isDemo: bool = Field(default=False, alias="isDemo")

    class Config:
        populate_by_name = True

class UserProfile(BaseModel):
    uid: str
    email: str
    name: Optional[str] = None

class DemoRequest(BaseModel):
    fileName: str
