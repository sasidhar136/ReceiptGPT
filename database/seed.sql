-- Seed dev user
INSERT INTO users (uid, email, name)
VALUES ('usr_dev_guest', 'guest@receiptgpt.io', 'Guest Developer')
ON CONFLICT (uid) DO NOTHING;

-- Seed default receipt
INSERT INTO receipts (id, user_id, store, purchase_date, total, savings, shopping_habit_analysis, is_demo)
VALUES (
    'rec_1', 
    'usr_dev_guest', 
    'FreshMart Grocery', 
    '2026-07-09', 
    380.00, 
    58.00, 
    'Staple-heavy shopping trip with high concentrations of sugar from juices. Transitioning to raw produce will save money and improve dietary scores.', 
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Seed receipt items
INSERT INTO receipt_items (receipt_id, name, price, category, calories, sugar, fiber, protein, fat, sodium, potential_savings)
VALUES 
('rec_1', 'Milk (1L)', 65.00, 'Dairy', 150, 12.00, 0.00, 8.00, 8.00, 120.00, 8.00),
('rec_1', 'Whole Wheat Bread', 45.00, 'Bakery', 240, 4.00, 4.00, 9.00, 2.00, 380.00, 5.00),
('rec_1', 'Salted Butter (200g)', 110.00, 'Dairy', 320, 0.00, 0.00, 0.50, 36.00, 220.00, 15.00),
('rec_1', 'Bananas (1kg)', 80.00, 'Fruits', 200, 24.00, 6.00, 2.00, 0.50, 2.00, 10.00),
('rec_1', 'Premium Orange Juice (1L)', 80.00, 'Beverages', 440, 104.00, 2.00, 3.00, 0.00, 10.00, 20.00);
