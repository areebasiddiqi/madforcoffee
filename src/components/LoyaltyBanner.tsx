import { Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link } from "react-router-dom";

export const LoyaltyBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 max-w-md w-full mx-4 animate-fade-in">
      <div className="bg-gradient-chocolate text-primary-foreground rounded-lg shadow-elegant p-4 relative">
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-2 right-2 text-primary-foreground/80 hover:text-primary-foreground"
          aria-label="Close banner"
        >
          <X className="h-4 w-4" />
        </button>
        
        <div className="flex items-center gap-3">
          <Gift className="h-8 w-8 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-bold text-sm mb-1">Join Our Loyalty Program!</h3>
            <p className="text-xs opacity-90">Earn points with every purchase & get exclusive rewards</p>
          </div>
          <Link to="/loyalty">
            <Button variant="secondary" size="sm">
              Learn More
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
