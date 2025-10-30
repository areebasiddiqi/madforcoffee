# Admin Page - Quick Start

## 🚀 Access the Admin Page

Navigate to: **`http://localhost:5173/admin`**

## ✨ Features at a Glance

### Dashboard Overview
- 📊 **5 Key Metrics**: Total Orders, Pending, Processing, Completed, Revenue
- 📋 **Orders Table**: View all orders with customer info and status
- 👁️ **Order Details**: Click eye icon to see full order information
- 🔄 **Real-time Updates**: Refresh button to reload data
- ✏️ **Status Management**: Update order status with dropdown

### What You Can Do

1. **View All Orders**
   - See customer name, email, phone
   - Check payment status (Paid, Pending, Failed, Refunded)
   - Monitor order status (Pending, Processing, Completed, Cancelled)

2. **View Order Details**
   - Customer information and delivery address
   - Complete list of ordered items with prices
   - Order notes from customer
   - Stripe payment information

3. **Update Order Status**
   - Change from Pending → Processing → Completed
   - Mark orders as Cancelled if needed
   - Changes save automatically

4. **Track Revenue**
   - See total revenue from paid orders
   - Monitor order statistics in real-time

## 📸 Quick Actions

### View Order Details
1. Find the order in the table
2. Click the **eye icon** (👁️) in the Actions column
3. Review all order information
4. Update status if needed
5. Close dialog when done

### Update Order Status
1. Open order details
2. Find the "Order Status" dropdown
3. Select new status:
   - **Pending**: Just received
   - **Processing**: Being prepared
   - **Completed**: Delivered
   - **Cancelled**: Cancelled order
4. Status updates immediately

### Refresh Orders
- Click the **Refresh** button in the top right
- All data reloads from database
- Statistics update automatically

## ⚠️ Important Notes

### Security Warning
**This admin page has NO authentication!** 

Anyone who knows the URL can access it. Before production:
- Add login page
- Implement authentication
- Add role-based access control

See `ADMIN_PAGE_GUIDE.md` for security implementation details.

### Database Requirements
Make sure you've run the database migration:
- Tables: `orders` and `order_items` must exist
- RLS policies must allow reading and updating

### First Time Setup
1. Ensure database is set up (see `SETUP_CHECKLIST.md`)
2. Deploy Edge Functions (see `DEPLOY_EDGE_FUNCTIONS.md`)
3. Place at least one test order
4. Navigate to `/admin`

## 🎨 UI Components

The admin page uses:
- **shadcn/ui** components (Table, Dialog, Select, Badge, Card)
- **Lucide React** icons
- **Responsive design** (works on mobile and desktop)

## 📊 Order Status Colors

- 🟡 **Pending**: Yellow badge
- 🔵 **Processing**: Blue badge
- 🟢 **Completed**: Green badge
- 🔴 **Cancelled**: Red badge

## 💳 Payment Status Icons

- ✅ **Paid**: Green with checkmark
- ⏰ **Pending**: Gray with clock
- ❌ **Failed**: Red with X
- 🔄 **Refunded**: Gray with refresh icon

## 🔗 Related Documentation

- **Full Guide**: `ADMIN_PAGE_GUIDE.md`
- **Setup**: `SETUP_CHECKLIST.md`
- **Stripe Integration**: `STRIPE_INTEGRATION_GUIDE.md`
- **Database Schema**: `supabase/migrations/001_create_orders_tables.sql`

## 🆘 Troubleshooting

**No orders showing?**
- Check if database tables exist
- Verify RLS policies
- Place a test order first

**Can't update status?**
- Check RLS policies allow updates
- Verify Supabase connection
- Check browser console for errors

**Statistics wrong?**
- Click Refresh button
- Check database data directly
- Verify payment_status values

---

**Admin page is ready! Visit `/admin` to start managing orders.** 🎉
