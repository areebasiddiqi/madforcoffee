# Deploy Supabase Edge Functions - Step by Step

## ⚠️ Fix for "You did not provide an API key" Error

This error means the Stripe API key is not set in Supabase Edge Functions environment. Follow these steps to fix it:

## Prerequisites

1. **Install Supabase CLI**
```bash
npm install -g supabase
```

2. **Get Your Credentials**
- Supabase Project Reference ID (from Supabase Dashboard → Project Settings → General)
- Supabase Service Role Key (from Supabase Dashboard → Project Settings → API)
- Stripe Secret Key (from your `.env` file: `STRIPE_SECRET_KEY`)

## Step-by-Step Deployment

### Step 1: Login to Supabase CLI

```bash
supabase login
```

This will open a browser window. Login with your Supabase account.

### Step 2: Link Your Project

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

Replace `YOUR_PROJECT_REF` with your actual project reference (e.g., `hcsgxtbtesjltdggpoxl`).

### Step 3: Set Environment Secrets

**CRITICAL**: You must set these secrets before deploying the functions.

```bash
# Set Stripe Secret Key (from your .env file)
supabase secrets set STRIPE_SECRET_KEY=sk_test_51RGEC6PhoypBuKkNdWvwC0g0ak4JfTgqbDSzoH6LsCXheixUxoukVPQ39QqT2B8MqeOkNQkLqrSW6kpFZw15K9iS005sUuD9RG

# Set Supabase Service Role Key (from Supabase Dashboard → Project Settings → API)
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Set Stripe Webhook Secret (you'll get this after creating the webhook)
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_nhwISChJ9xQpEGOwnSqUKcyOqI9WYphZ
```

**Note**: Replace the values with your actual keys from the `.env` file and Supabase dashboard.

### Step 4: Verify Secrets Are Set

```bash
supabase secrets list
```

You should see:
- `STRIPE_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_WEBHOOK_SECRET`

### Step 5: Deploy Edge Functions

```bash
# Deploy create-checkout-session function
supabase functions deploy create-checkout-session

# Deploy stripe-webhook function
supabase functions deploy stripe-webhook
```

### Step 6: Get Function URLs

After deployment, you'll see URLs like:
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-checkout-session
https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook
```

## Testing the Deployment

### Test create-checkout-session

```bash
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-checkout-session \
  -H "Content-Type: application/json" \
  -H "apikey: YOUR_SUPABASE_ANON_KEY" \
  -d '{
    "cartItems": [
      {
        "id": "test",
        "name": "Test Product",
        "price": 10.00,
        "quantity": 1
      }
    ],
    "customerInfo": {
      "name": "Test User",
      "email": "test@example.com",
      "phone": "1234567890",
      "address": "123 Test St"
    }
  }'
```

If successful, you'll get a response with `sessionId` and `orderId`.

## Common Issues & Solutions

### Issue 1: "You did not provide an API key"

**Cause**: `STRIPE_SECRET_KEY` not set in Supabase secrets.

**Solution**:
```bash
# Set the secret
supabase secrets set STRIPE_SECRET_KEY=sk_test_YOUR_KEY

# Redeploy the function
supabase functions deploy create-checkout-session
```

### Issue 2: "Project not linked"

**Cause**: You haven't linked your local project to Supabase.

**Solution**:
```bash
supabase link --project-ref YOUR_PROJECT_REF
```

### Issue 3: "Unauthorized"

**Cause**: Missing or incorrect Supabase anon key in request.

**Solution**: Add the `apikey` header with your Supabase anon key from `.env`:
```bash
-H "apikey: YOUR_SUPABASE_ANON_KEY"
```

### Issue 4: Secrets not updating

**Cause**: Secrets are cached until function is redeployed.

**Solution**: Always redeploy after setting secrets:
```bash
supabase secrets set STRIPE_SECRET_KEY=sk_test_YOUR_KEY
supabase functions deploy create-checkout-session
```

## View Function Logs

To debug issues, view the function logs:

```bash
# View create-checkout-session logs
supabase functions logs create-checkout-session

# View stripe-webhook logs
supabase functions logs stripe-webhook

# Follow logs in real-time
supabase functions logs create-checkout-session --follow
```

## Quick Reference Commands

```bash
# Login
supabase login

# Link project
supabase link --project-ref YOUR_PROJECT_REF

# Set secrets
supabase secrets set KEY=value

# List secrets
supabase secrets list

# Deploy function
supabase functions deploy FUNCTION_NAME

# View logs
supabase functions logs FUNCTION_NAME

# Delete function
supabase functions delete FUNCTION_NAME
```

## Your Actual Values

Based on your `.env` file, use these values:

```bash
# Stripe Secret Key (already in your .env)
supabase secrets set STRIPE_SECRET_KEY=sk_test_51RGEC6PhoypBuKkNdWvwC0g0ak4JfTgqbDSzoH6LsCXheixUxoukVPQ39QqT2B8MqeOkNQkLqrSW6kpFZw15K9iS005sUuD9RG

# Stripe Webhook Secret (already in your .env)
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_nhwISChJ9xQpEGOwnSqUKcyOqI9WYphZ

# Supabase Service Role Key (get from Supabase Dashboard → Project Settings → API)
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY_FROM_DASHBOARD
```

## Next Steps After Deployment

1. ✅ Verify functions are deployed in Supabase Dashboard → Edge Functions
2. ✅ Test the checkout flow in your app
3. ✅ Configure Stripe webhook (see `STRIPE_INTEGRATION_GUIDE.md`)
4. ✅ Test with Stripe test card: `4242 4242 4242 4242`

## Need Help?

- Check function logs: `supabase functions logs FUNCTION_NAME`
- Verify secrets are set: `supabase secrets list`
- Ensure you're using the correct project ref
- Make sure all environment variables are set correctly

---

**After following these steps, the "You did not provide an API key" error should be resolved!**
