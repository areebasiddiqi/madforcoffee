-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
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
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  product_size TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_stripe_session ON orders(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public to insert orders" ON orders;
DROP POLICY IF EXISTS "Allow public to read own orders" ON orders;
DROP POLICY IF EXISTS "Allow public to insert order items" ON order_items;
DROP POLICY IF EXISTS "Allow public to read order items" ON order_items;

-- Create policies for public access (adjust based on your auth requirements)
CREATE POLICY "Allow public to insert orders" ON orders
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public to read own orders" ON orders
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public to insert order items" ON order_items
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public to read order items" ON order_items
  FOR SELECT TO anon USING (true);

-- Create policies for authenticated users (if you add auth later)
CREATE POLICY "Allow authenticated to insert orders" ON orders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated to read orders" ON orders
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated to insert order items" ON order_items
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated to read order items" ON order_items
  FOR SELECT TO authenticated USING (true);

-- Create a view for order summaries (optional, useful for admin dashboards)
CREATE OR REPLACE VIEW order_summaries AS
SELECT 
  o.id,
  o.created_at,
  o.customer_name,
  o.customer_email,
  o.total_amount,
  o.payment_status,
  o.order_status,
  COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.created_at, o.customer_name, o.customer_email, o.total_amount, o.payment_status, o.order_status
ORDER BY o.created_at DESC;
