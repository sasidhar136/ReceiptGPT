import { z } from 'zod';

export const ReceiptItemSchema = z.object({
  name: z.string().min(1),
  price: z.number().nonnegative(),
  category: z.string().default('Uncategorized'),
  nutrition: z
    .object({
      calories: z.number().optional(),
      sugar: z.number().optional(),
      fiber: z.number().optional(),
      protein: z.number().optional(),
      fat: z.number().optional(),
      sodium: z.number().optional(),
    })
    .default({}),
  potentialSavings: z.number().default(0),
});

export const SpendingCategorySchema = z.object({
  category: z.string(),
  amount: z.number().nonnegative(),
  percentage: z.number().min(0).max(100),
});

export const NutrientSummarySchema = z.object({
  name: z.string(),
  amount: z.number().nonnegative(),
  unit: z.string(),
  recommendation: z.number().positive(),
  status: z.enum(['high', 'low', 'normal']),
});

export const ReceiptAnalysisSchema = z.object({
  store: z.string().default('Unknown Store'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .or(z.string().default(() => new Date().toISOString().split('T')[0])),
  total: z.number().nonnegative().default(0),
  items: z.array(ReceiptItemSchema).default([]),
  spendingBreakdown: z.array(SpendingCategorySchema).default([]),
  nutritionData: z.array(NutrientSummarySchema).default([]),
  smartSuggestions: z.array(z.string()).default([]),
  nutritionInsights: z.array(z.string()).default([]),
  shoppingHabitAnalysis: z.string().default('No analysis available.'),
});
