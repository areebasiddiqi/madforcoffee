import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  ShoppingBag, 
  Coffee, 
  IceCream, 
  Gift, 
  User, 
  Package, 
  Info, 
  Mail,
  X,
  LogOut,
  LogIn
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { useMobileSidebar } from "@/hooks/useMobileSidebar";

export const MobileSidebar = () => {
  const { isOpen, close } = useMobileSidebar();
  const location = useLocation();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    close();
  };

  const menuItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: ShoppingBag, label: "Shop", path: "/shop" },
    { icon: Coffee, label: "Custom Drink", path: "/custom-drink" },
    { icon: IceCream, label: "Custom Dessert", path: "/custom-dessert" },
    { icon: Gift, label: "Rewards", path: "/loyalty" },
    { icon: Info, label: "About Us", path: "/about" },
    { icon: Mail, label: "Contact", path: "/contact" },
  ];

  const userMenuItems = user ? [
    { icon: Package, label: "My Orders", path: "/my-orders" },
    { icon: Gift, label: "My Rewards", path: "/rewards" },
  ] : [];

  return (
    <>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[45] lg:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-72 bg-background border-l shadow-2xl z-[50] transform transition-transform duration-300 ease-in-out lg:hidden overflow-hidden",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b bg-gradient-chocolate">
            <div className="flex items-center gap-2">
              <Coffee className="h-6 w-6 text-white" />
              <span className="text-lg font-bold text-white">Mad4Coco</span>
            </div>
          </div>

          {/* User Section */}
          {user && (
            <div className="p-4 border-b bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-chocolate flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.email}</p>
                  <p className="text-xs text-muted-foreground">Member</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-2">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors touch-manipulation",
                      isActive
                        ? "bg-gradient-chocolate text-white"
                        : "hover:bg-muted text-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}

              {/* User Menu Items */}
              {userMenuItems.length > 0 && (
                <>
                  <div className="my-2 border-t" />
                  {userMenuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={close}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors touch-manipulation",
                          isActive
                            ? "bg-gradient-chocolate text-white"
                            : "hover:bg-muted text-foreground"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <span className="text-sm font-medium">{item.label}</span>
                      </Link>
                    );
                  })}
                </>
              )}
            </div>
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t space-y-2">
            {user ? (
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={handleSignOut}
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </Button>
            ) : (
              <>
                <Link to="/login" onClick={close}>
                  <Button variant="default" className="w-full justify-start gap-3">
                    <LogIn className="h-5 w-5" />
                    <span>Sign In</span>
                  </Button>
                </Link>
                <Link to="/signup" onClick={close}>
                  <Button variant="outline" className="w-full justify-start gap-3">
                    <User className="h-5 w-5" />
                    <span>Sign Up</span>
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
