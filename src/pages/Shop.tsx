import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/data/products";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";

const Shop = () => {
  const [filter, setFilter] = useState<"all" | "dessert" | "drink" | "gift">("all");

  const filteredProducts = filter === "all"
    ? products
    : products.filter(p => p.category === filter);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": products.map((product, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": product.name,
        "description": product.description,
        "image": product.image,
        "offers": {
          "@type": "Offer",
          "price": product.price,
          "priceCurrency": "USD"
        }
      }
    }))
  };

  return (
    <div className="min-h-screen py-12">
      <SEO
        title="Shop - Desserts, Hot Chocolate & Coffee"
        description="Browse our menu of handcrafted chocolate desserts, premium hot chocolate, artisan coffee, and gift boxes. Order online for pickup or delivery in Bayonne, NJ."
        keywords="order desserts online Bayonne, hot chocolate delivery, chocolate café menu, brownie delivery NJ, coffee shop menu"
        schema={productSchema}
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[hsl(var(--chocolate-dark))]">
            Our Menu
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our collection of handcrafted desserts and drinks
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <Button
            variant={filter === "all" ? "chocolate" : "outline"}
            onClick={() => setFilter("all")}
          >
            All
          </Button>
          <Button
            variant={filter === "dessert" ? "chocolate" : "outline"}
            onClick={() => setFilter("dessert")}
          >
            Desserts
          </Button>
          <Button
            variant={filter === "drink" ? "chocolate" : "outline"}
            onClick={() => setFilter("drink")}
          >
            Drinks
          </Button>
          <Button
            variant={filter === "gift" ? "chocolate" : "outline"}
            onClick={() => setFilter("gift")}
          >
            Gift Boxes
          </Button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No products found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
