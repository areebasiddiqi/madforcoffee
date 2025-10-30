# Rewards Points Not Awarded - Fix Guide

## 🔧 Issue

Reward points weren't being awarded after successful payment due to:
1. RLS policies blocking service role access
2. Webhook using RPC function that may not exist
3. Missing service role permissions

## ✅ Fixes Applied

### 1. Updated Webhook Function
**File**: `supabase/functions/stripe-webhook/index.ts`

- Replaced RPC call with direct database operations
- Added account creation if doesn't exist
- Added comprehensive error logging
- Simplified points calculation and update
- Added tier calculation logic

### 2. Updated Migration
**File**: `supabase/migrations/003_create_rewards_system.sql`

- Added service role policies for `rewards_accounts`
- Added service role policies for `rewards_transactions`
- Allows webhook (using service role key) to manage rewards

## 🚀 How to Apply the Fix

### Step 1: Re-run the Migration

In Supabase SQL Editor, run the **updated** migration:

```sql
-- First, drop existing policies if they exist
DROP POLICY IF EXISTS "Service role can manage all accounts" ON rewards_accounts;
DROP POLICY IF EXISTS "Service role can manage all transactions" ON rewards_transactions;

-- Add service role policies
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
```

Or run the entire `003_create_rewards_system.sql` file again.

### Step 2: Redeploy Webhook Function

```bash
supabase functions deploy stripe-webhook
```

### Step 3: Test It

1. **Sign in** to your account
2. **Place a test order** (e.g., $25)
3. **Complete payment** with test card: `4242 4242 4242 4242`
4. **Check webhook logs**:
   ```bash
   supabase functions logs stripe-webhook --tail
   ```
   Look for:
   - "Attempting to award points for user: ..."
   - "Points to award: 25"
   - "Points balance updated successfully"
   - "Transaction recorded successfully"
   - "Points awarded successfully: 25"

5. **Go to** `/rewards` page
6. **Verify** you have 25 points

## 🔍 How It Works Now

### Payment Success Flow

```
1. Customer completes payment
   ↓
2. Stripe sends webhook to stripe-webhook function
   ↓
3. Webhook updates order to "paid"
   ↓
4. Webhook checks if order has user_id
   ↓
5. If yes:
   - Checks if rewards account exists
   - Creates account if needed
   - Calculates points (floor of total_amount)
   - Gets current balance
   - Updates balance + lifetime points
   - Records transaction
   - Updates tier if threshold reached
   ↓
6. Logs success/errors
```

## 🐛 Troubleshooting

### Check 1: Webhook Logs

```bash
supabase functions logs stripe-webhook --tail
```

**Look for:**
- ✅ "Attempting to award points for user: <uuid>"
- ✅ "Points to award: <number>"
- ✅ "Points awarded successfully"

**Red flags:**
- ❌ "No user_id in order, skipping points award"
- ❌ "Error updating rewards account"
- ❌ "Error recording transaction"

### Check 2: Order Has user_id

```sql
SELECT id, user_id, total_amount, payment_status
FROM orders
WHERE payment_status = 'paid'
ORDER BY created_at DESC
LIMIT 5;
```

Should show `user_id` populated for logged-in users.

### Check 3: Rewards Account Exists

```sql
SELECT * FROM rewards_accounts WHERE user_id = '<your-user-id>';
```

Should return a row. If not, account wasn't created.

### Check 4: RLS Policies

```sql
SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE tablename IN ('rewards_accounts', 'rewards_transactions');
```

Should show service_role policies.

### Check 5: Manual Points Award

If webhook failed, manually award points:

```sql
-- Get user_id from auth
SELECT id, email FROM auth.users WHERE email = 'your@email.com';

-- Check current balance
SELECT * FROM rewards_accounts WHERE user_id = '<user-id>';

-- Manually add points
UPDATE rewards_accounts
SET 
  points_balance = points_balance + 25,
  lifetime_points = lifetime_points + 25,
  updated_at = NOW()
WHERE user_id = '<user-id>';

-- Record transaction
INSERT INTO rewards_transactions (user_id, points_change, transaction_type, description)
VALUES ('<user-id>', 25, 'earned', 'Manual adjustment');
```

## 📊 Verify Points Award

### Check Rewards Account

```sql
SELECT 
  ra.user_id,
  au.email,
  ra.points_balance,
  ra.lifetime_points,
  ra.tier,
  ra.updated_at
FROM rewards_accounts ra
JOIN auth.users au ON ra.user_id = au.id
WHERE au.email = 'your@email.com';
```

### Check Transactions

```sql
SELECT 
  rt.*,
  o.total_amount
FROM rewards_transactions rt
LEFT JOIN orders o ON rt.order_id = o.id
WHERE rt.user_id = '<user-id>'
ORDER BY rt.created_at DESC;
```

### Check Recent Orders with Points

```sql
SELECT 
  o.id,
  o.total_amount,
  o.payment_status,
  o.created_at,
  rt.points_change,
  rt.description
FROM orders o
LEFT JOIN rewards_transactions rt ON o.id = rt.order_id
WHERE o.user_id = '<user-id>'
  AND o.payment_status = 'paid'
ORDER BY o.created_at DESC;
```

## ✅ Success Indicators

After the fix, you should see:

1. **In Webhook Logs:**
   ```
   Attempting to award points for user: abc-123-def
   Points to award: 25
   Points balance updated successfully
   Transaction recorded successfully
   Points awarded successfully: 25
   ```

2. **In Database:**
   - `rewards_accounts` table has your account
   - `points_balance` increased
   - `lifetime_points` increased
   - `rewards_transactions` has "earned" entry

3. **In UI:**
   - `/rewards` page shows correct points
   - Transaction appears in "Recent Activity"
   - Tier updates if threshold reached

## 🎯 Common Issues

### Issue: "No user_id in order"

**Cause:** Order created without user logged in (guest checkout)

**Solution:** Ensure user is logged in before checkout. Check `USER_ID_FIX.md` guide.

### Issue: "Error creating rewards account"

**Cause:** RLS policy blocking insert

**Solution:** Ensure service role policy exists:
```sql
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```

### Issue: "Error updating rewards account"

**Cause:** RLS policy blocking update

**Solution:** Same as above - add service role policy.

### Issue: Points awarded but not showing in UI

**Cause:** Frontend cache or query issue

**Solution:** 
1. Refresh the page
2. Sign out and sign back in
3. Check database directly

## 📝 Testing Checklist

- [ ] Migration run successfully
- [ ] Service role policies created
- [ ] Webhook function redeployed
- [ ] Logged in as test user
- [ ] Placed test order ($25)
- [ ] Payment completed successfully
- [ ] Webhook logs show points awarded
- [ ] Database shows 25 points in rewards_accounts
- [ ] Database shows transaction in rewards_transactions
- [ ] UI at /rewards shows 25 points
- [ ] Transaction appears in Recent Activity

---

**Points should now be awarded automatically on every successful payment!** 🎉

If issues persist, check webhook logs for specific error messages.
