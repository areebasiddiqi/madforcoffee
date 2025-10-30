# Test Session - Quick Debug

## 🔍 Quick Test

Open your browser console and run these commands one by one:

### Test 1: Check if Supabase is loaded
```javascript
console.log('Supabase:', typeof supabase);
```
**Expected:** `object`

### Test 2: Check current session
```javascript
const { data: { session }, error } = await supabase.auth.getSession();
console.log('Session test:', {
  error: error,
  hasSession: !!session,
  userId: session?.user?.id,
  email: session?.user?.email,
  hasAccessToken: !!session?.access_token,
  tokenPreview: session?.access_token?.substring(0, 30)
});
```

**Expected if logged in:**
```
{
  error: null,
  hasSession: true,
  userId: "<uuid>",
  email: "your@email.com",
  hasAccessToken: true,
  tokenPreview: "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```

**If you see hasSession: false**, the session is not persisting!

### Test 3: Check localStorage
```javascript
const keys = Object.keys(localStorage);
const authKeys = keys.filter(k => k.includes('auth') || k.includes('supabase'));
console.log('Auth keys in localStorage:', authKeys);

// Check the actual token
authKeys.forEach(key => {
  const value = localStorage.getItem(key);
  console.log(key, ':', value ? 'Present' : 'Missing');
});
```

**Expected:** Should show at least one key like `sb-<project>-auth-token`

### Test 4: Try to get user
```javascript
const { data: { user }, error } = await supabase.auth.getUser();
console.log('User test:', {
  error: error,
  hasUser: !!user,
  userId: user?.id,
  email: user?.email
});
```

## 📋 What to Report

Please run all 4 tests and tell me:

1. **Test 1 result:** Is Supabase loaded?
2. **Test 2 result:** Does session exist? What's the full output?
3. **Test 3 result:** What auth keys are in localStorage?
4. **Test 4 result:** Can we get the user?

## 🚨 If Session is False

If Test 2 shows `hasSession: false`, try this:

### Force a new login
```javascript
// Sign out completely
await supabase.auth.signOut();

// Clear storage
localStorage.clear();
sessionStorage.clear();

// Refresh page
location.reload();
```

Then:
1. Sign in again
2. Run Test 2 again
3. Check if session now exists

## 🔧 Alternative: Check if Code Updated

In the browser console, check if the new checkout code is loaded:

```javascript
// This will error if the page hasn't loaded the new code
// Look at the checkout page source
console.log('Checking checkout page...');
```

Then manually check the Network tab:
1. Open DevTools → Network
2. Reload the page
3. Find the `Checkout.tsx` or main bundle file
4. Check if it contains the text "=== CHECKOUT DEBUG ==="

If it doesn't contain that text, the new code isn't deployed yet.

## 🎯 Most Likely Issues

1. **Session not persisting** - localStorage doesn't have auth token
2. **Code not updated** - Browser still has old cached code
3. **Session expired** - Need to sign in again
4. **Supabase config issue** - Client not configured correctly

Run the tests above and report back what you see!
