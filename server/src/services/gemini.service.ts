import OpenAI from 'openai';
import { aiConfig } from '../config/gemini';
import { logger } from '../utils/logger';
import { ReceiptAnalysisSchema } from '../validation/receipt.schema';

/**
 * Passes raw text to LLM (Gemini or OpenAI API compatibility layer) to construct structured JSON receipt data.
 */
export async function analyzeReceiptText(rawText: string): Promise<any> {
  const apiKey = aiConfig.geminiKey || aiConfig.openaiKey;
  const isGemini = aiConfig.preferGemini || (apiKey && apiKey.startsWith('AIza'));

  if (!apiKey || apiKey === 'your_openai_key_here' || apiKey === 'your_gemini_key_here') {
    throw new Error('NO_API_KEY');
  }

  logger.info(`Invoking LLM analysis (Gemini: ${isGemini}) ...`);

  const openai = new OpenAI({
    apiKey: apiKey,
    baseURL: isGemini ? 'https://generativelanguage.googleapis.com/v1beta/openai/' : undefined,
  });

  const model = isGemini ? 'gemini-2.5-flash' : 'gpt-4o-mini';

  const systemPrompt = `You are an elite, FAANG-level AI receipt parser. Parse the raw OCR text of a grocery receipt.
Extract:
1. Store name
2. Date of purchase (formatted strictly as YYYY-MM-DD)
3. List of items:
   - name: clear name
   - price: number
   - category: strictly one of ["Dairy", "Bakery", "Fruits", "Vegetables", "Snacks", "Beverages", "Meat", "Pantry", "Household", "Others"]
   - nutrition: estimate typical values (calories, sugar in grams, fiber in grams, protein in grams, fat in grams, sodium in mg)
   - potentialSavings: realistic estimate of money saved if they bought a cheaper version/alternative (number)
4. Overall spending breakdown by category (category name, total amount, percentage).
5. Nutrition breakdown summary comparing totals of the receipt against daily reference guides (Sugar: 25g, Fiber: 25g, Protein: 50g, Fat: 44g, Sodium: 500mg). Mark status as 'high', 'low', or 'normal'.
6. 3 to 5 actionable saving or nutrition tips under smartSuggestions.
7. 2 to 3 detailed nutritional insights under nutritionInsights.
8. A concise summary analysis of the shopper's habit under shoppingHabitAnalysis.

You MUST return your output strictly in JSON format. Do not wrap the JSON in markdown code blocks like \`\`\`json. Return raw JSON.`;

  const userPrompt = `Here is the raw OCR text of the receipt:\n\n${rawText}`;

  const response = await openai.chat.completions.create({
    model: model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error('Empty response from LLM');
  }

  logger.info('LLM analysis parsed successfully. Validating schema...');
  const parsed = JSON.parse(content);
  return ReceiptAnalysisSchema.parse(parsed);
}

/**
 * Fallback local parser simulation used in developer environment if API credentials are not provided.
 */
export function generateMockReceiptAnalysis(fileName: string = 'Receipt'): any {
  logger.warn(`API keys missing. Generating mock structured response for: ${fileName}`);

  const isHealthyFile =
    fileName.toLowerCase().includes('health') ||
    fileName.toLowerCase().includes('diet') ||
    fileName.toLowerCase().includes('green');
  const isHighSpend =
    fileName.toLowerCase().includes('party') ||
    fileName.toLowerCase().includes('spend') ||
    fileName.toLowerCase().includes('weekend');

  const items = isHealthyFile
    ? [
        {
          name: 'Organic Spinach (250g)',
          price: 85,
          category: 'Vegetables',
          nutrition: { calories: 50, sugar: 0.5, fiber: 4, protein: 3, fat: 0.3, sodium: 60 },
          potentialSavings: 10,
        },
        {
          name: 'Greek Yogurt (500g)',
          price: 180,
          category: 'Dairy',
          nutrition: { calories: 150, sugar: 6, fiber: 0, protein: 18, fat: 2, sodium: 80 },
          potentialSavings: 20,
        },
        {
          name: 'Avocados (2 Pack)',
          price: 150,
          category: 'Fruits',
          nutrition: { calories: 320, sugar: 1, fiber: 10, protein: 4, fat: 29, sodium: 14 },
          potentialSavings: 15,
        },
        {
          name: 'Quinoa (1kg)',
          price: 290,
          category: 'Pantry',
          nutrition: { calories: 360, sugar: 1.5, fiber: 7, protein: 12, fat: 6, sodium: 10 },
          potentialSavings: 30,
        },
        {
          name: 'Almond Milk Unsweetened',
          price: 120,
          category: 'Beverages',
          nutrition: { calories: 30, sugar: 0, fiber: 1, protein: 1, fat: 2.5, sodium: 160 },
          potentialSavings: 15,
        },
      ]
    : isHighSpend
      ? [
          {
            name: 'Imported Cheese Platter',
            price: 450,
            category: 'Dairy',
            nutrition: { calories: 800, sugar: 2, fiber: 0, protein: 44, fat: 64, sodium: 1200 },
            potentialSavings: 50,
          },
          {
            name: 'Potato Chips Party Pack',
            price: 120,
            category: 'Snacks',
            nutrition: { calories: 600, sugar: 4, fiber: 5, protein: 7, fat: 40, sodium: 800 },
            potentialSavings: 15,
          },
          {
            name: 'Craft Beer 6-Pack',
            price: 550,
            category: 'Beverages',
            nutrition: { calories: 900, sugar: 20, fiber: 0, protein: 6, fat: 0, sodium: 30 },
            potentialSavings: 60,
          },
          {
            name: 'Premium Chocolates',
            price: 320,
            category: 'Snacks',
            nutrition: { calories: 540, sugar: 48, fiber: 3, protein: 5, fat: 32, sodium: 70 },
            potentialSavings: 40,
          },
          {
            name: 'Soda Cans 12-Pack',
            price: 200,
            category: 'Beverages',
            nutrition: { calories: 1680, sugar: 420, fiber: 0, protein: 0, fat: 0, sodium: 180 },
            potentialSavings: 25,
          },
        ]
      : [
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
            name: 'Classic Potato Chips',
            price: 35,
            category: 'Snacks',
            nutrition: { calories: 150, sugar: 0.5, fiber: 1.2, protein: 2, fat: 10, sodium: 200 },
            potentialSavings: 5,
          },
          {
            name: 'Premium Orange Juice (1L)',
            price: 145,
            category: 'Beverages',
            nutrition: { calories: 440, sugar: 104, fiber: 2, protein: 3, fat: 0, sodium: 10 },
            potentialSavings: 25,
          },
        ];

  const total = items.reduce((sum, i) => sum + i.price, 0);

  const categories = [...new Set(items.map((i) => i.category))];
  const spendingBreakdown = categories.map((cat) => {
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

  const nutritionData = [
    {
      name: 'Sugar',
      amount: Math.round(totals.sugar * 10) / 10,
      unit: 'g',
      recommendation: 25,
      status:
        totals.sugar > 35
          ? ('high' as const)
          : totals.sugar < 15
            ? ('low' as const)
            : ('normal' as const),
    },
    {
      name: 'Fiber',
      amount: Math.round(totals.fiber * 10) / 10,
      unit: 'g',
      recommendation: 25,
      status:
        totals.fiber < 15
          ? ('low' as const)
          : totals.fiber > 35
            ? ('high' as const)
            : ('normal' as const),
    },
    {
      name: 'Protein',
      amount: Math.round(totals.protein * 10) / 10,
      unit: 'g',
      recommendation: 50,
      status: totals.protein < 30 ? ('low' as const) : ('normal' as const),
    },
    {
      name: 'Fat',
      amount: Math.round(totals.fat * 10) / 10,
      unit: 'g',
      recommendation: 44,
      status: totals.fat > 55 ? ('high' as const) : ('normal' as const),
    },
    {
      name: 'Sodium',
      amount: Math.round(totals.sodium),
      unit: 'mg',
      recommendation: 500,
      status: totals.sodium > 600 ? ('high' as const) : ('normal' as const),
    },
  ];

  const smartSuggestions = isHealthyFile
    ? [
        'Switch almond milk brand to save ₹15',
        'Buy organic spinach in pre-washed value packs to save ₹10',
        'Keep up the great work! Your shopping basket is highly nutritious.',
      ]
    : isHighSpend
      ? [
          'Buy soda cans in bulk instead of 12-packs to save ₹25',
          'Replace imported cheese with a premium local variety to save ₹50',
          'Reduce purchase of potato chips party packs to cut calories and fat',
          'Look out for supermarket bundle discounts on craft beers',
        ]
      : [
          'Switch to a local dairy brand to save ₹8 on milk',
          'Buy whole wheat bread in multi-packs if you freeze it to save ₹5',
          'Buy butter in bulk (500g) instead of 200g to save ₹15 per month',
          'Look for weekend fruit bundle offers to save up to ₹10 on bananas',
          'Swap premium orange juice for raw oranges to cut down on sugar by 80%!',
        ];

  const nutritionInsights = isHealthyFile
    ? [
        'Amazing! High fiber and protein intake detected on this receipt.',
        'Very low sugar intake. Perfect for sugar-conscious diets.',
        'Fat content is optimal, primarily consisting of healthy avocado fats.',
      ]
    : isHighSpend
      ? [
          'High sodium levels detected! Excessively salty items (cheese, chips) dominate.',
          'Critical sugar warning: Soda cans contain extremely high refined sugars.',
          'High fat intake: High concentration of fats from processed snacks and cheese.',
        ]
      : [
          'Your sugar intake is higher than recommended, primarily driven by packaged orange juice.',
          'Fiber intake is below optimal level. Consider adding whole grains and raw leafy vegetables.',
          'Fat and sodium intakes are within healthy, moderate daily limits.',
        ];

  const shoppingHabitAnalysis = isHealthyFile
    ? 'Your shopping list reflects a strong focus on wellness and organic foods. You prioritize fresh vegetables, healthy fats, and high-protein options, showing an excellent nutritional awareness.'
    : isHighSpend
      ? 'This receipt shows high impulse/entertainment spending. Processed snacks, premium cheese platters, and alcoholic beverages account for over 60% of the total cost. Consider setting a strict budget for party items.'
      : 'Based on this receipt, your shopping habits center around household staples (dairy, bakery). There is moderate impulse spending on processed snacks. Planning grocery shopping mid-week could lower staple prices by 10%.';

  return {
    store: isHealthyFile
      ? 'GreenOrganic Bazaar'
      : isHighSpend
        ? 'Gourmet Plaza Stores'
        : 'FreshMart Grocery',
    date: new Date().toISOString().split('T')[0],
    total,
    items,
    spendingBreakdown,
    nutritionData,
    smartSuggestions,
    nutritionInsights,
    shoppingHabitAnalysis,
    isDemo: true,
  };
}
