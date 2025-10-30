-- ============================================
-- Add customizations column to order_items
-- ============================================
-- This stores detailed customization data for
-- custom drinks and desserts
-- ============================================

-- Add customizations column to store JSON data
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS customizations JSONB DEFAULT NULL;

-- Add comment to explain the column
COMMENT ON COLUMN order_items.customizations IS 'Stores detailed customization data for custom drinks and desserts in JSON format';

-- Create index for faster queries on customizations
CREATE INDEX IF NOT EXISTS idx_order_items_customizations 
ON order_items USING GIN (customizations);

-- Example of what customizations will look like:
-- For Custom Drink:
-- {
--   "type": "drink",
--   "base": "Latte",
--   "size": "16oz",
--   "temperature": "hot",
--   "sweetness": "Standard",
--   "milk": "Oat Milk",
--   "sauces": ["Caramel Sauce", "Vanilla Syrup"],
--   "addons": ["Cold Foam"],
--   "powders": ["Cinnamon"],
--   "prices": {
--     "base": 6.50,
--     "milk": 0.75,
--     "sauces": 1.50,
--     "addons": 1.00,
--     "powders": 0.50
--   }
-- }

-- For Custom Dessert:
-- {
--   "type": "dessert",
--   "base": "Bubble Waffle",
--   "chocolates": ["Nutella", "White Chocolate"],
--   "toppings": {
--     "fruits": ["Strawberries", "Blueberries"],
--     "cakes": ["Cheesecake Bites"],
--     "nuts": ["Almonds"],
--     "candy": ["Oreo's"]
--   },
--   "iceCream": "Vanilla",
--   "prices": {
--     "base": 7.99,
--     "chocolates": 2.00,
--     "toppings": 8.00,
--     "iceCream": 4.00
--   }
-- }

-- ============================================
-- Verification Query
-- ============================================
-- Run this to verify the column was added:
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'order_items'
  AND column_name = 'customizations';

-- Expected output:
-- column_name: customizations
-- data_type: jsonb
-- is_nullable: YES
-- column_default: NULL
