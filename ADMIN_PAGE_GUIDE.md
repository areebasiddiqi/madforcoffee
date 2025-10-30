# Admin Page - Order Management Guide

## Overview

The Admin page provides a comprehensive dashboard for managing customer orders, tracking payments, and updating order statuses.

## Access

Navigate to: **`/admin`**

Example: `http://localhost:5173/admin`

## Features

### 📊 Dashboard Statistics

The admin page displays real-time statistics:

- **Total Orders**: All orders in the system
- **Pending Orders**: Orders awaiting processing
- **Processing Orders**: Orders currently being prepared
- **Completed Orders**: Successfully delivered orders
- **Total Revenue**: Sum of all paid orders

### 📋 Orders Table

View all orders with the following information:

- **Order ID**: Unique identifier (first 8 characters shown)
- **Date**: When the order was placed
- **Customer**: Name and email
- **Amount**: Total order value
- **Payment Status**: 
  - ✅ Paid (green)
  - ⏳ Pending (yellow)
  - ❌ Failed (red)
  - 🔄 Refunded (gray)
- **Order Status**:
  - Pending (yellow)
  - Processing (blue)
  - Completed (green)
  - Cancelled (red)

### 🔍 Order Details

Click the eye icon (👁️) to view detailed order information:

#### Customer Information
- Full name
- Email address
- Phone number
- Delivery address
- Order notes (if provided)
- Order date and time

#### Order Items
- Product name
- Size (if applicable)
- Quantity
- Unit price
- Total price per item
- **Grand Total**

#### Payment & Status Management
- Current payment status (read-only)
- **Order Status Dropdown**: Update order status in real-time
  - Pending → Processing → Completed
  - Or mark as Cancelled

#### Stripe Information
- Stripe Session ID
- Payment Intent ID (when available)

### 🔄 Real-time Updates

- Click **Refresh** button to reload orders
- Order status changes are saved immediately
- Statistics update automatically after changes

## Order Status Workflow

### Recommended Flow:

1. **Pending** → Order just placed, payment processing
2. **Processing** → Payment confirmed, preparing order
3. **Completed** → Order delivered to customer
4. **Cancelled** → Order cancelled (by customer or admin)

## Database Integration

The admin page connects directly to Supabase:

### Tables Used:
- `orders` - Main order information
- `order_items` - Individual products in each order

### Queries:
```sql
-- View all orders
SELECT * FROM orders ORDER BY created_at DESC;

-- View order with items
SELECT o.*, json_agg(oi.*) as items
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.id = 'ORDER_ID'
GROUP BY o.id;
```

## Security Considerations

### ⚠️ Important: This is a Basic Implementation

The current admin page **does not have authentication**. For production use, you should:

1. **Add Authentication**:
   ```typescript
   // Example with Supabase Auth
   import { useEffect } from 'react';
   import { useNavigate } from 'react-router-dom';
   import { supabase } from '@/lib/supabase';

   const Admin = () => {
     const navigate = useNavigate();

     useEffect(() => {
       checkAuth();
     }, []);

     const checkAuth = async () => {
       const { data: { session } } = await supabase.auth.getSession();
       if (!session) {
         navigate('/login');
       }
     };
     // ... rest of component
   };
   ```

2. **Implement Role-Based Access**:
   - Add `user_roles` table in Supabase
   - Check if user has 'admin' role
   - Restrict access to authorized users only

3. **Update RLS Policies**:
   ```sql
   -- Example: Only admins can update orders
   CREATE POLICY "Only admins can update orders" ON orders
     FOR UPDATE TO authenticated
     USING (auth.jwt() ->> 'role' = 'admin');
   ```

4. **Add Admin Login Page**:
   - Create `/login` route
   - Implement Supabase authentication
   - Redirect to admin after successful login

## Customization

### Change Order Statuses

Edit the status options in `Admin.tsx`:

```typescript
<SelectContent>
  <SelectItem value="pending">Pending</SelectItem>
  <SelectItem value="processing">Processing</SelectItem>
  <SelectItem value="completed">Completed</SelectItem>
  <SelectItem value="cancelled">Cancelled</SelectItem>
  {/* Add custom statuses here */}
</SelectContent>
```

### Add Filters

Add filter controls before the table:

```typescript
const [statusFilter, setStatusFilter] = useState('all');

// Filter orders
const filteredOrders = orders.filter(order => 
  statusFilter === 'all' || order.order_status === statusFilter
);
```

### Export Orders

Add export functionality:

```typescript
const exportToCSV = () => {
  const csv = orders.map(order => ({
    id: order.id,
    date: order.created_at,
    customer: order.customer_name,
    amount: order.total_amount,
    status: order.order_status,
  }));
  
  // Convert to CSV and download
  const csvContent = "data:text/csv;charset=utf-8," 
    + Object.keys(csv[0]).join(",") + "\n"
    + csv.map(row => Object.values(row).join(",")).join("\n");
    
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "orders.csv");
  link.click();
};
```

## Troubleshooting

### Orders Not Loading

**Issue**: Empty table or loading spinner

**Solutions**:
1. Check Supabase connection in `.env`
2. Verify RLS policies allow reading orders
3. Check browser console for errors
4. Ensure database tables exist

### Cannot Update Order Status

**Issue**: Status dropdown doesn't save changes

**Solutions**:
1. Check RLS policies allow updates
2. Verify Supabase anon key has correct permissions
3. Check browser console for errors

### Statistics Not Updating

**Issue**: Dashboard stats show incorrect numbers

**Solutions**:
1. Click the Refresh button
2. Check if orders are being fetched correctly
3. Verify payment_status values in database

## Future Enhancements

Consider adding:

- [ ] Authentication & authorization
- [ ] Search and filter functionality
- [ ] Date range filters
- [ ] Export to CSV/PDF
- [ ] Email notifications to customers
- [ ] Order notes/comments system
- [ ] Bulk actions (mark multiple as completed)
- [ ] Print order receipts
- [ ] Customer order history view
- [ ] Analytics and charts
- [ ] Refund processing through Stripe

## API Reference

### Fetch Orders
```typescript
const { data, error } = await supabase
  .from('orders')
  .select('*')
  .order('created_at', { ascending: false });
```

### Fetch Order Items
```typescript
const { data, error } = await supabase
  .from('order_items')
  .select('*')
  .eq('order_id', orderId);
```

### Update Order Status
```typescript
const { error } = await supabase
  .from('orders')
  .update({ order_status: newStatus })
  .eq('id', orderId);
```

## Support

For issues or questions:
1. Check browser console for errors
2. Review Supabase logs
3. Verify database schema matches expected structure
4. Ensure all environment variables are set

---

**Admin page is now ready to use at `/admin`!** 🎉

Remember to add authentication before deploying to production.
