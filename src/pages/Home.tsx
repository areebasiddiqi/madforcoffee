import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/data/products";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LoyaltyBanner } from "@/components/LoyaltyBanner";
import { SocialFeed } from "@/components/SocialFeed";
import { ReviewPrompt } from "@/components/ReviewPrompt";

const Home = () => {
  const featuredProducts = products.filter(p => p.featured);

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Mad for Chocolate",
    "image": "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1200&q=80",
    "@id": "https://madforchocolate.com",
    "url": "https://madforchocolate.com",
    "telephone": "+15551234567",
    "priceRange": "$5-$25",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Cocoa Street",
      "addressLocality": "Bayonne",
      "addressRegion": "NJ",
      "postalCode": "07002",
      "addressCountry": "US"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 40.6687,
      "longitude": -74.1143
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "08:00",
        "closes": "20:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Saturday", "Sunday"],
        "opens": "09:00",
        "closes": "21:00"
      }
    ],
    "servesCuisine": "Desserts, Coffee, Chocolate",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "287"
    }
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Artisan Desserts & Premium Hot Chocolate"
        description="Indulge in handcrafted desserts, premium hot chocolate, and artisan coffee at Mad for Chocolate in Bayonne, NJ. Order online from Sweet City's favorite chocolate café where every bite melts your heart."
        keywords="chocolate café Bayonne NJ, hot chocolate near me, dessert café Bayonne, best coffee shop Bayonne, chocolate desserts NJ, brownie sundae, lava cake, artisan coffee"
        schema={localBusinessSchema}
      />
      
      <WhatsAppButton />
      <LoyaltyBanner />
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1511381939415-e44015466834?w=1600&q=80')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/60" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-[hsl(var(--chocolate-dark))] animate-fade-in">
            Mad for Chocolate
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-muted-foreground max-w-2xl mx-auto">
            Where every sip & bite melts your heart
          </p>
          <Link to="/shop">
            <Button size="lg" variant="chocolate" className="shadow-glow">
              Shop Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-[hsl(var(--chocolate-dark))]">
              Customer Favorites
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Indulge in our most loved creations, crafted with premium chocolate and passion
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/shop">
              <Button variant="outline" size="lg">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[hsl(var(--chocolate-dark))]">
                Crafted with Love & Cocoa
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                At Mad for Chocolate, we believe that chocolate is more than just a treat—it's
                an experience. Every dessert and drink we create is made with premium ingredients
                and a passion for perfection.
              </p>
              <Link to="/about">
                <Button variant="caramel">
                  Learn Our Story
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-elegant">
              <img
                src="https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80"
                alt="Café interior"
                className="object-cover w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Feed */}
      <SocialFeed />

      {/* Review Prompt */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <ReviewPrompt />
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-gradient-chocolate text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Stay Sweet with Us</h2>
          <p className="mb-8 opacity-90">
            Subscribe to get updates on new launches, special offers, and chocolate secrets
          </p>
          <div className="max-w-md mx-auto flex gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 rounded-md text-foreground"
              aria-label="Email address"
            />
            <Button variant="secondary" size="lg">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
