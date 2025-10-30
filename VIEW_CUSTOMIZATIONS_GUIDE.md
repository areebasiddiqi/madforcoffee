# View Custom Order Ingredients in Database

## 🚀 Setup

### Step 1: Run Database Migration

In **Supabase SQL Editor**, run:

```sql
-- Add customizations column
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS customizations JSONB DEFAULT NULL;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_order_items_customizations 
ON order_items USING GIN (customizations);
```

### Step 2: Redeploy Edge Function

```bash
supabase functions deploy create-checkout-session
```

### Step 3: Test It

1. Build a custom drink or dessert
2. Add to cart
3. Complete checkout
4. Check database!

## 📊 Query Examples

### View All Custom Orders with Ingredients

```sql
SELECT 
  o.id as order_id,
  o.customer_name,
  o.total_amount,
  oi.product_name,
  oi.total_price,
  oi.customizations,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations IS NOT NULL
ORDER BY o.created_at DESC;
```

### View Custom Drinks Only

```sql
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->>'base' as base,
  oi.customizations->>'size' as size,
  oi.customizations->>'milk' as milk,
  oi.customizations->'sauces' as sauces,
  oi.customizations->'addons' as addons,
  oi.total_price,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations->>'type' = 'drink'
ORDER BY o.created_at DESC;
```

### View Custom Desserts Only

```sql
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->>'base' as base,
  oi.customizations->'spreads' as spreads,
  oi.customizations->'toppings' as toppings,
  oi.customizations->>'iceCream' as ice_cream,
  oi.total_price,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations->>'type' = 'dessert'
ORDER BY o.created_at DESC;
```

### View Price Breakdown

```sql
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->'prices' as price_breakdown,
  oi.total_price,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations IS NOT NULL
ORDER BY o.created_at DESC;
```

### Find Orders with Specific Ingredients

```sql
-- Find all orders with Caramel Sauce
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->'sauces' as sauces,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations->'sauces' @> '["Caramel Sauce"]'::jsonb
ORDER BY o.created_at DESC;

-- Find all orders with Nutella
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->'spreads' as spreads,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations->'spreads' @> '["Nutella"]'::jsonb
ORDER BY o.created_at DESC;

-- Find all orders with Oat Milk
SELECT 
  o.customer_name,
  oi.product_name,
  oi.customizations->>'milk' as milk,
  o.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.customizations->>'milk' = 'Oat Milk'
ORDER BY o.created_at DESC;
```

### Popular Customizations Report

```sql
-- Most popular drink bases
SELECT 
  oi.customizations->>'base' as base,
  COUNT(*) as order_count
FROM order_items oi
WHERE oi.customizations->>'type' = 'drink'
GROUP BY oi.customizations->>'base'
ORDER BY order_count DESC;

-- Most popular sauces
SELECT 
  jsonb_array_elements_text(oi.customizations->'sauces') as sauce,
  COUNT(*) as times_ordered
FROM order_items oi
WHERE oi.customizations->>'type' = 'drink'
  AND oi.customizations->'sauces' IS NOT NULL
GROUP BY sauce
ORDER BY times_ordered DESC;

-- Most popular dessert bases
SELECT 
  oi.customizations->>'base' as base,
  COUNT(*) as order_count
FROM order_items oi
WHERE oi.customizations->>'type' = 'dessert'
GROUP BY oi.customizations->>'base'
ORDER BY order_count DESC;

-- Most popular toppings
SELECT 
  jsonb_array_elements_text(oi.customizations->'toppings') as topping,
  COUNT(*) as times_ordered
FROM order_items oi
WHERE oi.customizations->>'type' = 'dessert'
  AND oi.customizations->'toppings' IS NOT NULL
GROUP BY topping
ORDER BY times_ordered DESC;
```

## 📋 Example Data Structure

### Custom Drink Example

```json
{
  "type": "drink",
  "base": "Latte",
  "size": "16oz",
  "temperature": "hot",
  "sweetness": "Standard",
  "milk": "Oat Milk",
  "sauces": ["Caramel Sauce", "Vanilla Syrup"],
  "addons": ["Cold Foam"],
  "powders": ["Cinnamon"],
  "prices": {
    "base": 6.50,
    "milk": 0.75,
    "sauces": 1.50,
    "addons": 1.00,
    "powders": 0.50
  }
}
```

### Custom Dessert Example

```json
{
  "type": "dessert",
  "base": "Bubble Waffle",
  "spreads": ["Nutella", "White Chocolate"],
  "toppings": ["Strawberries", "Blueberries", "Almonds"],
  "iceCream": "Vanilla",
  "prices": {
    "base": 7.99,
    "spreads": 2.00,
    "toppings": 6.00,
    "iceCream": 4.00
  }
}
```

## 🎯 Admin Dashboard Queries

### Today's Custom Orders

```sql
SELECT 
  COUNT(*) as total_custom_orders,
  SUM(oi.total_price) as total_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE oi.customizations IS NOT NULL
  AND o.created_at >= CURRENT_DATE;
```

### Custom vs Regular Orders

```sql
SELECT 
  CASE 
    WHEN oi.customizations IS NOT NULL THEN 'Custom'
    ELSE 'Regular'
  END as order_type,
  COUNT(*) as count,
  AVG(oi.total_price) as avg_price,
  SUM(oi.total_price) as total_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE o.created_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY order_type;
```

### Ingredient Inventory Report

```sql
-- Count usage of each sauce
SELECT 
  'Sauce' as ingredient_type,
  jsonb_array_elements_text(customizations->'sauces') as ingredient_name,
  COUNT(*) as usage_count
FROM order_items
WHERE customizations->'sauces' IS NOT NULL
GROUP BY ingredient_name

UNION ALL

-- Count usage of each topping
SELECT 
  'Topping' as ingredient_type,
  jsonb_array_elements_text(customizations->'toppings') as ingredient_name,
  COUNT(*) as usage_count
FROM order_items
WHERE customizations->'toppings' IS NOT NULL
GROUP BY ingredient_name

ORDER BY usage_count DESC;
```

## 🔍 Troubleshooting

### Check if Column Exists

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'order_items' 
  AND column_name = 'customizations';
```

### Check Recent Orders

```sql
SELECT 
  id,
  product_name,
  customizations IS NOT NULL as has_customizations,
  created_at
FROM order_items
ORDER BY created_at DESC
LIMIT 10;
```

### View Raw JSON

```sql
SELECT 
  product_name,
  customizations::text as raw_json
FROM order_items
WHERE customizations IS NOT NULL
LIMIT 5;
```

## ✅ Success Indicators

After placing a custom order, you should see:

1. **Order Items Table:**
   - `customizations` column populated with JSON
   - All ingredient details stored

2. **Query Results:**
   - Can extract individual fields (base, sauces, etc.)
   - Can search by specific ingredients
   - Can generate reports

3. **Example Output:**
```
customer_name | product_name              | base   | sauces                        | total_price
--------------|---------------------------|--------|-------------------------------|------------
John Doe      | Custom Latte              | Latte  | ["Caramel Sauce"]             | 8.20
Jane Smith    | Custom Bubble Waffle      | Bubble | null                          | 16.99
```

---

**Now you can track every ingredient in every custom order!** 🎉

Use these queries for:
- Inventory management
- Popular items analysis
- Customer preferences
- Revenue tracking
- Ingredient ordering
