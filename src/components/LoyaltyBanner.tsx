import { Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export const LoyaltyBanner = () => {
  const [isVisible, setIsVisible] = useState(() => {
    // Check if banner was previously dismissed
    const dismissed = localStorage.getItem('loyaltyBannerDismissed');
    return !dismissed;
  });

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('loyaltyBannerDismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="relative z-10 pointer-events-none mb-6">
      <div className="container mx-auto px-4 max-w-md">
        <div className="bg-gradient-chocolate text-white rounded-xl shadow-xl p-4 relative pointer-events-auto">
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white transition-colors touch-manipulation"
            aria-label="Close banner"
          >
            <X className="h-4 w-4" />
          </button>
          
          {/* Content */}
          <div className="flex items-center gap-3 pr-6">
            {/* Icon */}
            <div className="flex-shrink-0">
              <div className="relative">
                <Gift className="h-10 w-10 text-white" />
              </div>
            </div>
            
            {/* Text */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base mb-1">Join Our Loyalty Program!</h3>
              <p className="text-xs text-white/90">Earn points with every purchase</p>
            </div>
            
            {/* Button */}
            <Link to="/loyalty" className="flex-shrink-0">
              <Button 
                variant="secondary" 
                size="sm" 
                className="bg-white text-[#8B4513] hover:bg-white/90 font-semibold"
              >
                Join
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
