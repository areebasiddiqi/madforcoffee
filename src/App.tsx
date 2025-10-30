import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileSidebar } from "@/components/MobileSidebar";
import { initializeLocalNotifications, cleanupLocalNotifications } from "@/services/pushNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { useRewardsNotifications } from "@/hooks/useRewardsNotifications";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import CustomDrink from "./pages/CustomDrink";
import CustomDessert from "./pages/CustomDessert";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyOrders from "./pages/MyOrders";
import Rewards from "./pages/Rewards";
import SessionTest from "./pages/SessionTest";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Loyalty from "./pages/Loyalty";
import Blog from "./pages/Blog";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Inner component to access auth context
const AppContent = () => {
  const { user } = useAuth();
  
  // Enable rewards notifications polling
  useRewardsNotifications();

  useEffect(() => {
    // Initialize mobile features
    const initMobile = async () => {
      // Check if running in Capacitor
      if (window.Capacitor) {
        const { StatusBar, Style } = await import('@capacitor/status-bar');
        const { SplashScreen } = await import('@capacitor/splash-screen');
        const { App: CapApp } = await import('@capacitor/app');
        
        // Hide splash screen
        await SplashScreen.hide();
        
        // Set status bar style
        await StatusBar.setStyle({ style: Style.Light });
        await StatusBar.setBackgroundColor({ color: '#8B4513' });
        
        // Handle Android back button
        CapApp.addListener('backButton', ({ canGoBack }) => {
          if (!canGoBack) {
            CapApp.exitApp();
          } else {
            window.history.back();
          }
        });
        
        // Handle deep links (Stripe redirects)
        CapApp.addListener('appUrlOpen', (data: any) => {
          const url = new URL(data.url);
          const path = url.pathname + url.search;
          window.location.href = path;
        });
        
        // Initialize local notifications
        await initializeLocalNotifications();
      }
    };

    initMobile();
    
    // Cleanup on unmount
    return () => {
      cleanupLocalNotifications();
    };
  }, [user]);

  return (
    <MobileSidebar />
  );
};

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <CartProvider>
                <AppContent />
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/custom-drink" element={<CustomDrink />} />
                      <Route path="/custom-dessert" element={<CustomDessert />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/payment-success" element={<PaymentSuccess />} />
                      <Route path="/payment-cancel" element={<PaymentCancel />} />
                      <Route path="/admin" element={<Admin />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      <Route path="/my-orders" element={<MyOrders />} />
                      <Route path="/rewards" element={<Rewards />} />
                      <Route path="/session-test" element={<SessionTest />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/loyalty" element={<Loyalty />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              </CartProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
};

export default App;
