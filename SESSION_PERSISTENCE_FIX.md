# Session Persistence Fix - CRITICAL

## 🚨 Root Cause Found!

The Supabase client was **not configured to persist sessions**! This means even though users logged in, the session wasn't being saved, so it was lost when making API calls.

## ✅ Fixes Applied

### Fix 1: Configure Supabase Client to Persist Sessions

**File**: `src/lib/supabase.ts`

**Before:**
```typescript
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**After:**
```typescript
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,        // ← Save session to localStorage
    autoRefreshToken: true,       // ← Auto-refresh when expired
    detectSessionInUrl: true,     // ← Detect session from URL params
    storage: window.localStorage, // ← Use localStorage for persistence
  }
});
```

### Fix 2: Enhanced Checkout with Session Refresh

**File**: `src/pages/Checkout.tsx`

Added:
- Comprehensive session debugging
- Automatic session refresh if session is missing
- Detailed console logging

## 🚀 How to Test

### Step 1: CRITICAL - Restart Everything

**Stop all running processes:**
- Stop dev server (Ctrl+C)
- Stop Supabase local (if running)

**Clear browser completely:**
1. Open DevTools → Application tab
2. Clear all storage:
   - Local Storage → Clear
   - Session Storage → Clear
   - Cookies → Clear all
3. Or just run in browser console:
```javascript
localStorage.clear();
sessionStorage.clear();
```

**Restart dev server:**
```bash
npm run dev
```

### Step 2: Fresh Login

1. Go to site (hard refresh: Ctrl+Shift+R)
2. Click "Sign In"
3. Log in with your account
4. **Open DevTools → Console**
5. Run this to verify session:
```javascript
const { data: { session } } = await supabase.auth.getSession();
console.log('Session check:', {
  exists: !!session,
  userId: session?.user?.id,
  hasToken: !!session?.access_token
});
```

**Expected output:**
```
Session check: {
  exists: true,
  userId: '<your-user-id>',
  hasToken: true
}
```

### Step 3: Test Checkout

1. Add items to cart ($25)
2. Go to checkout
3. **Keep DevTools Console open**
4. Fill in delivery info
5. Click "Proceed to Payment"

**In console, you should see:**
```
=== CHECKOUT DEBUG ===
User from context: <user-id>
Session error: null
Session exists: true
Session user: <user-id>
Access token exists: true
Access token preview: eyJhbGciOiJIUzI1NiIs...
```

### Step 4: Check Edge Function Logs

```bash
supabase functions logs create-checkout-session --tail
```

**You should NOW see:**
```
Authorization header present: true  ✅
Authorization header value: Bearer eyJh...
Auth getUser result: { 
  hasUser: true, 
  userId: '<uuid>', 
  userEmail: 'user@email.com',
  error: null 
}  ✅
```

### Step 5: Complete Payment and Verify Points

1. Complete payment with test card: `4242 4242 4242 4242`
2. Check webhook logs:
```bash
supabase functions logs stripe-webhook --tail
```

**Should show:**
```
Order data: { user_id: '<uuid>', total_amount: 25 }  ✅
Attempting to award points for user: <uuid>
Points awarded successfully: 25  ✅
```

3. Go to `/rewards` → Should show 25 points! 🎉

## 🐛 Troubleshooting

### Issue: Session exists: false

**Cause:** Session not persisting

**Fix:**
1. Verify `src/lib/supabase.ts` has the auth config
2. Clear browser storage completely
3. Restart dev server
4. Sign in again
5. Check localStorage in DevTools:
   - Application → Local Storage → your domain
   - Should see `sb-<project>-auth-token`

### Issue: "No session but user exists"

**Cause:** Auth context has user but session is missing

**The code will automatically:**
1. Detect this mismatch
2. Attempt to refresh the session
3. Use the refreshed session
4. Log: "Using refreshed session"

### Issue: Access token exists: false

**Cause:** Token expired or corrupted

**Fix:**
1. Sign out
2. Clear storage
3. Sign in again

### Issue: Still getting "Authorization header present: false"

**Possible causes:**
1. Dev server not restarted
2. Browser cache not cleared
3. Old code still loaded

**Fix:**
```bash
# Stop dev server
# Clear browser completely
# Delete node_modules/.vite cache
rm -rf node_modules/.vite

# Restart
npm run dev
```

## 📊 Verification Checklist

Before testing:
- [ ] Updated `src/lib/supabase.ts` with auth config
- [ ] Updated `src/pages/Checkout.tsx` with session handling
- [ ] Restarted dev server
- [ ] Cleared browser storage
- [ ] Hard refreshed browser

During test:
- [ ] Signed in successfully
- [ ] Session check shows `exists: true`
- [ ] localStorage has `sb-*-auth-token`
- [ ] Console shows "=== CHECKOUT DEBUG ===" logs
- [ ] Console shows "Session exists: true"
- [ ] Console shows "Access token exists: true"

Edge Function logs:
- [ ] "Authorization header present: true"
- [ ] "Auth getUser result: { hasUser: true }"
- [ ] Order created with user_id

Webhook logs:
- [ ] "Order data: { user_id: '<uuid>' }"
- [ ] "Points awarded successfully"

Final verification:
- [ ] `/rewards` shows points
- [ ] Database has points in rewards_accounts
- [ ] Database has transaction in rewards_transactions

## 🎯 Why This Fixes Everything

### The Problem Chain

1. ❌ Supabase client not configured to persist sessions
2. ❌ User logs in → session created but not saved
3. ❌ User navigates → session lost
4. ❌ Checkout tries to get session → returns null
5. ❌ No auth token passed to Edge Function
6. ❌ Edge Function can't identify user
7. ❌ Order created without user_id
8. ❌ No points awarded

### The Solution Chain

1. ✅ Configure Supabase client with `persistSession: true`
2. ✅ User logs in → session saved to localStorage
3. ✅ User navigates → session persists
4. ✅ Checkout gets session → returns valid session
5. ✅ Auth token passed in headers
6. ✅ Edge Function identifies user
7. ✅ Order created with user_id
8. ✅ Points awarded! 🎉

## 🔍 How to Verify Session Persistence

### Check 1: LocalStorage

Open DevTools → Application → Local Storage → your domain

Look for key: `sb-<project-ref>-auth-token`

Value should be a JSON object with:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "...",
  "expires_at": 1234567890,
  "user": { ... }
}
```

### Check 2: Session API

In browser console:
```javascript
// Check session
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);

// Check user
const { data: { user } } = await supabase.auth.getUser();
console.log('User:', user);
```

Both should return data (not null).

### Check 3: Network Tab

1. Open DevTools → Network
2. Make any Supabase request
3. Check request headers
4. Should see: `apikey: <anon-key>`
5. For auth requests, should see: `Authorization: Bearer <token>`

## ✅ Success Indicators

After applying fixes and testing:

### Browser Console
```
Session check: { exists: true, userId: '<uuid>', hasToken: true }
=== CHECKOUT DEBUG ===
Session exists: true
Access token exists: true
```

### Edge Function Logs
```
Authorization header present: true
Auth getUser result: { hasUser: true, userId: '<uuid>' }
```

### Webhook Logs
```
Order data: { user_id: '<uuid>', total_amount: 25 }
Points awarded successfully: 25
```

### Database
```sql
-- Order has user_id
SELECT user_id FROM orders ORDER BY created_at DESC LIMIT 1;
-- Result: <uuid> (NOT NULL!)

-- Points awarded
SELECT points_balance FROM rewards_accounts WHERE user_id = '<uuid>';
-- Result: 25
```

### UI
- `/rewards` shows 25 points
- Recent Activity shows transaction
- Tier shows "Sweet Start"

---

**This is the final fix! Session persistence was the missing piece.** 🎉

After restarting with cleared storage, everything will work end-to-end!
