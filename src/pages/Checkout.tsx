import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { Star } from "lucide-react";

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });

  // Pre-fill form with user data if logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email || prev.email,
        name: user.user_metadata?.full_name || prev.name,
      }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Get current session to pass auth token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      console.log('=== CHECKOUT DEBUG ===');
      console.log('User from context:', user?.id);
      console.log('Session error:', sessionError);
      console.log('Session exists:', !!session);
      console.log('Session user:', session?.user?.id);
      console.log('Access token exists:', !!session?.access_token);
      console.log('Access token preview:', session?.access_token?.substring(0, 20));
      
      // If no session but user exists, try to refresh
      if (!session && user) {
        console.log('No session but user exists - attempting refresh...');
        const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
        console.log('Refresh result:', { hasSession: !!refreshedSession, error: refreshError });
        
        if (refreshedSession) {
          console.log('Using refreshed session');
          // Use refreshed session
          const { data, error } = await supabase.functions.invoke('create-checkout-session', {
            body: {
              cartItems: cart,
              customerInfo: formData,
            },
            headers: {
              Authorization: `Bearer ${refreshedSession.access_token}`
            }
          });
          
          if (error) throw error;
          if (!data.sessionUrl) throw new Error('No checkout URL received');
          window.location.href = data.sessionUrl;
          return;
        }
      }
      
      // Call Supabase Edge Function to create checkout session
      // Detect if running in mobile app
      const isMobile = !!(window as any).Capacitor || 
                       window.location.protocol === 'capacitor:' ||
                       window.location.hostname === 'localhost';
      
      const headers: Record<string, string> = {
        'X-Platform': isMobile ? 'mobile' : 'web',
      };
      
      if (session) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }
      
      console.log('Calling Edge Function with headers:', {
        hasAuthHeader: !!headers.Authorization,
        platform: headers['X-Platform'],
        isMobile,
        capacitorExists: !!(window as any).Capacitor,
        hostname: window.location.hostname,
        headerPreview: headers.Authorization?.substring(0, 30)
      });
      
      console.log('Invoking Edge Function...');
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          cartItems: cart,
          customerInfo: formData,
        },
        headers: headers
      });

      console.log('Edge Function response:', { data, error });

      if (error) {
        console.error('Edge Function error:', error);
        throw new Error(`Edge Function error: ${error.message || JSON.stringify(error)}`);
      }

      // Redirect to Stripe Checkout using the session URL
      if (!data.sessionUrl) {
        throw new Error('No checkout URL received from Edge Function');
      }

      console.log('Redirecting to:', data.sessionUrl);
      // Redirect to Stripe Checkout page
      window.location.href = data.sessionUrl;

    } catch (error) {
      console.error('Checkout error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error details:', errorMessage);
      
      toast({
        title: "Checkout Failed",
        description: errorMessage,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold text-center mb-8 text-[hsl(var(--chocolate-dark))]">
          Checkout
        </h1>

        {/* Rewards Prompt for Non-Logged In Users */}
        {!user && (
          <Card className="mb-6 border-[hsl(var(--chocolate-medium))] bg-gradient-to-r from-amber-50 to-orange-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[hsl(var(--chocolate-medium))] rounded-full text-white">
                  <Star className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[hsl(var(--chocolate-dark))] mb-1">
                    Earn Reward Points!
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Sign in to earn 1 point for every dollar spent. Points can be redeemed for discounts and free items!
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="chocolate"
                      size="sm"
                      onClick={() => navigate('/login', { state: { from: '/checkout' } })}
                    >
                      Sign In
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/signup', { state: { from: '/checkout' } })}
                    >
                      Create Account
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rewards Info for Logged In Users */}
        {user && (
          <Card className="mb-6 border-green-500 bg-gradient-to-r from-green-50 to-emerald-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500 rounded-full text-white">
                  <Star className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">
                    You'll earn {Math.floor(getCartTotal())} points with this order!
                  </h3>
                  <p className="text-sm text-green-700">
                    Points will be added to your account after payment
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="address">Delivery Address *</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Order Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder="Any special instructions..."
                  />
                </div>

                <Button 
                  type="submit" 
                  variant="chocolate" 
                  size="lg" 
                  className="w-full"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Proceed to Payment"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.selectedSize}`}
                    className="flex justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      {item.selectedSize && (
                        <p className="text-muted-foreground text-xs">
                          {item.selectedSize}
                        </p>
                      )}
                      <p className="text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total</span>
                    <span>${getCartTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
