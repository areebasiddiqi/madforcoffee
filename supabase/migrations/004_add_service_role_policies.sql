-- Add service role policies for webhook access
-- The webhook uses service_role key and needs to read/update orders

-- Allow service role to manage all orders (for webhook)
CREATE POLICY "Service role can manage all orders" ON orders
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow service role to manage all order items (for webhook)
CREATE POLICY "Service role can manage all order items" ON order_items
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
