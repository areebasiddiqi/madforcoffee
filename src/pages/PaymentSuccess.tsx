import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [isLoading, setIsLoading] = useState(true);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // Clear cart after successful payment
    if (sessionId) {
      clearCart();
      setIsLoading(false);
    } else {
      // If no session ID, redirect to home
      navigate("/");
    }
  }, [sessionId, clearCart, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--chocolate-dark))]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-2xl">
        <Card className="text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-3xl">Payment Successful!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-lg text-muted-foreground">
                Thank you for your order!
              </p>
              <p className="text-sm text-muted-foreground">
                We've received your payment and will start processing your order right away.
              </p>
              <p className="text-sm text-muted-foreground">
                You'll receive a confirmation email shortly with your order details.
              </p>
            </div>

            {sessionId && (
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-xs text-muted-foreground">Transaction ID</p>
                <p className="text-sm font-mono break-all">{sessionId}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                variant="chocolate"
                size="lg"
                onClick={() => navigate("/")}
              >
                Continue Shopping
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate("/menu")}
              >
                View Menu
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentSuccess;
