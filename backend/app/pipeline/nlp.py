import base64
import json
import logging
import datetime
from openai import OpenAI
from app.config import settings
from app.models import ReceiptAnalysis, ReceiptItem, NutritionValues

logger = logging.getLogger("receiptgpt.nlp")

SYSTEM_PROMPT = """You are an elite, enterprise-grade AI receipt parser. Parse the raw OCR text or image of a grocery receipt.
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

You MUST return your output strictly in JSON format. Do not wrap the JSON in markdown code blocks. Return raw JSON.
"""


def extract_structured_data(
    raw_text: str = "",
    image_bytes: bytes = None,
    file_name: str = "Receipt"
) -> ReceiptAnalysis:
    """
    NLP Extractor: Parses receipt text or image into a structured ReceiptAnalysis model.
    Falls back to a demo receipt if the API key is not configured.
    """
    api_key = settings.api_key

    if not api_key or api_key in ["your_openai_key_here", "your_gemini_key_here"]:
        logger.warning("No AI API key configured. Returning demo receipt.")
        return generate_demo_receipt()

    is_gemini = settings.prefer_gemini
    logger.info(f"Invoking LLM extraction (Gemini: {is_gemini})...")

    base_url = "https://generativelanguage.googleapis.com/v1beta/openai/" if is_gemini else None
    client = OpenAI(api_key=api_key, base_url=base_url)
    model = "gemini-2.5-flash" if is_gemini else "gpt-4o-mini"

    try:
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]

        if raw_text:
            logger.info("Sending normalized OCR text to LLM...")
            messages.append({"role": "user", "content": f"Here is the raw OCR text of the receipt:\n\n{raw_text}"})
        elif image_bytes:
            logger.info("OCR skipped. Sending image directly to LLM (multimodal)...")
            base64_image = base64.b64encode(image_bytes).decode("utf-8")
            messages.append({
                "role": "user",
                "content": [
                    {"type": "text", "text": "Parse the receipt from this image:"},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{base64_image}"}}
                ]
            })
        else:
            raise ValueError("Both OCR text and image bytes are missing.")

        response = client.chat.completions.create(
            model=model,
            messages=messages,
            response_format={"type": "json_object"}
        )

        content = response.choices[0].message.content
        if not content:
            raise ValueError("Empty response from LLM.")

        logger.info("LLM response received. Validating schema...")
        return ReceiptAnalysis.model_validate(json.loads(content))

    except Exception as e:
        logger.error(f"LLM parsing failed: {e}. Returning demo receipt.")
        return generate_demo_receipt()


def generate_demo_receipt() -> ReceiptAnalysis:
    """
    Returns a single realistic demo receipt.
    Used by the /api/receipts/demo endpoint and as an API-key-missing fallback.
    """
    logger.info("Generating demo receipt...")

    items = [
        ReceiptItem(
            name="Milk (1L)",
            price=65.0,
            category="Dairy",
            nutrition=NutritionValues(calories=150, sugar=12, fiber=0, protein=8, fat=8, sodium=120),
            potentialSavings=8.0
        ),
        ReceiptItem(
            name="Whole Wheat Bread",
            price=45.0,
            category="Bakery",
            nutrition=NutritionValues(calories=240, sugar=4, fiber=4, protein=9, fat=2, sodium=380),
            potentialSavings=5.0
        ),
        ReceiptItem(
            name="Salted Butter (200g)",
            price=110.0,
            category="Dairy",
            nutrition=NutritionValues(calories=320, sugar=0, fiber=0, protein=0.5, fat=36, sodium=220),
            potentialSavings=15.0
        ),
        ReceiptItem(
            name="Bananas (1kg)",
            price=80.0,
            category="Fruits",
            nutrition=NutritionValues(calories=200, sugar=24, fiber=6, protein=2, fat=0.5, sodium=2),
            potentialSavings=10.0
        ),
        ReceiptItem(
            name="Premium Orange Juice (1L)",
            price=80.0,
            category="Beverages",
            nutrition=NutritionValues(calories=440, sugar=104, fiber=2, protein=3, fat=0, sodium=10),
            potentialSavings=20.0
        ),
    ]

    total = sum(i.price for i in items)
    categories = list(set(i.category for i in items))
    spending_breakdown = [
        {"category": cat, "amount": sum(i.price for i in items if i.category == cat),
         "percentage": round(sum(i.price for i in items if i.category == cat) / total * 100)}
        for cat in categories
    ]

    totals = {
        "sugar": sum(i.nutrition.sugar or 0 for i in items),
        "fiber": sum(i.nutrition.fiber or 0 for i in items),
        "protein": sum(i.nutrition.protein or 0 for i in items),
        "fat": sum(i.nutrition.fat or 0 for i in items),
        "sodium": sum(i.nutrition.sodium or 0 for i in items),
    }
    nutrition_data = [
        {"name": "Sugar",   "amount": round(totals["sugar"], 1),   "unit": "g",  "recommendation": 25.0,  "status": "high" if totals["sugar"] > 35 else "low" if totals["sugar"] < 15 else "normal"},
        {"name": "Fiber",   "amount": round(totals["fiber"], 1),   "unit": "g",  "recommendation": 25.0,  "status": "low" if totals["fiber"] < 15 else "high" if totals["fiber"] > 35 else "normal"},
        {"name": "Protein", "amount": round(totals["protein"], 1), "unit": "g",  "recommendation": 50.0,  "status": "low" if totals["protein"] < 30 else "normal"},
        {"name": "Fat",     "amount": round(totals["fat"], 1),     "unit": "g",  "recommendation": 44.0,  "status": "high" if totals["fat"] > 55 else "normal"},
        {"name": "Sodium",  "amount": round(totals["sodium"]),     "unit": "mg", "recommendation": 500.0, "status": "high" if totals["sodium"] > 600 else "normal"},
    ]

    return ReceiptAnalysis(
        id=f"demo_{int(datetime.datetime.now().timestamp())}",
        store="FreshMart Grocery",
        date=datetime.date.today().isoformat(),
        total=total,
        items=items,
        spendingBreakdown=spending_breakdown,
        nutritionData=nutrition_data,
        smartSuggestions=[
            "Switch to a local dairy brand to save ₹8 on milk.",
            "Buy whole wheat bread in multi-packs and freeze to save ₹5.",
            "Buy butter in bulk (500g) instead of 200g to save ₹15/month.",
            "Swap premium orange juice for raw oranges to cut sugar by 80%.",
        ],
        nutritionInsights=[
            "Sugar intake is higher than recommended, driven mainly by packaged orange juice.",
            "Fiber intake is below optimal. Consider adding leafy greens or whole grains.",
        ],
        shoppingHabitAnalysis="Staple-heavy shopping with high sugar from packaged juice. Switching to raw produce will save money and improve dietary scores.",
        isDemo=True
    )
