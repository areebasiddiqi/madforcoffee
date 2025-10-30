# Auth Token Not Being Passed - Debug Guide

## 🚨 Issue

User is logged in on the frontend, but the Edge Function is not receiving the auth token, so `user_id` is null in orders.

### Symptoms

**Frontend:**
- User is logged in ✅
- User can see "My Orders" and "My Rewards" in header ✅
- Checkout page shows "You'll earn X points!" ✅

**Backend (Edge Function logs):**
```
Authorization header present: false
Auth getUser result: { hasUser: false, userId: null, userEmail: null, error: null }
WARNING: No authenticated user found. Order will be created without user_id.
```

**Result:**
- Order created with `user_id: null` ❌
- No points awarded ❌

## 🔍 Root Cause

The Supabase client on the frontend is not automatically passing the auth token to Edge Functions. This can happen if:

1. Session is not properly initialized
2. Client is using wrong configuration
3. Token has expired
4. CORS issues

## ✅ Solution

### Step 1: Redeploy Edge Function

First, deploy the updated function with better logging:

```bash
supabase functions deploy create-checkout-session
```

### Step 2: Check Frontend Supabase Client

Verify the Supabase client is properly configured:

**File:** `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
})
```

### Step 3: Verify Session Before Checkout

Add session check in Checkout component:

```typescript
// In Checkout.tsx, before handleSubmit
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // Check session
  const { data: { session } } = await supabase.auth.getSession();
  console.log('Current session:', session ? 'Active' : 'None');
  console.log('Session user:', session?.user?.id);

  if (!session && user) {
    console.error('User object exists but no session!');
    toast({
      title: "Session expired",
      description: "Please sign in again",
      variant: "destructive",
    });
    navigate('/login');
    return;
  }

  // ... rest of checkout code
};
```

### Step 4: Test Auth Token Passing

Add this temporary debug code to Checkout:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // DEBUG: Check what's being sent
  const { data: { session } } = await supabase.auth.getSession();
  console.log('=== CHECKOUT DEBUG ===');
  console.log('User from context:', user?.id);
  console.log('Session exists:', !!session);
  console.log('Session access_token:', session?.access_token ? 'Present' : 'Missing');
  
  // ... rest of code
};
```

### Step 5: Check Edge Function Logs

After placing an order, check the logs:

```bash
supabase functions logs create-checkout-session --tail
```

**Look for:**
```
Authorization header present: true  ← Should be true!
Authorization header value: Bearer eyJh...
Auth getUser result: { hasUser: true, userId: '<uuid>', userEmail: 'user@example.com' }
```

## 🐛 Troubleshooting

### Issue 1: Authorization header present: false

**Cause:** Frontend not sending auth token

**Fix:**

1. Check if user is actually logged in:
```typescript
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);
```

2. Verify `.env` file has correct Supabase URL and keys

3. Clear browser storage and re-login:
```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
// Then sign in again
```

### Issue 2: Authorization header present: true, but hasUser: false

**Cause:** Token is invalid or expired

**Fix:**

1. Sign out and sign in again
2. Check token expiration:
```typescript
const { data: { session } } = await supabase.auth.getSession();
console.log('Token expires at:', new Date(session?.expires_at! * 1000));
```

3. Force token refresh:
```typescript
const { data: { session }, error } = await supabase.auth.refreshSession();
console.log('Refreshed session:', session);
```

### Issue 3: Works in development, fails in production

**Cause:** Environment variables not set in production

**Fix:**

1. Verify Vercel/Netlify environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

2. Redeploy after setting variables

### Issue 4: User signs in but session not persisted

**Cause:** Browser blocking cookies/storage

**Fix:**

1. Check browser console for storage errors
2. Ensure site is HTTPS (required for secure cookies)
3. Check browser privacy settings

## 🧪 Testing Steps

### Test 1: Verify User is Logged In

1. Open browser DevTools → Console
2. Run:
```javascript
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);
console.log('User ID:', session?.user?.id);
console.log('Token:', session?.access_token?.substring(0, 20) + '...');
```

**Expected:** Should show user ID and token

### Test 2: Verify Token is Sent

1. Open DevTools → Network tab
2. Place an order
3. Find the request to `create-checkout-session`
4. Check Headers → Request Headers
5. Look for: `Authorization: Bearer eyJh...`

**Expected:** Authorization header should be present

### Test 3: Verify Edge Function Receives Token

1. Deploy function:
```bash
supabase functions deploy create-checkout-session
```

2. Place order while logged in

3. Check logs:
```bash
supabase functions logs create-checkout-session --tail
```

**Expected:**
```
Authorization header present: true
Auth getUser result: { hasUser: true, userId: '<uuid>' }
```

### Test 4: End-to-End Test

1. **Sign out** completely
2. **Sign in** with test account
3. **Add items** to cart ($25)
4. **Go to checkout**
5. **Open DevTools** → Console
6. **Place order**
7. **Check console** for session info
8. **Check Edge Function logs**
9. **Verify order** has `user_id` in database:
```sql
SELECT id, user_id, customer_email, total_amount 
FROM orders 
ORDER BY created_at DESC 
LIMIT 1;
```

**Expected:** `user_id` should be populated

## 🔧 Quick Fixes

### Fix 1: Force Session Refresh Before Checkout

```typescript
// In Checkout.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // Refresh session to ensure token is valid
  if (user) {
    const { error } = await supabase.auth.refreshSession();
    if (error) {
      console.error('Session refresh failed:', error);
      toast({
        title: "Please sign in again",
        description: "Your session has expired",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }
  }

  // ... rest of checkout code
};
```

### Fix 2: Add Retry Logic

```typescript
// In Checkout.tsx
const invokeWithRetry = async (functionName: string, body: any, retries = 2) => {
  for (let i = 0; i <= retries; i++) {
    try {
      const { data, error } = await supabase.functions.invoke(functionName, { body });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      if (i === retries) return { data: null, error };
      
      // Refresh session and retry
      await supabase.auth.refreshSession();
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};
```

### Fix 3: Manual Token Passing (Last Resort)

```typescript
// In Checkout.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const { data: { session } } = await supabase.auth.getSession();
  
  const { data, error } = await supabase.functions.invoke('create-checkout-session', {
    body: {
      cartItems: cart,
      customerInfo: formData,
    },
    headers: {
      Authorization: `Bearer ${session?.access_token}`
    }
  });
  
  // ... rest
};
```

## 📊 Verification Queries

### Check if Orders Have user_id

```sql
SELECT 
  id,
  user_id,
  customer_email,
  total_amount,
  payment_status,
  created_at
FROM orders
ORDER BY created_at DESC
LIMIT 10;
```

### Check Session in Auth

```sql
SELECT 
  id,
  user_id,
  expires_at,
  created_at
FROM auth.sessions
WHERE user_id = '<your-user-id>'
ORDER BY created_at DESC;
```

### Check User Auth

```sql
SELECT 
  id,
  email,
  last_sign_in_at,
  created_at
FROM auth.users
WHERE email = 'your@email.com';
```

## ✅ Success Indicators

After fixing, you should see:

### In Browser Console
```
Session: { user: { id: '<uuid>', email: '...' }, access_token: '...' }
```

### In Edge Function Logs
```
Authorization header present: true
Auth getUser result: { hasUser: true, userId: '<uuid>', userEmail: '...' }
```

### In Database
```sql
-- Order has user_id
user_id: '<uuid>' (not null)
```

### In Webhook Logs
```
Order data: { user_id: '<uuid>', total_amount: 224.91 }
Attempting to award points for user: <uuid>
Points awarded successfully: 224
```

---

**Once the auth token is properly passed, orders will have `user_id` and points will be awarded!** 🎉
