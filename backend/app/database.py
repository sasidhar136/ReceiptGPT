import logging
from decimal import Decimal
import psycopg2
from psycopg2 import pool
from typing import List, Optional
from app.config import settings
from app.models import ReceiptAnalysis, ReceiptItem, SpendingCategory, NutrientSummary

logger = logging.getLogger("receiptgpt.database")

# In-memory storage fallback
in_memory_receipts = {}
in_memory_users = {}

# Set up initial demo receipt in memory
INITIAL_RECEIPT = {
    "id": "rec_1",
    "store": "FreshMart Grocery",
    "date": "2026-07-09",
    "total": 380.0,
    "items": [
        {
            "name": "Milk (1L)",
            "price": 65.0,
            "category": "Dairy",
            "nutrition": {"calories": 150.0, "sugar": 12.0, "fiber": 0.0, "protein": 8.0, "fat": 8.0, "sodium": 120.0},
            "potentialSavings": 8.0,
        },
        {
            "name": "Whole Wheat Bread",
            "price": 45.0,
            "category": "Bakery",
            "nutrition": {"calories": 240.0, "sugar": 4.0, "fiber": 4.0, "protein": 9.0, "fat": 2.0, "sodium": 380.0},
            "potentialSavings": 5.0,
        },
        {
            "name": "Salted Butter (200g)",
            "price": 110.0,
            "category": "Dairy",
            "nutrition": {"calories": 320.0, "sugar": 0.0, "fiber": 0.0, "protein": 0.5, "fat": 36.0, "sodium": 220.0},
            "potentialSavings": 15.0,
        },
        {
            "name": "Bananas (1kg)",
            "price": 80.0,
            "category": "Fruits",
            "nutrition": {"calories": 200.0, "sugar": 24.0, "fiber": 6.0, "protein": 2.0, "fat": 0.5, "sodium": 2.0},
            "potentialSavings": 10.0,
        },
        {
            "name": "Premium Orange Juice (1L)",
            "price": 80.0,
            "category": "Beverages",
            "nutrition": {"calories": 440.0, "sugar": 104.0, "fiber": 2.0, "protein": 3.0, "fat": 0.0, "sodium": 10.0},
            "potentialSavings": 20.0,
        },
    ],
    "shoppingHabitAnalysis": "Staple-heavy shopping trip with high concentrations of sugar from juices. Transitioning to raw produce will save money and improve dietary scores.",
    "isDemo": True
}
in_memory_receipts[INITIAL_RECEIPT["id"]] = INITIAL_RECEIPT

class DatabaseManager:
    def __init__(self):
        self.connection_pool = None
        self.use_db = False
        try:
            logger.info("Initializing PostgreSQL connection pool...")
            self.connection_pool = psycopg2.pool.ThreadedConnectionPool(
                1, 20, dsn=settings.DATABASE_URL
            )
            self.use_db = True
            logger.info("PostgreSQL database pool connected.")
        except Exception as e:
            logger.warning(
                f"PostgreSQL connection failed: {e}. Falling back to in-memory store sandbox."
            )
            self.use_db = False

    def get_connection(self):
        if not self.use_db or not self.connection_pool:
            return None
        return self.connection_pool.getconn()

    def put_connection(self, conn):
        if self.connection_pool and conn:
            self.connection_pool.putconn(conn)

    def save_user(self, uid: str, email: str, name: str = None) -> bool:
        if not self.use_db:
            in_memory_users[uid] = {"uid": uid, "email": email, "name": name}
            return True
        
        conn = self.get_connection()
        if not conn:
            return False
        
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO users (uid, email, name) VALUES (%s, %s, %s) ON CONFLICT (uid) DO NOTHING",
                    (uid, email, name)
                )
                conn.commit()
                return True
        except Exception as e:
            logger.error(f"Error saving user to DB: {e}")
            conn.rollback()
            return False
        finally:
            self.put_connection(conn)

    def save_receipt(self, user_id: str, receipt: ReceiptAnalysis) -> ReceiptAnalysis:
        # Enforce user exists
        self.save_user(user_id, f"{user_id}@receiptgpt.io", "Guest Developer")
        
        savings = sum(item.potentialSavings for item in receipt.items)
        
        if not self.use_db:
            receipt_dict = receipt.model_dump(by_alias=True)
            in_memory_receipts[receipt.id] = receipt_dict
            return receipt

        conn = self.get_connection()
        if not conn:
            # Fallback
            receipt_dict = receipt.model_dump(by_alias=True)
            in_memory_receipts[receipt.id] = receipt_dict
            return receipt
        
        try:
            with conn.cursor() as cursor:
                # Insert / Update Receipt
                cursor.execute(
                    """
                    INSERT INTO receipts (id, user_id, store, purchase_date, total, savings, shopping_habit_analysis, is_demo)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                        store = EXCLUDED.store,
                        purchase_date = EXCLUDED.purchase_date,
                        total = EXCLUDED.total,
                        savings = EXCLUDED.savings,
                        shopping_habit_analysis = EXCLUDED.shopping_habit_analysis,
                        is_demo = EXCLUDED.is_demo;
                    """,
                    (
                        receipt.id,
                        user_id,
                        receipt.store,
                        receipt.date,
                        receipt.total,
                        savings,
                        receipt.shoppingHabitAnalysis,
                        receipt.isDemo
                    )
                )
                
                # Clear existing items
                cursor.execute("DELETE FROM receipt_items WHERE receipt_id = %s", (receipt.id,))
                
                # Insert items
                for item in receipt.items:
                    cursor.execute(
                        """
                        INSERT INTO receipt_items (
                            receipt_id, name, price, category,
                            calories, sugar, fiber, protein, fat, sodium, potential_savings
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
                        """,
                        (
                            receipt.id,
                            item.name,
                            item.price,
                            item.category,
                            item.nutrition.calories,
                            item.nutrition.sugar,
                            item.nutrition.fiber,
                            item.nutrition.protein,
                            item.nutrition.fat,
                            item.nutrition.sodium,
                            item.potentialSavings
                        )
                    )
                
                conn.commit()
                logger.info(f"Receipt {receipt.id} saved successfully to PostgreSQL.")
        except Exception as e:
            logger.error(f"Error saving receipt to DB: {e}. Falling back to in-memory store.")
            conn.rollback()
            receipt_dict = receipt.model_dump(by_alias=True)
            in_memory_receipts[receipt.id] = receipt_dict
        finally:
            self.put_connection(conn)
            
        return receipt

    def get_receipts_by_user(self, user_id: str) -> List[ReceiptAnalysis]:
        db_receipts = []
        
        if self.use_db:
            conn = self.get_connection()
            if conn:
                try:
                    with conn.cursor() as cursor:
                        cursor.execute(
                            "SELECT * FROM receipts WHERE user_id = %s ORDER BY purchase_date DESC",
                            (user_id,)
                        )
                        receipt_rows = cursor.fetchall()
                        
                        # Get columns names
                        colnames = [desc[0] for desc in cursor.description]
                        
                        for row in receipt_rows:
                            r_dict = dict(zip(colnames, row))
                            
                            # Fetch items
                            cursor.execute("SELECT * FROM receipt_items WHERE receipt_id = %s", (r_dict['id'],))
                            item_rows = cursor.fetchall()
                            item_colnames = [desc[0] for desc in cursor.description]
                            
                            items = []
                            for i_row in item_rows:
                                i_dict = dict(zip(item_colnames, i_row))
                                items.append(
                                    ReceiptItem(
                                        name=i_dict['name'],
                                        price=float(i_dict['price']),
                                        category=i_dict['category'],
                                        nutrition={
                                            "calories": float(i_dict['calories']) if i_dict['calories'] is not None else None,
                                            "sugar": float(i_dict['sugar']) if i_dict['sugar'] is not None else None,
                                            "fiber": float(i_dict['fiber']) if i_dict['fiber'] is not None else None,
                                            "protein": float(i_dict['protein']) if i_dict['protein'] is not None else None,
                                            "fat": float(i_dict['fat']) if i_dict['fat'] is not None else None,
                                            "sodium": float(i_dict['sodium']) if i_dict['sodium'] is not None else None,
                                        },
                                        potentialSavings=float(i_dict['potential_savings']) if i_dict['potential_savings'] is not None else 0.0
                                    )
                                )
                            
                            # Map DB date and total
                            date_str = r_dict['purchase_date'].isoformat() if hasattr(r_dict['purchase_date'], 'isoformat') else str(r_dict['purchase_date'])
                            
                            db_receipts.append(
                                self.enrich_receipt_data(
                                    receipt_id=r_dict['id'],
                                    store=r_dict['store'],
                                    date_str=date_str,
                                    total=float(r_dict['total']),
                                    items=items,
                                    shopping_habit_analysis=r_dict['shopping_habit_analysis'],
                                    is_demo=bool(r_dict['is_demo'])
                                )
                            )
                except Exception as e:
                    logger.error(f"Error fetching receipts from DB: {e}")
                finally:
                    self.put_connection(conn)

        # Merge with in-memory receipts
        combined = []
        for r in db_receipts:
            combined.append(r)
        
        for r_dict in in_memory_receipts.values():
            # Construct items
            items = []
            for item_dict in r_dict.get('items', []):
                items.append(ReceiptItem(**item_dict))
            
            combined.append(
                self.enrich_receipt_data(
                    receipt_id=r_dict['id'],
                    store=r_dict['store'],
                    date_str=r_dict['date'],
                    total=r_dict['total'],
                    items=items,
                    shopping_habit_analysis=r_dict['shoppingHabitAnalysis'],
                    is_demo=r_dict['isDemo']
                )
            )
            
        # Deduplicate by ID
        seen = set()
        unique = []
        for r in combined:
            if r.id not in seen:
                seen.add(r.id)
                unique.append(r)
                
        # Sort by date desc
        return sorted(unique, key=lambda x: x.date, reverse=True)

    def delete_receipt(self, receipt_id: str) -> bool:
        deleted_from_mem = in_memory_receipts.pop(receipt_id, None) is not None
        
        if not self.use_db:
            return deleted_from_mem
            
        conn = self.get_connection()
        if not conn:
            return deleted_from_mem
            
        try:
            with conn.cursor() as cursor:
                cursor.execute("DELETE FROM receipts WHERE id = %s", (receipt_id,))
                conn.commit()
                rowcount = cursor.rowcount
                return rowcount > 0 or deleted_from_mem
        except Exception as e:
            logger.error(f"Error deleting receipt from DB: {e}")
            conn.rollback()
            return deleted_from_mem
        finally:
            self.put_connection(conn)

    def enrich_receipt_data(
        self,
        receipt_id: str,
        store: str,
        date_str: str,
        total: float,
        items: List[ReceiptItem],
        shopping_habit_analysis: str,
        is_demo: bool
    ) -> ReceiptAnalysis:
        # Calculate spending breakdown
        categories = list(set(item.category for item in items))
        spending_breakdown = []
        for cat in categories:
            amount = sum(item.price for item in items if item.category == cat)
            spending_breakdown.append(
                SpendingCategory(
                    category=cat,
                    amount=amount,
                    percentage=round((amount / total) * 100) if total > 0 else 0
                )
            )
            
        # Calculate nutrition totals
        totals = {
            "sugar": sum(item.nutrition.sugar or 0.0 for item in items),
            "fiber": sum(item.nutrition.fiber or 0.0 for item in items),
            "protein": sum(item.nutrition.protein or 0.0 for item in items),
            "fat": sum(item.nutrition.fat or 0.0 for item in items),
            "sodium": sum(item.nutrition.sodium or 0.0 for item in items),
        }
        
        nutrition_data = [
            NutrientSummary(
                name="Sugar",
                amount=round(totals["sugar"], 1),
                unit="g",
                recommendation=25.0,
                status="high" if totals["sugar"] > 35 else "low" if totals["sugar"] < 15 else "normal"
            ),
            NutrientSummary(
                name="Fiber",
                amount=round(totals["fiber"], 1),
                unit="g",
                recommendation=25.0,
                status="low" if totals["fiber"] < 15 else "high" if totals["fiber"] > 35 else "normal"
            ),
            NutrientSummary(
                name="Protein",
                amount=round(totals["protein"], 1),
                unit="g",
                recommendation=50.0,
                status="low" if totals["protein"] < 30 else "normal"
            ),
            NutrientSummary(
                name="Fat",
                amount=round(totals["fat"], 1),
                unit="g",
                recommendation=44.0,
                status="high" if totals["fat"] > 55 else "normal"
            ),
            NutrientSummary(
                name="Sodium",
                amount=round(totals["sodium"]),
                unit="mg",
                recommendation=500.0,
                status="high" if totals["sodium"] > 600 else "normal"
            )
        ]
        
        # Smart suggestions
        smart_suggestions = [
            f"Switch brand for {item.name} to save ₹{item.potentialSavings}."
            for item in items if item.potentialSavings > 0
        ][:3]
        if not smart_suggestions:
            smart_suggestions.append("Plan shopping trip list ahead to reduce costs.")
            
        # Insights
        insights = [
            "High sugar items detected. Swap drinks for raw fruit." if totals["sugar"] > 35 else "Sugar is within daily limits.",
            "Sodium level exceeds ideal limits. Avoid processed salts." if totals["sodium"] > 500 else "Sodium content is optimal."
        ]
        
        return ReceiptAnalysis(
            id=receipt_id,
            store=store,
            date=date_str,
            total=total,
            items=items,
            spendingBreakdown=spending_breakdown,
            nutritionData=nutrition_data,
            smartSuggestions=smart_suggestions,
            nutritionInsights=insights,
            shoppingHabitAnalysis=shopping_habit_analysis,
            isDemo=is_demo
        )

db_manager = DatabaseManager()
