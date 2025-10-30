# Stripe + Supabase Setup Checklist

Quick reference guide for setting up Stripe payments with Supabase Edge Functions.

## ✅ Pre-Setup

- [ ] Create Supabase account and project
- [ ] Create Stripe account (test mode)
- [ ] Install Supabase CLI: `npm install -g supabase`
- [ ] Install Stripe CLI (optional, for local webhook testing)

## ✅ Database Setup

- [ ] Open Supabase SQL Editor
- [ ] Run the SQL script from `STRIPE_INTEGRATION_GUIDE.md` (Section 1)
- [ ] Verify tables created: `orders` and `order_items`
- [ ] Check RLS policies are enabled

## ✅ Environment Variables

- [ ] Copy `.env.example` to `.env` (if exists)
- [ ] Add `VITE_SUPABASE_URL` from Supabase Project Settings
- [ ] Add `VITE_SUPABASE_ANON_KEY` from Supabase Project Settings
- [ ] Add `VITE_STRIPE_PUBLISHABLE_KEY` from Stripe Dashboard
- [ ] Add `STRIPE_SECRET_KEY` from Stripe Dashboard
- [ ] Add `STRIPE_WEBHOOK_SECRET` (will get after webhook setup)

## ✅ Supabase Edge Functions

- [ ] Login to Supabase CLI: `supabase login`
- [ ] Link project: `supabase link --project-ref YOUR_PROJECT_REF`
- [ ] Set secrets:
  ```bash
  supabase secrets set STRIPE_SECRET_KEY=sk_test_...
  supabase secrets set SUPABASE_SERVICE_ROLE_KEY=eyJ...
  ```
- [ ] Deploy functions:
  ```bash
  supabase functions deploy create-checkout-session
  supabase functions deploy stripe-webhook
  ```
- [ ] Verify functions are deployed in Supabase Dashboard

## ✅ Stripe Webhook Configuration

- [ ] Go to Stripe Dashboard → Developers → Webhooks
- [ ] Click "Add endpoint"
- [ ] Enter URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook`
- [ ] Select events:
  - `checkout.session.completed`
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`
  - `charge.refunded`
- [ ] Copy webhook signing secret
- [ ] Update `STRIPE_WEBHOOK_SECRET` in Supabase secrets:
  ```bash
  supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
  ```
- [ ] Redeploy webhook function: `supabase functions deploy stripe-webhook`

## ✅ Frontend Setup

- [ ] Install dependencies: `npm install`
- [ ] Verify `.env` file has all required variables
- [ ] Start dev server: `npm run dev`
- [ ] Test checkout flow with test card: `4242 4242 4242 4242`

## ✅ Testing

- [ ] Add items to cart
- [ ] Proceed to checkout
- [ ] Fill in customer information
- [ ] Click "Proceed to Payment"
- [ ] Complete payment with test card
- [ ] Verify redirect to success page
- [ ] Check order created in Supabase database
- [ ] Verify webhook received in Stripe Dashboard
- [ ] Confirm order status updated to "paid"

## ✅ Production Deployment

- [ ] Switch to Stripe live mode keys
- [ ] Update webhook URL to production domain
- [ ] Test complete flow in production
- [ ] Set up monitoring and alerts
- [ ] Configure Stripe email receipts
- [ ] Enable Stripe Radar for fraud prevention

## 🔧 Troubleshooting

### Issue: CORS Error
**Solution**: Check Supabase Edge Function CORS headers

### Issue: Webhook Not Firing
**Solution**: Verify webhook URL and signing secret

### Issue: Payment Not Processing
**Solution**: Check Stripe Dashboard logs and API keys

### Issue: Database Error
**Solution**: Verify RLS policies and table structure

## 📚 Resources

- Full Guide: `STRIPE_INTEGRATION_GUIDE.md`
- Stripe Docs: https://stripe.com/docs
- Supabase Docs: https://supabase.com/docs
- Test Cards: https://stripe.com/docs/testing

## 🆘 Need Help?

1. Check Supabase function logs: `supabase functions logs FUNCTION_NAME`
2. Review Stripe Dashboard → Developers → Events
3. Verify all environment variables are set correctly
4. Ensure you're using test mode keys during development
