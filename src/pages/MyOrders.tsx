import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ReviewDialog } from "@/components/ReviewDialog";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  Loader2,
  ShoppingBag,
} from "lucide-react";

type Order = {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  order_notes: string | null;
  total_amount: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  order_status: 'pending' | 'processing' | 'completed' | 'cancelled';
  stripe_payment_intent_id: string | null;
  stripe_session_id: string | null;
};

type OrderItem = {
  id: string;
  product_name: string;
  product_size: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
};

const MyOrders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchOrders();
    
    // Show review dialog after 1 second when page loads
    setTimeout(() => {
      setShowReviewDialog(true);
    }, 1000);
  }, [user, navigate]);

  const fetchOrders = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Query orders by user_id (primary) and email (fallback for old orders)
      const { data: userOrders, error: userError } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (userError) throw userError;

      // Also get orders by email (for orders created before user_id was added)
      const { data: emailOrders, error: emailError } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_email', user.email)
        .is('user_id', null)
        .order('created_at', { ascending: false });

      if (emailError) throw emailError;

      // Combine and deduplicate orders
      const allOrders = [...(userOrders || []), ...(emailOrders || [])];
      const uniqueOrders = Array.from(
        new Map(allOrders.map(order => [order.id, order])).values()
      );

      setOrders(uniqueOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Error",
        description: "Failed to fetch your orders",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const viewOrderDetails = async (order: Order) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);

    try {
      const { data, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id);

      if (error) throw error;
      setOrderItems(data || []);
    } catch (error) {
      console.error('Error fetching order items:', error);
      toast({
        title: "Error",
        description: "Failed to fetch order details",
        variant: "destructive",
      });
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    const config: Record<string, { variant: any; icon: any; label: string }> = {
      paid: { variant: "default", icon: CheckCircle, label: "Paid" },
      pending: { variant: "secondary", icon: Clock, label: "Pending" },
      failed: { variant: "destructive", icon: XCircle, label: "Failed" },
      refunded: { variant: "outline", icon: RefreshCw, label: "Refunded" },
    };

    const item = config[status] || config.pending;
    const Icon = item.icon;

    return (
      <Badge variant={item.variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {item.label}
      </Badge>
    );
  };

  const getOrderStatusBadge = (status: string) => {
    const config: Record<string, { className: string; icon: any; label: string }> = {
      pending: { className: "bg-yellow-100 text-yellow-800", icon: Clock, label: "Pending" },
      processing: { className: "bg-blue-100 text-blue-800", icon: Package, label: "Processing" },
      completed: { className: "bg-green-100 text-green-800", icon: CheckCircle, label: "Completed" },
      cancelled: { className: "bg-red-100 text-red-800", icon: XCircle, label: "Cancelled" },
    };

    const item = config[status] || config.pending;
    const Icon = item.icon;

    return (
      <Badge className={`${item.className} flex items-center gap-1 w-fit`}>
        <Icon className="h-3 w-3" />
        {item.label}
      </Badge>
    );
  };

  const getOrderStatusMessage = (status: string) => {
    const messages: Record<string, string> = {
      pending: "Your order has been received and is awaiting confirmation.",
      processing: "Your order is being prepared. We'll notify you when it's ready!",
      completed: "Your order has been delivered. Enjoy your treats!",
      cancelled: "This order has been cancelled.",
    };
    return messages[status] || "";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--chocolate-dark))]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[hsl(var(--chocolate-dark))]">
              My Orders
            </h1>
            <p className="text-muted-foreground mt-2">
              Track and manage your orders
            </p>
          </div>
          <Button onClick={fetchOrders} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                Start shopping to see your orders here
              </p>
              <Button
                variant="chocolate"
                onClick={() => navigate("/shop")}
              >
                Browse Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Placed on {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[hsl(var(--chocolate-dark))]">
                        ${Number(order.total_amount).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Payment Status</p>
                        {getPaymentStatusBadge(order.payment_status)}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Order Status</p>
                        {getOrderStatusBadge(order.order_status)}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewOrderDetails(order)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm">{getOrderStatusMessage(order.order_status)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Order Details Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
              <DialogDescription>
                Order #{selectedOrder?.id.slice(0, 8).toUpperCase()}
              </DialogDescription>
            </DialogHeader>

            {selectedOrder && (
              <div className="space-y-6">
                {/* Order Status Timeline */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">Current Status</h3>
                    {getOrderStatusBadge(selectedOrder.order_status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getOrderStatusMessage(selectedOrder.order_status)}
                  </p>
                </div>

                {/* Delivery Information */}
                <div>
                  <h3 className="font-semibold mb-3">Delivery Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span>
                      <p className="font-medium">{selectedOrder.customer_name}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <p className="font-medium">{selectedOrder.customer_phone}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-muted-foreground text-sm">Delivery Address:</span>
                    <p className="font-medium">{selectedOrder.delivery_address}</p>
                  </div>
                  {selectedOrder.order_notes && (
                    <div className="mt-4">
                      <span className="text-muted-foreground text-sm">Order Notes:</span>
                      <p className="font-medium">{selectedOrder.order_notes}</p>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.product_name}</TableCell>
                          <TableCell>{item.product_size || '-'}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>${Number(item.unit_price).toFixed(2)}</TableCell>
                          <TableCell className="font-semibold">
                            ${Number(item.total_price).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end mt-4 text-lg font-bold">
                    Total: ${Number(selectedOrder.total_amount).toFixed(2)}
                  </div>
                </div>

                {/* Payment Information */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-sm">Payment Information</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Payment Status:</span>
                    {getPaymentStatusBadge(selectedOrder.payment_status)}
                  </div>
                  {selectedOrder.stripe_session_id && (
                    <div className="mt-2">
                      <span className="text-xs text-muted-foreground">Transaction ID:</span>
                      <p className="font-mono text-xs break-all">
                        {selectedOrder.stripe_session_id}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Review Dialog */}
        <ReviewDialog 
          open={showReviewDialog} 
          onOpenChange={setShowReviewDialog}
        />
      </div>
    </div>
  );
};

export default MyOrders;
