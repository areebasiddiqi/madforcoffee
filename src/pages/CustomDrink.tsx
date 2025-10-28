import { DrinkBuilder } from "@/components/DrinkBuilder";
import { SEO } from "@/components/SEO";

const CustomDrink = () => {
  return (
    <div className="min-h-screen py-12">
      <SEO
        title="Build Your Custom Drink"
        description="Create your perfect custom drink at Mad for Chocolate. Choose your base, size, milk, sauces, and more. Build it your way with our interactive drink customizer."
        keywords="custom drink, build your own drink, personalized coffee, custom latte, custom hot chocolate, drink customizer"
      />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[hsl(var(--chocolate-dark))]">
            Build It Your Way
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Create your perfect drink with our step-by-step customizer. Choose from dozens of options and watch your creation come to life.
          </p>
        </div>

        <DrinkBuilder />
      </div>
    </div>
  );
};

export default CustomDrink;
