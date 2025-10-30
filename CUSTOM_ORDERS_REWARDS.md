# Custom Orders Rewards Integration

## 🎯 Goal

Award reward points for custom drink and dessert orders, just like regular orders.

## 📊 Custom Order Types

### 1. Custom Drinks (MFC Customizations)
**Base Price:** $4.95 - $6.50 (depending on size)

**Steps:**
1. Choose Base (Latte, Chai, Matcha, Americano)
2. Pick Size (8oz, 12oz, 16oz for hot / 16oz, 24oz, 32oz for cold)
3. Adjust Sweetness (Standard, Less Sweet, Sweet, Extra Sweet)
4. Pick Milk (Whole, Oat, Almond, Coconut) - +$0.00 to +$0.75
5. Sauces & Syrups (+$0.75 each)
6. Add-ons (Cold Foam $1.00, Whipped Cream $0.75, etc.)
7. Powders (+$0.50 each)

**Total Range:** $4.95 - $15+ depending on customizations

### 2. Custom Desserts (Build Your Own)
**Base Price:** $7.99

**Steps:**
1. Base (Crêpe, Croissant, Cheesecake, Bubble Waffle, Classic Waffle)
2. Chocolate & Spreads (+$1.00 to +$2.50)
3. Toppings & Add-ons (+$1.00 to +$2.00 each)
4. Ice Cream (+$4.00)

**Total Range:** $7.99 - $25+ depending on customizations

## ✅ Current Implementation

The rewards system already works for custom orders! Here's why:

### How It Works

1. **Custom Drink Builder** (`/custom-drink`)
   - User builds custom drink
   - Adds to cart with calculated price
   - Cart item includes all customizations

2. **Custom Dessert Builder** (`/custom-dessert`)
   - User builds custom dessert
   - Adds to cart with calculated price
   - Cart item includes all customizations

3. **Checkout Process**
   - All cart items (regular + custom) sent to Edge Function
   - Total calculated from all items
   - Points awarded based on total amount

4. **Points Calculation**
   - **1 point per $1 spent**
   - Custom drink at $12.50 = 12 points
   - Custom dessert at $15.99 = 15 points
   - Total order $28.49 = 28 points

## 🔧 No Changes Needed!

The current rewards system already handles custom orders because:

✅ Points are based on `total_amount` of the order
✅ Custom items are included in cart total
✅ Edge Function calculates total from all cart items
✅ Webhook awards points based on order total

## 📝 Example Flow

### Scenario: User Orders Custom Drink + Custom Dessert

**Order Details:**
- Custom Latte (16oz, Oat Milk, Caramel Sauce, Cold Foam) = $8.20
- Custom Waffle (Bubble Waffle, Nutella, Strawberries, Vanilla Ice Cream) = $16.99
- **Total:** $25.19

**Points Awarded:**
- Floor of $25.19 = **25 points** 🎉

**Database Records:**

```sql
-- Order
INSERT INTO orders (total_amount, user_id, ...)
VALUES (25.19, '<user-id>', ...);

-- Order Items
INSERT INTO order_items (order_id, product_name, total_price, ...)
VALUES 
  ('<order-id>', 'Custom Latte - 16oz, Oat Milk, Caramel Sauce, Cold Foam', 8.20, ...),
  ('<order-id>', 'Custom Waffle - Bubble Waffle, Nutella, Strawberries, Vanilla Ice Cream', 16.99, ...);

-- Rewards Transaction
INSERT INTO rewards_transactions (user_id, order_id, points_change, ...)
VALUES ('<user-id>', '<order-id>', 25, 'earned', ...);

-- Rewards Account Update
UPDATE rewards_accounts
SET points_balance = points_balance + 25,
    lifetime_points = lifetime_points + 25
WHERE user_id = '<user-id>';
```

## 🎯 Points Breakdown by Order Type

### Regular Orders
| Item | Price | Points |
|------|-------|--------|
| Chocolate Cake | $8.99 | 8 |
| Iced Latte | $5.50 | 5 |
| **Total** | **$14.49** | **14** |

### Custom Orders
| Item | Price | Points |
|------|-------|--------|
| Custom Drink (fully loaded) | $12.50 | 12 |
| Custom Dessert (fully loaded) | $18.99 | 18 |
| **Total** | **$31.49** | **31** |

### Mixed Orders
| Item | Price | Points |
|------|-------|--------|
| Regular Brownie | $6.99 | 6 |
| Custom Latte | $8.20 | 8 |
| Custom Waffle | $16.99 | 16 |
| **Total** | **$32.18** | **32** |

## 🎨 UI Enhancements (Optional)

You could add visual indicators to show points will be earned:

### On Custom Builders

```tsx
// In DrinkBuilder.tsx or DessertBuilder.tsx
<div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
  <div className="flex items-center gap-2">
    <Star className="h-5 w-5 text-green-600" />
    <div>
      <p className="font-semibold text-green-900">
        Earn {Math.floor(calculateTotal())} Points
      </p>
      <p className="text-sm text-green-700">
        Sign in to earn 1 point per dollar spent!
      </p>
    </div>
  </div>
</div>
```

### On Cart Page

```tsx
// Show total points for entire cart
<div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg">
  <div className="flex justify-between items-center">
    <span className="font-semibold">Points You'll Earn:</span>
    <span className="text-2xl font-bold text-[hsl(var(--chocolate-dark))]">
      {Math.floor(getCartTotal())} pts
    </span>
  </div>
  {!user && (
    <p className="text-sm text-muted-foreground mt-2">
      Sign in to earn these points!
    </p>
  )}
</div>
```

## 🧪 Testing Custom Orders

### Test Case 1: Simple Custom Drink

1. Go to `/custom-drink`
2. Build a drink: Latte, 12oz, Standard sweetness, Whole milk
3. Price: $5.75
4. Add to cart
5. Checkout (logged in)
6. Complete payment
7. **Expected:** 5 points awarded

### Test Case 2: Fully Loaded Custom Dessert

1. Go to `/custom-dessert`
2. Build dessert: Bubble Waffle + Nutella + Strawberries + Blueberries + Vanilla Ice Cream
3. Price: $7.99 + $1.00 + $2.00 + $2.00 + $4.00 = $16.99
4. Add to cart
5. Checkout (logged in)
6. Complete payment
7. **Expected:** 16 points awarded

### Test Case 3: Mixed Cart

1. Add regular item: Chocolate Cake ($8.99)
2. Add custom drink: Matcha Latte with extras ($10.50)
3. Add custom dessert: Waffle with toppings ($14.99)
4. Total: $34.48
5. Checkout (logged in)
6. Complete payment
7. **Expected:** 34 points awarded

## 📊 Verification Queries

### Check Custom Orders

```sql
-- View recent custom orders
SELECT 
  o.id,
  o.total_amount,
  o.user_id,
  oi.product_name,
  oi.total_price
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE oi.product_name LIKE 'Custom%'
  AND o.created_at > NOW() - INTERVAL '1 day'
ORDER BY o.created_at DESC;
```

### Check Points for Custom Orders

```sql
-- View points awarded for custom orders
SELECT 
  o.id as order_id,
  o.total_amount,
  rt.points_change,
  rt.description,
  rt.created_at
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN rewards_transactions rt ON o.id = rt.order_id
WHERE oi.product_name LIKE 'Custom%'
ORDER BY rt.created_at DESC;
```

## ✅ Summary

**Custom orders are already integrated!** The rewards system works for:

- ✅ Regular menu items
- ✅ Custom drinks (all customizations)
- ✅ Custom desserts (all customizations)
- ✅ Mixed carts (regular + custom)

**Points Formula:**
```
Points = Floor(Total Order Amount)
```

**No code changes needed** - the system already calculates points based on the total order amount, which includes all custom items with their customizations.

The only remaining issue is ensuring the auth token is passed correctly so that orders are created with `user_id`, which we're working on fixing! 🚀
