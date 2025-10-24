import { SEO } from "@/components/SEO";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const blogPosts = [
  {
    id: 1,
    title: "The Ultimate Guide to Hot Chocolate in Bayonne, NJ",
    excerpt: "Discover why Mad for Chocolate serves the best hot chocolate in Bayonne. Learn about our premium cocoa sourcing and secret recipe.",
    image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=800&q=80",
    date: "2024-01-15",
    category: "Chocolate Guide",
    slug: "ultimate-guide-hot-chocolate-bayonne-nj"
  },
  {
    id: 2,
    title: "5 Best Desserts to Try at Our Chocolate Café",
    excerpt: "From brownie sundaes to lava cakes, explore our customer favorites and what makes each dessert special.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80",
    date: "2024-01-10",
    category: "Menu Spotlight",
    slug: "best-desserts-chocolate-cafe"
  },
  {
    id: 3,
    title: "Coffee Shop Near Me: Why Mad for Chocolate Stands Out",
    excerpt: "Looking for a cozy coffee shop in Bayonne? Here's what makes our café the perfect spot for your daily coffee fix.",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80",
    date: "2024-01-05",
    category: "Local Guide",
    slug: "best-coffee-shop-bayonne"
  },
  {
    id: 4,
    title: "Chocolate Gift Boxes: Perfect for Every Occasion",
    excerpt: "Explore our curated chocolate gift boxes perfect for birthdays, anniversaries, and corporate gifts in the Bayonne area.",
    image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=800&q=80",
    date: "2023-12-28",
    category: "Gifts & Occasions",
    slug: "chocolate-gift-boxes-occasions"
  },
];

const Blog = () => {
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Mad for Chocolate Blog",
    "description": "Chocolate guides, dessert recipes, and café updates from Bayonne's favorite chocolate café",
    "publisher": {
      "@type": "Organization",
      "name": "Mad for Chocolate",
      "logo": {
        "@type": "ImageObject",
        "url": "https://madforchocolate.com/logo.png"
      }
    }
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Blog - Chocolate Guides & Dessert Recipes"
        description="Explore chocolate guides, dessert recipes, and café updates from Mad for Chocolate in Bayonne, NJ. Your source for all things chocolate and coffee!"
        keywords="chocolate blog, dessert recipes, hot chocolate guide, Bayonne café blog, coffee tips, chocolate recipes"
        schema={blogSchema}
      />

      {/* Hero */}
      <section className="bg-gradient-chocolate text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            The Sweet Chronicles
          </h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Chocolate guides, dessert inspiration, and café stories from Bayonne's sweetest spot
          </p>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {blogPosts.map((post) => (
              <Card key={post.id} className="overflow-hidden hover-scale">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-48 object-cover"
                  loading="lazy"
                />
                <div className="p-6">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <span className="text-[hsl(var(--chocolate-medium))] font-medium">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(post.date).toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold mb-3 text-[hsl(var(--chocolate-dark))]">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {post.excerpt}
                  </p>
                  <Link to={`/blog/${post.slug}`}>
                    <Button variant="outline" className="gap-2">
                      Read More
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blog;
