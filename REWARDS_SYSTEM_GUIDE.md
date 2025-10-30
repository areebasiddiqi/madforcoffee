# Rewards System Guide

## 🎁 Overview

Complete loyalty rewards system that automatically awards points for purchases and allows customers to redeem rewards.

## ✨ Features Implemented

### 1. **Points System**
- Earn 1 point per $1 spent
- Automatic point award on successful payment
- Points balance tracking
- Lifetime points tracking

### 2. **Tier System**
- **Sweet Start** (0-199 points)
- **Chocolate Lover** (200-499 points)
- **Cocoa Royalty** (500+ points)
- Automatic tier upgrades based on lifetime points

### 3. **Rewards Catalog**
- $5 Off Your Order (50 points)
- $10 Off Your Order (100 points)
- Free Small Drink (75 points)
- Free Dessert (150 points)
- 20% Off Order (200 points)
- Free Upgrade (30 points)

### 4. **Transaction History**
- Track all points earned and redeemed
- View recent activity
- Order-linked transactions

## 🗄️ Database Schema

### Tables Created

**1. rewards_accounts**
- Stores user points balance and tier
- One account per user
- Auto-created on user signup

**2. rewards_transactions**
- Transaction history for all point changes
- Links to orders when points are earned
- Tracks earned, redeemed, bonus, and adjustment transactions

**3. rewards_catalog**
- Available rewards for redemption
- Admin-manageable reward items
- Includes discount and free item rewards

## 🚀 Setup Instructions

### Step 1: Run Database Migration

In Supabase SQL Editor, run:
```sql
-- File: supabase/migrations/003_create_rewards_system.sql
```

Or copy and paste the entire contents of that file.

### Step 2: Redeploy Webhook Function

```bash
supabase functions deploy stripe-webhook
```

This ensures points are awarded automatically when payments succeed.

### Step 3: Test the System

1. **Sign in** to your account
2. **Place an order** and complete payment
3. **Go to** `/rewards` to see your points
4. **Check** that points were awarded (1 point per dollar)

## 📱 User Flow

### Earning Points

```
1. Customer signs in
   ↓
2. Places order and pays
   ↓
3. Stripe webhook fires on payment success
   ↓
4. System awards points (1 per $1)
   ↓
5. Points added to account
   ↓
6. Tier automatically upgraded if threshold reached
```

### Redeeming Rewards

```
1. Customer goes to /rewards
   ↓
2. Views available rewards
   ↓
3. Clicks "Redeem" on desired reward
   ↓
4. Confirms redemption
   ↓
5. Points deducted from balance
   ↓
6. Transaction recorded
```

## 🎯 How It Works

### Automatic Point Award

When a payment succeeds:
1. Stripe webhook receives `checkout.session.completed` event
2. Order is updated to "paid" status
3. If order has `user_id` (logged-in customer):
   - Calls `add_points_for_order()` function
   - Calculates points: `FLOOR(order_amount)`
   - Adds points to account
   - Updates lifetime points
   - Recalculates tier
   - Records transaction

### Point Redemption

When customer redeems a reward:
1. Checks if user has enough points
2. Deducts points from balance
3. Records redemption transaction
4. Returns success/failure

### Tier Calculation

Tiers are based on **lifetime points** (not current balance):
- 0-199 lifetime points → Sweet Start
- 200-499 lifetime points → Chocolate Lover
- 500+ lifetime points → Cocoa Royalty

## 🎨 UI Components

### Rewards Page (`/rewards`)

**Sections:**
1. **Points Balance Card** - Shows available and lifetime points
2. **Current Tier Card** - Shows tier with progress to next
3. **Rewards Catalog** - Grid of redeemable rewards
4. **Recent Activity** - Transaction history

**Features:**
- Real-time points display
- Visual tier progress bar
- Click-to-redeem rewards
- Confirmation dialog
- Disabled state for insufficient points

### Header Integration

User dropdown menu includes:
- My Orders
- **My Rewards** (new!)
- Sign Out

## 🔒 Security

### RLS Policies

**rewards_accounts:**
- Users can read/update only their own account
- Auto-created on signup

**rewards_transactions:**
- Users can read only their own transactions
- System can insert transactions

**rewards_catalog:**
- Anyone can read active rewards
- Only admins can modify (via Supabase dashboard)

### Functions

All database functions use `SECURITY DEFINER` to ensure proper permissions.

## 🧪 Testing

### Test Scenario 1: New User

```
1. Sign up new account
2. Check /rewards - should show 0 points, Sweet Start tier
3. Place $25 order
4. Complete payment
5. Check /rewards - should show 25 points
6. View transaction history - should show earned points
```

### Test Scenario 2: Redemption

```
1. Ensure account has 50+ points
2. Go to /rewards
3. Click "Redeem" on "$5 Off Your Order"
4. Confirm redemption
5. Check balance - should be reduced by 50
6. View transaction history - should show redemption
```

### Test Scenario 3: Tier Upgrade

```
1. Create account with 0 points
2. Place orders totaling $200+
3. Check tier - should upgrade to "Chocolate Lover"
4. Place more orders totaling $500+
5. Check tier - should upgrade to "Cocoa Royalty"
```

## 📊 Admin Management

### View All Accounts

```sql
SELECT 
  ra.user_id,
  au.email,
  ra.points_balance,
  ra.lifetime_points,
  ra.tier
FROM rewards_accounts ra
JOIN auth.users au ON ra.user_id = au.id
ORDER BY ra.lifetime_points DESC;
```

### Add Bonus Points

```sql
SELECT add_points_for_order(
  '<user_id>'::UUID,
  NULL,
  100  -- Bonus amount
);
```

### View Top Customers

```sql
SELECT 
  au.email,
  ra.lifetime_points,
  ra.tier,
  COUNT(rt.id) as transaction_count
FROM rewards_accounts ra
JOIN auth.users au ON ra.user_id = au.id
LEFT JOIN rewards_transactions rt ON ra.user_id = rt.user_id
GROUP BY au.email, ra.lifetime_points, ra.tier
ORDER BY ra.lifetime_points DESC
LIMIT 10;
```

### Add New Reward

```sql
INSERT INTO rewards_catalog (name, description, points_cost, reward_type)
VALUES (
  'Free Birthday Cake',
  'Complimentary birthday cake on your special day',
  0,
  'special'
);
```

## 🎁 Reward Types

### Discount
- Percentage or fixed amount off
- Applied at checkout
- Examples: $5 off, 20% off

### Free Item
- Specific menu item for free
- Examples: Free drink, free dessert

### Upgrade
- Upgrade to larger size or premium option
- Examples: Size upgrade, extra toppings

### Special
- Unique rewards
- Examples: Birthday treats, event invitations

## 🔧 Customization

### Change Points Ratio

Edit the `add_points_for_order` function:

```sql
-- Current: 1 point per $1
points_earned := FLOOR(p_order_amount);

-- Change to 2 points per $1
points_earned := FLOOR(p_order_amount * 2);

-- Change to 1 point per $2
points_earned := FLOOR(p_order_amount / 2);
```

### Modify Tier Thresholds

Edit the `calculate_rewards_tier` function:

```sql
CREATE OR REPLACE FUNCTION calculate_rewards_tier(lifetime_points INTEGER)
RETURNS TEXT AS $$
BEGIN
  IF lifetime_points >= 1000 THEN  -- Changed from 500
    RETURN 'cocoa_royalty';
  ELSIF lifetime_points >= 500 THEN  -- Changed from 200
    RETURN 'chocolate_lover';
  ELSE
    RETURN 'sweet_start';
  END IF;
END;
$$ LANGUAGE plpgsql;
```

### Add Expiration

Add expiration logic to points:

```sql
-- Add expiration_date column
ALTER TABLE rewards_transactions 
ADD COLUMN expiration_date TIMESTAMP WITH TIME ZONE;

-- Set expiration (e.g., 1 year from earning)
UPDATE rewards_transactions
SET expiration_date = created_at + INTERVAL '1 year'
WHERE transaction_type = 'earned' AND expiration_date IS NULL;
```

## 🐛 Troubleshooting

### Points Not Awarded

**Check 1: User ID in Order**
```sql
SELECT id, user_id, total_amount, payment_status
FROM orders
WHERE id = '<order_id>';
```
Should have `user_id` populated.

**Check 2: Webhook Logs**
```bash
supabase functions logs stripe-webhook --tail
```
Look for "Points awarded" message.

**Check 3: Rewards Account Exists**
```sql
SELECT * FROM rewards_accounts WHERE user_id = '<user_id>';
```

### Redemption Fails

**Check 1: Sufficient Balance**
```sql
SELECT points_balance FROM rewards_accounts WHERE user_id = '<user_id>';
```

**Check 2: RLS Policies**
```sql
SELECT * FROM pg_policies WHERE tablename = 'rewards_accounts';
```

### Tier Not Updating

**Check 1: Lifetime Points**
```sql
SELECT lifetime_points, tier FROM rewards_accounts WHERE user_id = '<user_id>';
```

**Check 2: Manually Recalculate**
```sql
UPDATE rewards_accounts
SET tier = calculate_rewards_tier(lifetime_points)
WHERE user_id = '<user_id>';
```

## 📈 Analytics Queries

### Total Points Issued

```sql
SELECT SUM(points_change) as total_points_issued
FROM rewards_transactions
WHERE transaction_type = 'earned';
```

### Total Points Redeemed

```sql
SELECT ABS(SUM(points_change)) as total_points_redeemed
FROM rewards_transactions
WHERE transaction_type = 'redeemed';
```

### Most Popular Rewards

```sql
SELECT 
  description,
  COUNT(*) as redemption_count
FROM rewards_transactions
WHERE transaction_type = 'redeemed'
GROUP BY description
ORDER BY redemption_count DESC;
```

### Tier Distribution

```sql
SELECT 
  tier,
  COUNT(*) as user_count,
  AVG(points_balance) as avg_balance,
  AVG(lifetime_points) as avg_lifetime
FROM rewards_accounts
GROUP BY tier;
```

## ✅ Features Checklist

- [x] Database schema created
- [x] Automatic account creation on signup
- [x] Automatic point award on purchase
- [x] Tier calculation and upgrades
- [x] Rewards catalog
- [x] Point redemption
- [x] Transaction history
- [x] User-friendly UI
- [x] Mobile responsive
- [x] Security with RLS
- [x] Integration with orders
- [x] Integration with webhook

## 🚀 Future Enhancements

Consider adding:
- [ ] Point expiration (1 year)
- [ ] Referral bonuses
- [ ] Birthday bonus points
- [ ] Double points events
- [ ] Email notifications for points
- [ ] Push notifications
- [ ] QR code for in-store redemption
- [ ] Gift points to friends
- [ ] Leaderboard
- [ ] Seasonal rewards
- [ ] Limited-time offers

---

**Rewards system is fully functional!** 🎉

Customers earn points automatically and can redeem them for rewards.
