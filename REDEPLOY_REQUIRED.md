# ⚠️ REDEPLOY REQUIRED

## Changes Made to Fix Stripe Checkout

The Stripe integration has been updated to fix the deprecated `redirectToCheckout` method.

### What Changed:

1. **Edge Function** (`create-checkout-session/index.ts`):
   - Now returns `sessionUrl` in addition to `sessionId`
   - This is the direct Stripe Checkout URL

2. **Frontend** (`src/pages/Checkout.tsx`):
   - Removed deprecated `stripe.redirectToCheckout()` method
   - Now uses direct URL redirect: `window.location.href = data.sessionUrl`
   - Removed unused Stripe.js imports

### You Must Redeploy the Edge Function:

```bash
# Redeploy the updated function
supabase functions deploy create-checkout-session
```

### Why This Fix Was Needed:

Stripe deprecated the `redirectToCheckout` method in newer versions of Stripe.js (as of 2025-09-30). The modern approach is to:
1. Create a checkout session on the server (Edge Function)
2. Get the `session.url` from the response
3. Redirect directly to that URL

### Test After Redeploying:

1. Add items to cart
2. Go to checkout
3. Fill in customer information
4. Click "Proceed to Payment"
5. You should be redirected to Stripe's checkout page

The checkout will now work correctly with the latest Stripe.js version!
