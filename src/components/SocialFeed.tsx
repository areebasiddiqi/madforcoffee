import { Instagram, Facebook, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export const SocialFeed = () => {
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-3 text-[hsl(var(--chocolate-dark))]">
            Follow Our Sweet Journey
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join our community for daily dessert inspiration, exclusive offers, and behind-the-scenes content
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <a
            href="https://instagram.com/madforchocolate"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <Instagram className="h-5 w-5" />
              Follow on Instagram
            </Button>
          </a>
          <a
            href="https://facebook.com/madforchocolate"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <Facebook className="h-5 w-5" />
              Like on Facebook
            </Button>
          </a>
          <a
            href="https://tiktok.com/@madforchocolate"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <TrendingUp className="h-5 w-5" />
              Watch on TikTok
            </Button>
          </a>
        </div>

        {/* Instagram feed placeholder */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="aspect-square bg-muted rounded-lg overflow-hidden hover-scale cursor-pointer"
            >
              <img
                src={`https://images.unsplash.com/photo-${1511920170033 + i * 1000}-f8396924c348?w=400&q=80`}
                alt={`Instagram post ${i}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
