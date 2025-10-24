import { SEO } from "@/components/SEO";

const About = () => {
  return (
    <div className="min-h-screen py-12">
      <SEO
        title="About Us - Our Story & Passion for Chocolate"
        description="Discover the story behind Mad for Chocolate, Bayonne's premier chocolate café. Learn about our passion for premium ingredients, handcrafted desserts, and community."
        keywords="about Mad for Chocolate, Bayonne chocolate café story, artisan desserts, premium chocolate, local café Bayonne"
      />
      
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center text-[hsl(var(--chocolate-dark))]">
            Our Story
          </h1>

          <div className="prose prose-lg mx-auto">
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-elegant mb-8">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&q=80"
                alt="Mad for Chocolate café interior with cozy seating"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <p className="text-lg">
                Mad for Chocolate began with a simple passion: creating the perfect chocolate
                experience. What started as a small café in Bayonne has grown into a beloved
                destination for chocolate lovers everywhere.
              </p>

              <p>
                Our journey started in 2015 when our founder, a passionate chocolatier with years
                of experience in Belgium, decided to bring authentic chocolate craftsmanship to
                our community. Every recipe is carefully developed, every ingredient thoughtfully
                sourced, and every creation made with love.
              </p>

              <p>
                We believe that chocolate is more than just a treat—it's an experience, a
                memory, a moment of pure joy. That's why we use only the finest Belgian chocolate,
                locally-sourced dairy, and premium ingredients in everything we make.
              </p>

              <h2 className="text-2xl font-bold text-[hsl(var(--chocolate-dark))] mt-12 mb-6">
                Our Values
              </h2>

              <ul className="space-y-4">
                <li>
                  <strong className="text-foreground">Quality First:</strong> We never compromise
                  on ingredients or craftsmanship
                </li>
                <li>
                  <strong className="text-foreground">Crafted with Love:</strong> Every item is
                  made fresh daily by our skilled team
                </li>
                <li>
                  <strong className="text-foreground">Community Connection:</strong> We're proud
                  to be part of this wonderful community
                </li>
                <li>
                  <strong className="text-foreground">Sustainable Sourcing:</strong> We partner
                  with ethical suppliers who share our values
                </li>
              </ul>

              <div className="bg-muted/50 p-8 rounded-lg mt-12">
                <p className="text-center text-lg italic text-foreground">
                  "Life is like a box of chocolates at Mad for Chocolate—every piece is
                  extraordinary, and you'll want to try them all."
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
