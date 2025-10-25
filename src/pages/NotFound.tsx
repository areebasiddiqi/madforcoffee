import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SEO
        title="Page Not Found - 404"
        description="The page you're looking for doesn't exist. Return to Mad for Chocolate to explore our chocolate desserts and drinks."
      />
      <div className="text-center px-4">
        <h1 className="mb-4 text-6xl font-bold text-[hsl(var(--chocolate-dark))]">404</h1>
        <p className="mb-2 text-2xl font-semibold text-foreground">Sweet! But we can't find that page</p>
        <p className="mb-8 text-muted-foreground">The page you're looking for has melted away.</p>
        <Link to="/">
          <Button variant="chocolate" size="lg">
            Return to Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
