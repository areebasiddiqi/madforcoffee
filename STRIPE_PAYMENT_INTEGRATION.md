# Stripe Payment Integration - Quick Start

## 🎯 What's Included

This coffee shop website now has a complete Stripe payment integration with Supabase Edge Functions:

### ✅ Features Implemented

- **Secure Checkout**: Stripe Checkout hosted payment page
- **Order Management**: PostgreSQL database for order tracking
- **Webhook Handling**: Automatic order status updates
- **Payment Success/Cancel Pages**: User-friendly confirmation pages
- **Database Schema**: Orders and order items tables with RLS
- **Edge Functions**: Serverless functions for payment processing

## 📁 Project Structure

```
mad4coco-online-treats/
├── src/
│   ├── lib/
│   │   └── supabase.ts              # Supabase client & types
│   ├── pages/
│   │   ├── Checkout.tsx             # Updated with Stripe integration
│   │   ├── PaymentSuccess.tsx       # Payment success page
│   │   └── PaymentCancel.tsx        # Payment cancelled page
│   └── App.tsx                      # Updated with new routes
├── supabase/
│   ├── functions/
│   │   ├── create-checkout-session/ # Creates Stripe checkout
│   │   │   └── index.ts
│   │   └── stripe-webhook/          # Handles Stripe webhooks
│   │       └── index.ts
│   ├── migrations/
│   │   └── 001_create_orders_tables.sql
│   └── config.toml                  # Supabase configuration
├── STRIPE_INTEGRATION_GUIDE.md      # Detailed setup guide
└── SETUP_CHECKLIST.md               # Quick setup checklist
```

## 🚀 Quick Setup (5 Steps)

### 1. Database Setup
Run the SQL migration in your Supabase SQL Editor:
```bash
# File: supabase/migrations/001_create_orders_tables.sql
```

### 2. Environment Variables
Your `.env` already has Stripe keys. Verify they're correct:
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 3. Deploy Edge Functions
```bash
# Install Supabase CLI
npm install -g supabase

# Login and link project
supabase login
supabase link --project-ref YOUR_PROJECT_REF

# Set secrets
supabase secrets set STRIPE_SECRET_KEY=sk_test_...
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Deploy functions
supabase functions deploy create-checkout-session
supabase functions deploy stripe-webhook
```

### 4. Configure Stripe Webhook
1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Add endpoint: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook`
3. Select events: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`
4. Copy webhook secret and update:
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
supabase functions deploy stripe-webhook
```

### 5. Test the Integration
```bash
npm run dev
```
- Add items to cart
- Go to checkout
- Use test card: `4242 4242 4242 4242`
- Complete payment
- Verify order in Supabase database

## 🔑 Key Files Modified

### Frontend Changes

**`src/pages/Checkout.tsx`**
- Integrated Stripe checkout flow
- Calls `create-checkout-session` Edge Function
- Redirects to Stripe hosted checkout page

**`src/pages/PaymentSuccess.tsx`** (NEW)
- Displays payment confirmation
- Clears cart after successful payment
- Shows transaction ID

**`src/pages/PaymentCancel.tsx`** (NEW)
- Handles cancelled payments
- Preserves cart items
- Allows return to checkout

**`src/lib/supabase.ts`** (NEW)
- Supabase client initialization
- TypeScript types for database tables

**`src/App.tsx`**
- Added routes for `/payment-success` and `/payment-cancel`

### Backend (Supabase Edge Functions)

**`supabase/functions/create-checkout-session/index.ts`**
- Creates order in database
- Generates Stripe checkout session
- Returns session ID to frontend

**`supabase/functions/stripe-webhook/index.ts`**
- Verifies webhook signatures
- Updates order status based on payment events
- Handles payment success, failure, and refunds

### Database

**`supabase/migrations/001_create_orders_tables.sql`**
- Creates `orders` table
- Creates `order_items` table
- Sets up indexes and RLS policies
- Creates order summary view

## 💳 Payment Flow

```
1. User adds items to cart
   ↓
2. User fills checkout form
   ↓
3. Frontend calls create-checkout-session
   ↓
4. Edge Function creates order in DB
   ↓
5. Edge Function creates Stripe session
   ↓
6. User redirected to Stripe Checkout
   ↓
7. User completes payment
   ↓
8. Stripe sends webhook to stripe-webhook function
   ↓
9. Webhook updates order status to "paid"
   ↓
10. User redirected to success page
```

## 🧪 Testing

### Test Cards
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

Use any future expiry date and any 3-digit CVC.

### Verify Integration
1. Check order created in Supabase `orders` table
2. Verify webhook received in Stripe Dashboard → Events
3. Confirm order status updated to "paid"
4. Test payment cancellation flow

## 📊 Database Queries

### View All Orders
```sql
SELECT * FROM orders ORDER BY created_at DESC;
```

### View Order with Items
```sql
SELECT 
  o.*,
  json_agg(oi.*) as items
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.id = 'ORDER_UUID'
GROUP BY o.id;
```

### Order Summary View
```sql
SELECT * FROM order_summaries;
```

## 🔒 Security Notes

- ✅ Stripe secret keys are server-side only (Edge Functions)
- ✅ Webhook signatures are verified
- ✅ Row Level Security (RLS) enabled on tables
- ✅ CORS headers configured for Edge Functions
- ✅ Environment variables not committed to git

## 📚 Documentation

- **Detailed Guide**: `STRIPE_INTEGRATION_GUIDE.md`
- **Setup Checklist**: `SETUP_CHECKLIST.md`
- **Stripe Docs**: https://stripe.com/docs
- **Supabase Docs**: https://supabase.com/docs

## 🐛 Troubleshooting

### Common Issues

**CORS Error**
- Check Edge Function CORS headers
- Verify Supabase project settings

**Webhook Not Firing**
- Verify webhook URL is correct
- Check webhook signing secret matches
- Review Stripe Dashboard → Webhooks → Events

**Payment Not Processing**
- Check Stripe Dashboard → Logs
- Verify API keys are correct
- Ensure using test mode keys in development

**Database Error**
- Verify tables created correctly
- Check RLS policies
- Review Supabase logs

### View Logs
```bash
# Edge Function logs
supabase functions logs create-checkout-session
supabase functions logs stripe-webhook
```

## 🚀 Production Deployment

Before going live:
- [ ] Switch to Stripe live mode keys
- [ ] Update webhook URL to production domain
- [ ] Test complete flow in production
- [ ] Set up monitoring and alerts
- [ ] Configure Stripe email receipts
- [ ] Enable Stripe Radar for fraud prevention
- [ ] Review and adjust RLS policies
- [ ] Set up order fulfillment workflow

## 📞 Support

For issues or questions:
1. Check the detailed guide: `STRIPE_INTEGRATION_GUIDE.md`
2. Review Stripe Dashboard logs
3. Check Supabase function logs
4. Verify all environment variables

---

**Integration completed successfully!** 🎉

The coffee shop website now has a fully functional Stripe payment system with Supabase Edge Functions.
