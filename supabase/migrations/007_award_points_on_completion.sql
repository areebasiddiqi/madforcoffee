-- Function to award points when order is marked as completed
CREATE OR REPLACE FUNCTION award_points_on_order_completion()
RETURNS TRIGGER AS $$
DECLARE
  points_to_award INTEGER;
  user_account_id UUID;
BEGIN
  -- Only proceed if order status changed to 'completed' and it wasn't completed before
  IF NEW.order_status = 'completed' AND (OLD.order_status IS NULL OR OLD.order_status != 'completed') THEN
    
    -- Only award points if user_id exists
    IF NEW.user_id IS NOT NULL THEN
      
      -- Calculate points (10% of order total, rounded)
      points_to_award := FLOOR(NEW.total_amount * 0.10);
      
      -- Ensure at least 1 point is awarded
      IF points_to_award < 1 THEN
        points_to_award := 1;
      END IF;
      
      -- Check if user has a rewards account
      SELECT id INTO user_account_id
      FROM rewards_accounts
      WHERE user_id = NEW.user_id;
      
      -- If no rewards account exists, create one
      IF user_account_id IS NULL THEN
        INSERT INTO rewards_accounts (user_id, points_balance, lifetime_points, tier)
        VALUES (NEW.user_id, 0, 0, 'sweet_start')
        RETURNING id INTO user_account_id;
      END IF;
      
      -- Update points balance and lifetime points
      UPDATE rewards_accounts
      SET 
        points_balance = points_balance + points_to_award,
        lifetime_points = lifetime_points + points_to_award,
        updated_at = NOW()
      WHERE user_id = NEW.user_id;
      
      -- Record the transaction
      INSERT INTO rewards_transactions (
        user_id,
        order_id,
        points_change,
        transaction_type,
        description
      ) VALUES (
        NEW.user_id,
        NEW.id,
        points_to_award,
        'earned',
        'Points earned from order #' || SUBSTRING(NEW.id::TEXT, 1, 8)
      );
      
      -- Update tier if needed
      DECLARE
        current_lifetime_points INTEGER;
        new_tier TEXT;
      BEGIN
        SELECT lifetime_points INTO current_lifetime_points
        FROM rewards_accounts
        WHERE user_id = NEW.user_id;
        
        -- Determine new tier
        IF current_lifetime_points >= 500 THEN
          new_tier := 'cocoa_royalty';
        ELSIF current_lifetime_points >= 200 THEN
          new_tier := 'chocolate_lover';
        ELSE
          new_tier := 'sweet_start';
        END IF;
        
        -- Update tier if changed
        UPDATE rewards_accounts
        SET tier = new_tier
        WHERE user_id = NEW.user_id
        AND tier != new_tier;
      END;
      
      RAISE NOTICE 'Awarded % points to user % for order %', points_to_award, NEW.user_id, NEW.id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on orders table
DROP TRIGGER IF EXISTS trigger_award_points_on_completion ON orders;

CREATE TRIGGER trigger_award_points_on_completion
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION award_points_on_order_completion();

-- Add comment
COMMENT ON FUNCTION award_points_on_order_completion() IS 
  'Automatically awards reward points when an order status changes to completed';
