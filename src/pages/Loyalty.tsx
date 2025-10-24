import { SEO } from "@/components/SEO";
import { Gift, Star, Cake, Crown, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const Loyalty = () => {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LoyaltyProgram",
    "name": "Mad for Chocolate Rewards",
    "provider": {
      "@type": "LocalBusiness",
      "name": "Mad for Chocolate",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "123 Cocoa Street",
        "addressLocality": "Bayonne",
        "addressRegion": "NJ",
        "postalCode": "07002",
        "addressCountry": "US"
      }
    }
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Loyalty & Rewards Program"
        description="Join Mad for Chocolate's loyalty program in Bayonne, NJ. Earn points with every purchase, get birthday treats, and unlock exclusive rewards. Chocolate lovers earn more!"
        keywords="loyalty program, rewards, points, Bayonne NJ, chocolate rewards, café loyalty, dessert rewards"
        schema={localBusinessSchema}
      />

      {/* Hero */}
      <section className="bg-gradient-chocolate text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <Gift className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Mad for Chocolate Rewards
          </h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto mb-8">
            Earn points every time you indulge. Unlock sweet rewards, exclusive offers, and birthday surprises!
          </p>
          <Button variant="secondary" size="lg">
            Join Now - It's Free!
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-[hsl(var(--chocolate-dark))]">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="p-6 text-center">
              <div className="h-12 w-12 rounded-full bg-gradient-chocolate text-primary-foreground flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Sign Up</h3>
              <p className="text-muted-foreground text-sm">
                Join for free and start earning points immediately with your first purchase
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="h-12 w-12 rounded-full bg-gradient-chocolate text-primary-foreground flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Earn Points</h3>
              <p className="text-muted-foreground text-sm">
                Get 1 point for every $1 spent on desserts, drinks, and gift boxes
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="h-12 w-12 rounded-full bg-gradient-chocolate text-primary-foreground flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Redeem Rewards</h3>
              <p className="text-muted-foreground text-sm">
                Use points for free treats, discounts, and exclusive menu items
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Reward Tiers */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-[hsl(var(--chocolate-dark))]">
            Reward Tiers
          </h2>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="p-6 border-2">
              <Star className="h-8 w-8 text-[hsl(var(--caramel))] mb-4" />
              <h3 className="text-xl font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Sweet Start</h3>
              <p className="text-sm text-muted-foreground mb-4">0-199 points</p>
              <ul className="space-y-2 text-sm">
                <li>✓ Birthday treat</li>
                <li>✓ Early access to new menu items</li>
                <li>✓ 5% off on your birthday month</li>
              </ul>
            </Card>

            <Card className="p-6 border-2 border-[hsl(var(--chocolate-medium))] shadow-elegant">
              <Cake className="h-8 w-8 text-[hsl(var(--chocolate-medium))] mb-4" />
              <h3 className="text-xl font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Chocolate Lover</h3>
              <p className="text-sm text-muted-foreground mb-4">200-499 points</p>
              <ul className="space-y-2 text-sm">
                <li>✓ All Sweet Start benefits</li>
                <li>✓ 10% off on birthday month</li>
                <li>✓ Free upgrade on hot chocolate</li>
                <li>✓ Exclusive seasonal offers</li>
              </ul>
            </Card>

            <Card className="p-6 border-2 border-[hsl(var(--chocolate-dark))] shadow-glow">
              <Crown className="h-8 w-8 text-[hsl(var(--chocolate-dark))] mb-4" />
              <h3 className="text-xl font-bold mb-2 text-[hsl(var(--chocolate-dark))]">Cocoa Royalty</h3>
              <p className="text-sm text-muted-foreground mb-4">500+ points</p>
              <ul className="space-y-2 text-sm">
                <li>✓ All Chocolate Lover benefits</li>
                <li>✓ 15% off on birthday month</li>
                <li>✓ Free dessert every month</li>
                <li>✓ Priority access to events</li>
                <li>✓ Personalized gift on anniversary</li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Heart className="h-12 w-12 text-[hsl(var(--chocolate-dark))] mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-6 text-[hsl(var(--chocolate-dark))]">
              More Than Just Points
            </h2>
            <p className="text-muted-foreground mb-8">
              As a Mad for Chocolate rewards member, you'll get exclusive perks like first access to 
              new seasonal flavors, invitations to special tasting events, and personalized 
              recommendations based on your favorites.
            </p>
            <Button variant="chocolate" size="lg">
              Join the Sweet Life Today
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Loyalty;
