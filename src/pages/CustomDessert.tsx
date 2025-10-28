import { DessertBuilder } from "@/components/DessertBuilder";
import { SEO } from "@/components/SEO";

const CustomDessert = () => {
  return (
    <div className="min-h-screen py-12">
      <SEO
        title="Build Your Custom Dessert"
        description="Design your dream dessert at Mad for Chocolate. Choose your base, spreads, toppings, and ice cream. Build it your way with our interactive dessert customizer."
        keywords="custom dessert, build your own dessert, personalized waffle, custom crepe, dessert customizer, custom treats"
      />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[hsl(var(--chocolate-dark))]">
            Build Your Own Dessert
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Create your perfect dessert masterpiece. Start with a base and add your favorite spreads, toppings, and ice cream.
          </p>
        </div>

        <DessertBuilder />
      </div>
    </div>
  );
};

export default CustomDessert;
