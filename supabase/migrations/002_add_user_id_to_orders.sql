-- Add user_id column to orders table to link with auth.users
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);

-- Update RLS policies to work with user_id
DROP POLICY IF EXISTS "Allow public to read own orders" ON orders;
DROP POLICY IF EXISTS "Allow authenticated to read orders" ON orders;

-- Allow users to read their own orders (by user_id)
CREATE POLICY "Allow users to read own orders" ON orders
  FOR SELECT TO authenticated 
  USING (user_id = auth.uid());

-- Allow anon users to read all orders (for guest checkout and admin)
CREATE POLICY "Allow anon to read orders" ON orders
  FOR SELECT TO anon 
  USING (true);

-- Update order_items policies
DROP POLICY IF EXISTS "Allow public to read order items" ON order_items;
DROP POLICY IF EXISTS "Allow authenticated to read order items" ON order_items;

CREATE POLICY "Allow users to read own order items" ON order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Allow anon to read order items" ON order_items
  FOR SELECT TO anon
  USING (true);
