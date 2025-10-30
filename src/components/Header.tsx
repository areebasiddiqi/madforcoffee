import { Link } from "react-router-dom";
import { ShoppingCart, Coffee, User, LogOut, Package, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useMobileSidebarToggle } from "@/hooks/useMobileSidebar";

export const Header = () => {
  const { getCartCount } = useCart();
  const { user, signOut } = useAuth();
  const cartCount = getCartCount();
  const toggleSidebar = useMobileSidebarToggle();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Coffee className="h-6 w-6 text-[hsl(var(--chocolate-dark))]" />
          <span className="text-xl font-bold text-[hsl(var(--chocolate-dark))]">
            Mad for Chocolate
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Home
          </Link>
          <Link to="/shop" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Shop
          </Link>
          <Link to="/custom-drink" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Custom Drink
          </Link>
          <Link to="/custom-dessert" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Custom Dessert
          </Link>
          <Link to="/about" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            About Us
          </Link>
          <Link to="/loyalty" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Rewards
          </Link>
          <Link to="/blog" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Blog
          </Link>
          <Link to="/contact" className="text-sm font-medium hover:text-[hsl(var(--chocolate-medium))] transition-colors">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {/* Cart - always visible */}
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[hsl(var(--chocolate-dark))] text-xs text-primary-foreground flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Desktop User Menu */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hidden lg:flex">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/my-orders" className="flex items-center cursor-pointer">
                    <Package className="h-4 w-4 mr-2" />
                    My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/rewards" className="flex items-center cursor-pointer">
                    <User className="h-4 w-4 mr-2" />
                    My Rewards
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login" className="hidden lg:block">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
          )}

          {/* Mobile Sidebar Toggle - rightmost position */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
};
