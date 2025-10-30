# Service Role Policy Fix - CRITICAL

## 🚨 Issue

The webhook is fetching `user_id: null` even though the order has a `user_id` in the database. This is because **RLS policies are blocking the service role from reading the `user_id` column**.

### Evidence

**Webhook logs show:**
```
Order data: { user_id: null, total_amount: 324.87 }
No user_id in order, skipping points award
```

**But the database has:**
```sql
SELECT id, user_id, total_amount FROM orders WHERE id = 'a7700d4c-...';
-- Returns: user_id = '<actual-uuid>'
```

## 🔍 Root Cause

The webhook uses `SUPABASE_SERVICE_ROLE_KEY` to access the database. However, the current RLS policies only allow:
- `authenticated` users to read their own orders
- `anon` users to read all orders

**Missing:** Policy for `service_role` to read orders!

## ✅ Solution

Add service role policies to all tables that the webhook needs to access.

## 🚀 Apply the Fix

### Step 1: Run SQL Script

In **Supabase SQL Editor**, run the contents of:
```
FIX_SERVICE_ROLE_POLICIES.sql
```

Or copy and paste this:

```sql
-- ORDERS TABLE
CREATE POLICY "Service role can manage all orders" ON orders
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ORDER_ITEMS TABLE
CREATE POLICY "Service role can manage all order items" ON order_items
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- REWARDS_ACCOUNTS TABLE
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- REWARDS_TRANSACTIONS TABLE
CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
```

### Step 2: Verify Policies Created

Run this query:

```sql
SELECT 
  tablename,
  policyname,
  roles
FROM pg_policies
WHERE tablename IN ('orders', 'order_items', 'rewards_accounts', 'rewards_transactions')
  AND roles @> ARRAY['service_role']
ORDER BY tablename;
```

**Expected output:** 4 rows (one policy per table)

### Step 3: Test the Webhook

1. **Place a new order** while logged in
2. **Complete payment**
3. **Check webhook logs**:
   ```bash
   supabase functions logs stripe-webhook --tail
   ```

**You should now see:**
```
Order updated successfully: <order-id>
Order data: { user_id: '<uuid>', total_amount: 324.87 }
Attempting to award points for user: <uuid> amount: 324.87
Points to award: 324
Points balance updated successfully
Transaction recorded successfully
Points awarded successfully: 324
```

4. **Check `/rewards`** - should show 324 points!

## 🔒 Security Note

### Why is this safe?

The `service_role` key is:
- ✅ Only used server-side (in Edge Functions)
- ✅ Never exposed to the client
- ✅ Stored as a Supabase secret
- ✅ Has full database access (bypasses RLS by default)

Adding explicit policies for `service_role` is actually **more secure** because it:
- Documents what the service role can do
- Makes permissions explicit
- Follows principle of least privilege

## 📊 What Each Policy Does

### Orders Table
```sql
CREATE POLICY "Service role can manage all orders" ON orders
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```
- Allows webhook to read `user_id` from orders
- Allows webhook to update `payment_status`
- Needed for: Payment processing and points award

### Order Items Table
```sql
CREATE POLICY "Service role can manage all order items" ON order_items
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```
- Allows webhook to read order items
- Needed for: Order processing

### Rewards Accounts Table
```sql
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```
- Allows webhook to create accounts
- Allows webhook to update points balance
- Needed for: Points award system

### Rewards Transactions Table
```sql
CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```
- Allows webhook to record transactions
- Needed for: Points history tracking

## 🐛 Troubleshooting

### Still Getting user_id: null?

**Check 1: Policies Applied**
```sql
SELECT COUNT(*) FROM pg_policies 
WHERE roles @> ARRAY['service_role'];
```
Should return at least 4.

**Check 2: Webhook Using Service Role Key**
```typescript
// In stripe-webhook/index.ts
const supabaseClient = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // ← Must be service role key
);
```

**Check 3: Service Role Key Set**
```bash
supabase secrets list
```
Should show `SUPABASE_SERVICE_ROLE_KEY`.

**Check 4: Order Actually Has user_id**
```sql
SELECT id, user_id, customer_email, total_amount 
FROM orders 
WHERE id = '<order-id>';
```

### Points Still Not Awarded?

**Check webhook logs for errors:**
```bash
supabase functions logs stripe-webhook --tail
```

**Look for:**
- ❌ "Error fetching order"
- ❌ "Error creating rewards account"
- ❌ "Error updating rewards account"
- ❌ "Error recording transaction"

## ✅ Success Indicators

After applying the fix, you should see:

### In Webhook Logs
```
✅ Order data: { user_id: '<uuid>', total_amount: 324.87 }
✅ Attempting to award points for user: <uuid>
✅ Points to award: 324
✅ Points balance updated successfully
✅ Transaction recorded successfully
✅ Points awarded successfully: 324
```

### In Database
```sql
-- Check rewards account
SELECT * FROM rewards_accounts WHERE user_id = '<uuid>';
-- Should show: points_balance = 324, lifetime_points = 324

-- Check transaction
SELECT * FROM rewards_transactions WHERE user_id = '<uuid>';
-- Should show: points_change = 324, transaction_type = 'earned'
```

### In UI
- `/rewards` page shows 324 points
- Recent Activity shows "Points earned from order #..."

## 📝 Testing Checklist

- [ ] SQL policies applied
- [ ] Verification query shows 4 policies
- [ ] Webhook redeployed (if needed)
- [ ] Placed test order while logged in
- [ ] Payment completed
- [ ] Webhook logs show user_id (not null)
- [ ] Webhook logs show points awarded
- [ ] Database shows updated points_balance
- [ ] Database shows transaction record
- [ ] UI shows points at /rewards

## 🎯 Why This Happened

The original migrations created RLS policies for:
- `authenticated` role (logged-in users)
- `anon` role (guest users)

But **forgot** to add policies for:
- `service_role` (Edge Functions/webhooks)

This is a common oversight when setting up RLS!

## 🚀 Prevention

When creating new tables with RLS, always remember:

```sql
-- For users
CREATE POLICY "Users can read own data" ON table_name
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- For guests (if needed)
CREATE POLICY "Anon can read data" ON table_name
  FOR SELECT TO anon
  USING (true);

-- For webhooks/Edge Functions ⭐ DON'T FORGET THIS!
CREATE POLICY "Service role can manage data" ON table_name
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```

---

**After applying this fix, points will be awarded correctly!** 🎉

The webhook will be able to read `user_id` from orders and award points.
