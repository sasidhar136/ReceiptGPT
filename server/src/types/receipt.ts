export interface ReceiptItem {
  name: string;
  price: number;
  category: string;
  nutrition: {
    calories?: number;
    sugar?: number;
    fiber?: number;
    protein?: number;
    fat?: number;
    sodium?: number;
  };
  potentialSavings: number;
}

export interface SpendingCategory {
  category: string;
  amount: number;
  percentage: number;
}

export interface NutrientSummary {
  name: string;
  amount: number;
  unit: string;
  recommendation: number;
  status: 'high' | 'low' | 'normal';
}

export interface ReceiptAnalysis {
  id?: string;
  store: string;
  date: string;
  total: number;
  items: ReceiptItem[];
  spendingBreakdown: SpendingCategory[];
  nutritionData: NutrientSummary[];
  smartSuggestions: string[];
  nutritionInsights: string[];
  shoppingHabitAnalysis: string;
  isDemo?: boolean;
}
