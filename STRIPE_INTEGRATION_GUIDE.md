# Stripe Payment Integration Guide

This guide explains how to set up and use Stripe payments with Supabase Edge Functions for the Mad4Coco coffee shop website.

## Overview

The integration includes:
- **Frontend**: React checkout flow with Stripe.js
- **Backend**: Supabase Edge Functions for secure payment processing
- **Database**: PostgreSQL tables for order management
- **Webhooks**: Stripe webhook handler for payment status updates

## Architecture

```
User → Checkout Page → Supabase Edge Function → Stripe Checkout
                                ↓
                        Create Order in DB
                                ↓
                        Return Session ID
                                ↓
                        Redirect to Stripe
                                ↓
                        Payment Success/Cancel
                                ↓
                        Webhook Updates Order
```

## Prerequisites

1. **Supabase Account**: [https://supabase.com](https://supabase.com)
2. **Stripe Account**: [https://stripe.com](https://stripe.com)
3. **Supabase CLI**: Install from [https://supabase.com/docs/guides/cli](https://supabase.com/docs/guides/cli)

## Setup Instructions

### 1. Database Setup

Run the following SQL in your Supabase SQL Editor:

```sql
-- Create orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  order_notes TEXT,
  total_amount DECIMAL(10, 2) NOT NULL,
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'processing', 'completed', 'cancelled'))
);

-- Create order_items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  product_size TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_orders_email ON orders(customer_email);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_stripe_session ON orders(stripe_session_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust based on your auth requirements)
CREATE POLICY "Allow public to insert orders" ON orders
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public to read own orders" ON orders
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public to insert order items" ON order_items
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public to read order items" ON order_items
  FOR SELECT TO anon USING (true);
```

### 2. Environment Variables

Update your `.env` file with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

**Important**: Never commit your `.env` file to version control!

### 3. Deploy Supabase Edge Functions

#### Install Supabase CLI

```bash
npm install -g supabase
```

#### Login to Supabase

```bash
supabase login
```

#### Link Your Project

```bash
supabase link --project-ref your-project-ref
```

#### Set Environment Secrets

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_test_your_secret_key
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

#### Deploy Functions

```bash
# Deploy create-checkout-session function
supabase functions deploy create-checkout-session

# Deploy stripe-webhook function
supabase functions deploy stripe-webhook
```

### 4. Configure Stripe Webhook

1. Go to [Stripe Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter your webhook URL:
   ```
   https://your-project-ref.supabase.co/functions/v1/stripe-webhook
   ```
4. Select events to listen to:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copy the webhook signing secret and update your environment variables

### 5. Test the Integration

#### Test Mode

1. Use Stripe test cards: [https://stripe.com/docs/testing](https://stripe.com/docs/testing)
2. Test card: `4242 4242 4242 4242`
3. Any future expiry date
4. Any 3-digit CVC

#### Local Development

For local testing with webhooks:

```bash
# Install Stripe CLI
stripe listen --forward-to http://localhost:54321/functions/v1/stripe-webhook

# This will give you a webhook secret starting with whsec_
# Use this for local development
```

## Usage

### Customer Flow

1. **Browse Products**: Customer adds items to cart
2. **Checkout**: Customer fills in delivery information
3. **Payment**: Customer is redirected to Stripe Checkout
4. **Confirmation**: Customer sees success/cancel page
5. **Email**: Customer receives order confirmation (configure in Stripe)

### Order Management

Query orders in Supabase:

```sql
-- Get all orders
SELECT * FROM orders ORDER BY created_at DESC;

-- Get order with items
SELECT 
  o.*,
  json_agg(oi.*) as items
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;

-- Get orders by status
SELECT * FROM orders WHERE payment_status = 'paid';
```

## API Reference

### Create Checkout Session

**Endpoint**: `POST /functions/v1/create-checkout-session`

**Request Body**:
```json
{
  "cartItems": [
    {
      "id": "product-id",
      "name": "Product Name",
      "price": 10.99,
      "quantity": 2,
      "selectedSize": "Medium"
    }
  ],
  "customerInfo": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": "123 Main St, City, State 12345",
    "notes": "Optional notes"
  }
}
```

**Response**:
```json
{
  "sessionId": "cs_test_...",
  "orderId": "uuid"
}
```

### Stripe Webhook

**Endpoint**: `POST /functions/v1/stripe-webhook`

Handles the following events:
- `checkout.session.completed`: Updates order status to paid
- `payment_intent.succeeded`: Confirms payment success
- `payment_intent.payment_failed`: Marks payment as failed
- `charge.refunded`: Updates order to refunded status

## Security Best Practices

1. **Never expose secret keys**: Keep `STRIPE_SECRET_KEY` server-side only
2. **Validate webhooks**: Always verify webhook signatures
3. **Use HTTPS**: Ensure all endpoints use HTTPS in production
4. **Row Level Security**: Configure appropriate RLS policies in Supabase
5. **Rate limiting**: Implement rate limiting on Edge Functions
6. **Input validation**: Validate all user inputs before processing

## Troubleshooting

### Common Issues

#### 1. CORS Errors
- Ensure Edge Functions include proper CORS headers
- Check Supabase project settings for allowed origins

#### 2. Webhook Not Firing
- Verify webhook URL is correct
- Check webhook signing secret matches
- Review Stripe Dashboard → Webhooks → Events

#### 3. Payment Not Processing
- Check Stripe Dashboard → Logs for errors
- Verify API keys are correct
- Ensure test mode keys are used in development

#### 4. Database Errors
- Verify tables are created correctly
- Check RLS policies allow necessary operations
- Review Supabase logs for SQL errors

### Debug Mode

Enable debug logging in Edge Functions:

```typescript
console.log('Debug info:', { orderId, sessionId });
```

View logs:
```bash
supabase functions logs create-checkout-session
supabase functions logs stripe-webhook
```

## Production Checklist

- [ ] Replace test API keys with live keys
- [ ] Update webhook URL to production endpoint
- [ ] Configure Stripe email notifications
- [ ] Set up order fulfillment workflow
- [ ] Test complete payment flow
- [ ] Monitor webhook delivery
- [ ] Set up error alerting
- [ ] Review and adjust RLS policies
- [ ] Enable Stripe Radar for fraud prevention
- [ ] Configure tax settings if applicable

## Support

- **Stripe Documentation**: [https://stripe.com/docs](https://stripe.com/docs)
- **Supabase Documentation**: [https://supabase.com/docs](https://supabase.com/docs)
- **Stripe Support**: [https://support.stripe.com](https://support.stripe.com)

## License

This integration is part of the Mad4Coco coffee shop website project.
