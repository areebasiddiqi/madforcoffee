import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { 
  Eye, 
  RefreshCw, 
  Package, 
  DollarSign, 
  ShoppingCart,
  CheckCircle,
  XCircle,
  Clock,
  Loader2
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
  customizations?: {
    type?: 'drink' | 'dessert';
    base?: string;
    size?: string;
    temperature?: string;
    sweetness?: string;
    milk?: string;
    sauces?: string[];
    addons?: string[];
    powders?: string[];
    spreads?: string[];
    toppings?: string[];
    iceCream?: string;
    prices?: Record<string, number>;
  } | null;
};

const Admin = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setOrders(data || []);
      calculateStats(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (ordersData: Order[]) => {
    const stats = {
      total: ordersData.length,
      pending: ordersData.filter(o => o.order_status === 'pending').length,
      processing: ordersData.filter(o => o.order_status === 'processing').length,
      completed: ordersData.filter(o => o.order_status === 'completed').length,
      totalRevenue: ordersData
        .filter(o => o.payment_status === 'paid')
        .reduce((sum, o) => sum + Number(o.total_amount), 0),
    };
    setStats(stats);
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
        description: "Failed to fetch order items",
        variant: "destructive",
      });
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ order_status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      let description = "Order status updated successfully";
      
      // Special message when marking as completed
      if (newStatus === 'completed') {
        description = "Order marked as completed! Reward points will be awarded automatically.";
      }

      toast({
        title: "Success",
        description,
      });

      fetchOrders();
      
      // Update selected order if it's open
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, order_status: newStatus as any });
      }
    } catch (error) {
      console.error('Error updating order:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any }> = {
      paid: { variant: "default", icon: CheckCircle },
      pending: { variant: "secondary", icon: Clock },
      failed: { variant: "destructive", icon: XCircle },
      refunded: { variant: "outline", icon: RefreshCw },
    };

    const config = variants[status] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getOrderStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; className: string }> = {
      pending: { variant: "secondary", className: "bg-yellow-100 text-yellow-800" },
      processing: { variant: "default", className: "bg-blue-100 text-blue-800" },
      completed: { variant: "default", className: "bg-green-100 text-green-800" },
      cancelled: { variant: "destructive", className: "bg-red-100 text-red-800" },
    };

    const config = variants[status] || variants.pending;

    return (
      <Badge variant={config.variant} className={config.className}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-[hsl(var(--chocolate-dark))]">
            Order Management
          </h1>
          <Button onClick={fetchOrders} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Processing</CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.processing}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--chocolate-dark))]" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No orders found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">
                          {order.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell>
                          {new Date(order.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.customer_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {order.customer_email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${Number(order.total_amount).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {getPaymentStatusBadge(order.payment_status)}
                        </TableCell>
                        <TableCell>
                          {getOrderStatusBadge(order.order_status)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewOrderDetails(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Details Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
              <DialogDescription>
                Order ID: {selectedOrder?.id}
              </DialogDescription>
            </DialogHeader>

            {selectedOrder && (
              <div className="space-y-6">
                {/* Customer Information */}
                <div>
                  <h3 className="font-semibold mb-3">Customer Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span>
                      <p className="font-medium">{selectedOrder.customer_name}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span>
                      <p className="font-medium">{selectedOrder.customer_email}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <p className="font-medium">{selectedOrder.customer_phone}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Order Date:</span>
                      <p className="font-medium">
                        {new Date(selectedOrder.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-muted-foreground">Delivery Address:</span>
                    <p className="font-medium">{selectedOrder.delivery_address}</p>
                  </div>
                  {selectedOrder.order_notes && (
                    <div className="mt-4">
                      <span className="text-muted-foreground">Order Notes:</span>
                      <p className="font-medium">{selectedOrder.order_notes}</p>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  <div className="space-y-4">
                    {orderItems.map((item) => (
                      <Card key={item.id} className="border-l-4 border-l-[hsl(var(--chocolate-medium))]">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <h4 className="font-semibold text-lg">{item.product_name}</h4>
                              {item.product_size && (
                                <p className="text-sm text-muted-foreground">Size: {item.product_size}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-lg">${Number(item.total_price).toFixed(2)}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.quantity}x ${Number(item.unit_price).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* Customizations */}
                          {item.customizations && (
                            <div className="mt-3 pt-3 border-t space-y-2">
                              <p className="text-sm font-semibold text-[hsl(var(--chocolate-dark))]">
                                🎨 Customizations:
                              </p>
                              
                              {/* Drink Customizations */}
                              {item.customizations.type === 'drink' && (
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                  {item.customizations.base && (
                                    <div>
                                      <span className="text-muted-foreground">Base:</span>
                                      <span className="ml-2 font-medium">{item.customizations.base}</span>
                                    </div>
                                  )}
                                  {item.customizations.size && (
                                    <div>
                                      <span className="text-muted-foreground">Size:</span>
                                      <span className="ml-2 font-medium">{item.customizations.size}</span>
                                    </div>
                                  )}
                                  {item.customizations.milk && (
                                    <div>
                                      <span className="text-muted-foreground">Milk:</span>
                                      <span className="ml-2 font-medium">{item.customizations.milk}</span>
                                    </div>
                                  )}
                                  {item.customizations.sweetness && (
                                    <div>
                                      <span className="text-muted-foreground">Sweetness:</span>
                                      <span className="ml-2 font-medium">{item.customizations.sweetness}</span>
                                    </div>
                                  )}
                                  {item.customizations.sauces && item.customizations.sauces.length > 0 && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Sauces:</span>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.customizations.sauces.map((sauce, idx) => (
                                          <Badge key={idx} variant="secondary" className="text-xs">
                                            {sauce}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {item.customizations.addons && item.customizations.addons.length > 0 && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Add-ons:</span>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.customizations.addons.map((addon, idx) => (
                                          <Badge key={idx} variant="secondary" className="text-xs">
                                            {addon}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {item.customizations.powders && item.customizations.powders.length > 0 && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Powders:</span>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.customizations.powders.map((powder, idx) => (
                                          <Badge key={idx} variant="secondary" className="text-xs">
                                            {powder}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Dessert Customizations */}
                              {item.customizations.type === 'dessert' && (
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                  {item.customizations.base && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Base:</span>
                                      <span className="ml-2 font-medium">{item.customizations.base}</span>
                                    </div>
                                  )}
                                  {item.customizations.spreads && item.customizations.spreads.length > 0 && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Spreads:</span>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.customizations.spreads.map((spread, idx) => (
                                          <Badge key={idx} variant="secondary" className="text-xs">
                                            {spread}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {item.customizations.toppings && item.customizations.toppings.length > 0 && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Toppings:</span>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.customizations.toppings.map((topping, idx) => (
                                          <Badge key={idx} variant="secondary" className="text-xs">
                                            {topping}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {item.customizations.iceCream && (
                                    <div className="col-span-2">
                                      <span className="text-muted-foreground">Ice Cream:</span>
                                      <span className="ml-2 font-medium">{item.customizations.iceCream}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <div className="flex justify-end mt-4 text-lg font-bold">
                    Total: ${Number(selectedOrder.total_amount).toFixed(2)}
                  </div>
                </div>

                {/* Payment & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-muted-foreground text-sm">Payment Status:</span>
                    <div className="mt-2">
                      {getPaymentStatusBadge(selectedOrder.payment_status)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm">Order Status:</span>
                    <div className="mt-2">
                      <Select
                        value={selectedOrder.order_status}
                        onValueChange={(value) => updateOrderStatus(selectedOrder.id, value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Stripe Information */}
                {selectedOrder.stripe_session_id && (
                  <div className="bg-muted p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-sm">Stripe Information</h3>
                    <div className="space-y-1 text-xs">
                      <div>
                        <span className="text-muted-foreground">Session ID:</span>
                        <p className="font-mono">{selectedOrder.stripe_session_id}</p>
                      </div>
                      {selectedOrder.stripe_payment_intent_id && (
                        <div>
                          <span className="text-muted-foreground">Payment Intent:</span>
                          <p className="font-mono">{selectedOrder.stripe_payment_intent_id}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Admin;
