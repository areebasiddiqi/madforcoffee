import { Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link } from "react-router-dom";

export const LoyaltyBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 max-w-md w-full mx-4 animate-fade-in">
      <div className="bg-gradient-chocolate text-primary-foreground rounded-lg shadow-glow p-4 relative overflow-hidden animate-scale-in">
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full animate-pulse" />
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/5 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-2 right-2 text-primary-foreground/80 hover:text-primary-foreground z-10"
          aria-label="Close banner"
        >
          <X className="h-4 w-4" />
        </button>
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="relative">
            <Gift className="h-10 w-10 flex-shrink-0 animate-pulse" />
            <div className="absolute inset-0 animate-ping opacity-75">
              <Gift className="h-10 w-10" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-base mb-1">Join Our Loyalty Program! 🎁</h3>
            <p className="text-xs opacity-90">Earn points with every purchase & unlock exclusive rewards</p>
          </div>
          <Link to="/loyalty">
            <Button variant="secondary" size="sm" className="shadow-lg hover-scale">
              Join Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
