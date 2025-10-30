import { useNavigate } from "react-router-dom";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen py-12 flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-2xl">
        <Card className="text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-orange-500" />
            </div>
            <CardTitle className="text-3xl">Payment Cancelled</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-lg text-muted-foreground">
                Your payment was cancelled.
              </p>
              <p className="text-sm text-muted-foreground">
                No charges were made to your account. Your cart items are still saved.
              </p>
              <p className="text-sm text-muted-foreground">
                You can return to checkout whenever you're ready to complete your order.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                variant="chocolate"
                size="lg"
                onClick={() => navigate("/checkout")}
              >
                Return to Checkout
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate("/cart")}
              >
                View Cart
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentCancel;
