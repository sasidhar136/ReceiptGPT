import { pool } from '../config/db';
import { ReceiptAnalysis, ReceiptItem, SpendingCategory, NutrientSummary } from '../types/receipt';
import { logger } from '../utils/logger';

// Seed initial memory store for fallback standalone sandbox testing
const inMemoryReceipts = new Map<string, ReceiptAnalysis>();

const initialReceipt: ReceiptAnalysis = {
  id: 'rec_1',
  store: 'FreshMart Grocery',
  date: '2026-07-09',
  total: 380.0,
  items: [
    {
      name: 'Milk (1L)',
      price: 65,
      category: 'Dairy',
      nutrition: { calories: 150, sugar: 12, fiber: 0, protein: 8, fat: 8, sodium: 120 },
      potentialSavings: 8,
    },
    {
      name: 'Whole Wheat Bread',
      price: 45,
      category: 'Bakery',
      nutrition: { calories: 240, sugar: 4, fiber: 4, protein: 9, fat: 2, sodium: 380 },
      potentialSavings: 5,
    },
    {
      name: 'Salted Butter (200g)',
      price: 110,
      category: 'Dairy',
      nutrition: { calories: 320, sugar: 0, fiber: 0, protein: 0.5, fat: 36, sodium: 220 },
      potentialSavings: 15,
    },
    {
      name: 'Bananas (1kg)',
      price: 80,
      category: 'Fruits',
      nutrition: { calories: 200, sugar: 24, fiber: 6, protein: 2, fat: 0.5, sodium: 2 },
      potentialSavings: 10,
    },
    {
      name: 'Premium Orange Juice (1L)',
      price: 80,
      category: 'Beverages',
      nutrition: { calories: 440, sugar: 104, fiber: 2, protein: 3, fat: 0, sodium: 10 },
      potentialSavings: 20,
    },
  ],
  spendingBreakdown: [
    { category: 'Dairy', amount: 175, percentage: 46 },
    { category: 'Beverages', amount: 80, percentage: 21 },
    { category: 'Fruits', amount: 80, percentage: 21 },
    { category: 'Bakery', amount: 45, percentage: 12 },
  ],
  nutritionData: [
    { name: 'Sugar', amount: 144, unit: 'g', recommendation: 25, status: 'high' },
    { name: 'Fiber', amount: 12, unit: 'g', recommendation: 25, status: 'low' },
    { name: 'Protein', amount: 22.5, unit: 'g', recommendation: 50, status: 'low' },
    { name: 'Fat', amount: 46.5, unit: 'g', recommendation: 44, status: 'high' },
    { name: 'Sodium', amount: 732, unit: 'mg', recommendation: 500, status: 'high' },
  ],
  smartSuggestions: [
    'Switch to a local dairy brand to save ₹8 on milk',
    'Buy butter in bulk to save ₹15',
    'Look for weekend orange juice discounts or switch to raw fruit',
  ],
  nutritionInsights: [
    'Extremely high sugar levels detected from orange juice.',
    'Sodium levels exceed recommendations due to processed bakery items.',
  ],
  shoppingHabitAnalysis:
    'Staple-heavy shopping trip with high concentrations of sugar from juices. Transitioning to raw produce will save money and improve dietary scores.',
  isDemo: true,
};
inMemoryReceipts.set(initialReceipt.id!, initialReceipt);

export class ReceiptRepository {
  async save(userId: string, receipt: ReceiptAnalysis): Promise<ReceiptAnalysis> {
    const id = receipt.id || `rec_${Math.random().toString(36).substring(2, 11)}`;
    const fullReceipt: ReceiptAnalysis = { ...receipt, id };

    try {
      // 1. Ensure user exists
      await pool.query(
        `INSERT INTO users (uid, email, name) VALUES ($1, $2, $3) ON CONFLICT (uid) DO NOTHING`,
        [userId, `${userId}@faang.com`, 'Guest Developer'],
      );

      // 2. Save receipt record to PostgreSQL
      const receiptQuery = `
        INSERT INTO receipts (id, user_id, store, purchase_date, total, savings, shopping_habit_analysis, is_demo)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET 
          store = EXCLUDED.store,
          purchase_date = EXCLUDED.purchase_date,
          total = EXCLUDED.total,
          savings = EXCLUDED.savings,
          shopping_habit_analysis = EXCLUDED.shopping_habit_analysis,
          is_demo = EXCLUDED.is_demo;
      `;

      const savings = receipt.items.reduce((sum, item) => sum + (item.potentialSavings || 0), 0);

      await pool.query(receiptQuery, [
        id,
        userId,
        receipt.store,
        receipt.date,
        receipt.total,
        savings,
        receipt.shoppingHabitAnalysis,
        !!receipt.isDemo,
      ]);

      // 3. Clear old items (if overwriting on conflict)
      await pool.query('DELETE FROM receipt_items WHERE receipt_id = $1', [id]);

      // 4. Save receipt items
      for (const item of receipt.items) {
        const itemQuery = `
          INSERT INTO receipt_items (
            receipt_id, name, price, category, 
            calories, sugar, fiber, protein, fat, sodium, potential_savings
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11);
        `;
        await pool.query(itemQuery, [
          id,
          item.name,
          item.price,
          item.category,
          item.nutrition.calories || null,
          item.nutrition.sugar || null,
          item.nutrition.fiber || null,
          item.nutrition.protein || null,
          item.nutrition.fat || null,
          item.nutrition.sodium || null,
          item.potentialSavings || 0,
        ]);
      }

      logger.info(`Receipt ${id} saved successfully to PostgreSQL.`);
    } catch (dbError: any) {
      logger.warn(
        `PostgreSQL save failed: ${dbError.message}. Committing to in-memory store fallback.`,
      );
      inMemoryReceipts.set(id, fullReceipt);
    }

    return fullReceipt;
  }

  async getById(id: string): Promise<ReceiptAnalysis | null> {
    try {
      const res = await pool.query('SELECT * FROM receipts WHERE id = $1', [id]);
      if (res.rows.length === 0) {
        return inMemoryReceipts.get(id) || null;
      }

      const receiptRow = res.rows[0];
      const itemsRes = await pool.query('SELECT * FROM receipt_items WHERE receipt_id = $1', [id]);

      const items: ReceiptItem[] = itemsRes.rows.map((row: any) => ({
        name: row.name,
        price: parseFloat(row.price),
        category: row.category,
        nutrition: {
          calories: row.calories || undefined,
          sugar: row.sugar ? parseFloat(row.sugar) : undefined,
          fiber: row.fiber ? parseFloat(row.fiber) : undefined,
          protein: row.protein ? parseFloat(row.protein) : undefined,
          fat: row.fat ? parseFloat(row.fat) : undefined,
          sodium: row.sodium ? parseFloat(row.sodium) : undefined,
        },
        potentialSavings: parseFloat(row.potential_savings),
      }));

      return this.enrichReceiptData(receiptRow, items);
    } catch (error: any) {
      logger.warn(`PostgreSQL getById error: ${error.message}. Returning in-memory lookup.`);
      return inMemoryReceipts.get(id) || null;
    }
  }

  async getByUserId(userId: string): Promise<ReceiptAnalysis[]> {
    try {
      const res = await pool.query(
        'SELECT * FROM receipts WHERE user_id = $1 ORDER BY purchase_date DESC',
        [userId],
      );
      const list: ReceiptAnalysis[] = [];

      for (const row of res.rows) {
        const itemsRes = await pool.query('SELECT * FROM receipt_items WHERE receipt_id = $1', [
          row.id,
        ]);
        const items: ReceiptItem[] = itemsRes.rows.map((itemRow: any) => ({
          name: itemRow.name,
          price: parseFloat(itemRow.price),
          category: itemRow.category,
          nutrition: {
            calories: itemRow.calories || undefined,
            sugar: itemRow.sugar ? parseFloat(itemRow.sugar) : undefined,
            fiber: itemRow.fiber ? parseFloat(itemRow.fiber) : undefined,
            protein: itemRow.protein ? parseFloat(itemRow.protein) : undefined,
            fat: itemRow.fat ? parseFloat(itemRow.fat) : undefined,
            sodium: itemRow.sodium ? parseFloat(itemRow.sodium) : undefined,
          },
          potentialSavings: parseFloat(itemRow.potential_savings),
        }));

        list.push(this.enrichReceiptData(row, items));
      }

      // Merge memory list
      const memoryList = Array.from(inMemoryReceipts.values());
      const combined = [...list, ...memoryList];

      // Deduplicate by ID
      const seen = new Set();
      const unique = combined.filter((el) => {
        const duplicate = seen.has(el.id);
        seen.add(el.id);
        return !duplicate;
      });

      return unique.sort((a, b) => b.date.localeCompare(a.date));
    } catch (error: any) {
      logger.warn(
        `PostgreSQL getByUserId error: ${error.message}. Fetching from in-memory repository.`,
      );
      return Array.from(inMemoryReceipts.values()).sort((a, b) => b.date.localeCompare(a.date));
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const res = await pool.query('DELETE FROM receipts WHERE id = $1', [id]);
      const deletedFromInMemory = inMemoryReceipts.delete(id);
      return (res.rowCount !== null && res.rowCount > 0) || deletedFromInMemory;
    } catch (error: any) {
      logger.warn(`PostgreSQL delete error: ${error.message}. Removing from in-memory.`);
      return inMemoryReceipts.delete(id);
    }
  }

  private enrichReceiptData(row: any, items: ReceiptItem[]): ReceiptAnalysis {
    const total = parseFloat(row.total);
    const categories = [...new Set(items.map((i) => i.category))];
    const spendingBreakdown: SpendingCategory[] = categories.map((cat) => {
      const amount = items.filter((i) => i.category === cat).reduce((sum, i) => sum + i.price, 0);
      return {
        category: cat,
        amount,
        percentage: Math.round((amount / total) * 100),
      };
    });

    const totals = {
      sugar: items.reduce((sum, i) => sum + (i.nutrition.sugar || 0), 0),
      fiber: items.reduce((sum, i) => sum + (i.nutrition.fiber || 0), 0),
      protein: items.reduce((sum, i) => sum + (i.nutrition.protein || 0), 0),
      fat: items.reduce((sum, i) => sum + (i.nutrition.fat || 0), 0),
      sodium: items.reduce((sum, i) => sum + (i.nutrition.sodium || 0), 0),
    };

    const nutritionData: NutrientSummary[] = [
      {
        name: 'Sugar',
        amount: Math.round(totals.sugar * 10) / 10,
        unit: 'g',
        recommendation: 25,
        status: totals.sugar > 35 ? 'high' : totals.sugar < 15 ? 'low' : 'normal',
      },
      {
        name: 'Fiber',
        amount: Math.round(totals.fiber * 10) / 10,
        unit: 'g',
        recommendation: 25,
        status: totals.fiber < 15 ? 'low' : totals.fiber > 35 ? 'high' : 'normal',
      },
      {
        name: 'Protein',
        amount: Math.round(totals.protein * 10) / 10,
        unit: 'g',
        recommendation: 50,
        status: totals.protein < 30 ? 'low' : 'normal',
      },
      {
        name: 'Fat',
        amount: Math.round(totals.fat * 10) / 10,
        unit: 'g',
        recommendation: 44,
        status: totals.fat > 55 ? 'high' : 'normal',
      },
      {
        name: 'Sodium',
        amount: Math.round(totals.sodium),
        unit: 'mg',
        recommendation: 500,
        status: totals.sodium > 600 ? 'high' : 'normal',
      },
    ];

    const smartSuggestions = items
      .filter((i) => i.potentialSavings > 0)
      .map((i) => `Switch brand for ${i.name} to save ₹${i.potentialSavings}.`)
      .slice(0, 3);

    if (smartSuggestions.length === 0) {
      smartSuggestions.push('Plan shopping trip list ahead to reduce costs.');
    }

    return {
      id: row.id,
      store: row.store,
      date: new Date(row.purchase_date).toISOString().split('T')[0],
      total,
      items,
      spendingBreakdown,
      nutritionData,
      smartSuggestions,
      nutritionInsights: [
        totals.sugar > 35
          ? 'High sugar items detected. Swap drinks for raw fruit.'
          : 'Sugar is within daily limits.',
        totals.sodium > 500
          ? 'Sodium level exceeds ideal limits. Avoid processed salts.'
          : 'Sodium content is optimal.',
      ],
      shoppingHabitAnalysis: row.shopping_habit_analysis || 'Review staples categories.',
      isDemo: !!row.is_demo,
    };
  }
}

export const receiptRepository = new ReceiptRepository();
