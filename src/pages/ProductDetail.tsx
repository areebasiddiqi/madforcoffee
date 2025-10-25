import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/SEO";

const ProductDetail = () => {
  const { id } = useParams();
  const product = products.find((p) => p.id === id);
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>("");

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Link to="/shop">
            <Button variant="chocolate">Back to Shop</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      return; // Don't add if size required but not selected
    }
    addToCart(product, selectedSize || undefined);
  };

  const currentPrice = selectedSize && product.sizes
    ? product.sizes.find(s => s.name === selectedSize)?.price || product.price
    : product.price;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "image": product.image,
    "offers": {
      "@type": "Offer",
      "price": currentPrice,
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "Mad for Chocolate"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "127"
    }
  };

  return (
    <div className="min-h-screen py-12">
      <SEO
        title={`${product.name} - Order Online`}
        description={`${product.description} Order ${product.name} online from Mad for Chocolate in Bayonne, NJ. Premium chocolate desserts and drinks.`}
        keywords={`${product.name}, ${product.category}, chocolate desserts Bayonne, order desserts online, ${product.category} near me`}
        image={product.image}
        type="product"
        schema={productSchema}
      />
      <div className="container mx-auto px-4">
        <Link to="/shop" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Shop
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="relative aspect-square rounded-lg overflow-hidden shadow-elegant">
            <img
              src={product.image}
              alt={`${product.name} - ${product.description} from Mad for Chocolate Bayonne`}
              className="object-cover w-full h-full"
            />
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-4xl font-bold mb-4 text-[hsl(var(--chocolate-dark))]">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-[hsl(var(--chocolate-medium))] mb-6">
              ${currentPrice.toFixed(2)}
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              {product.description}
            </p>

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-8">
                <h3 className="font-semibold mb-4">Select Size:</h3>
                <RadioGroup value={selectedSize} onValueChange={setSelectedSize}>
                  <div className="space-y-3">
                    {product.sizes.map((size) => (
                      <div key={size.name} className="flex items-center space-x-2">
                        <RadioGroupItem value={size.name} id={size.name} />
                        <Label htmlFor={size.name} className="cursor-pointer">
                          {size.name} - ${size.price.toFixed(2)}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="mb-8">
                <h3 className="font-semibold mb-4">Ingredients:</h3>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  {product.ingredients.map((ingredient, index) => (
                    <li key={index}>{ingredient}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Add to Cart Button */}
            <Button
              size="lg"
              variant="chocolate"
              className="w-full md:w-auto"
              onClick={handleAddToCart}
              disabled={product.sizes && product.sizes.length > 0 && !selectedSize}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>

            {product.sizes && product.sizes.length > 0 && !selectedSize && (
              <p className="text-sm text-muted-foreground mt-2">Please select a size</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
