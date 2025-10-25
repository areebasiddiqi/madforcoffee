import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ReviewPrompt = () => {
  const googleReviewUrl = "https://g.page/r/CfxYOUR_PLACE_ID/review"; // Google Business review link - update with actual Place ID

  return (
    <div className="bg-card border rounded-lg p-6 text-center shadow-elegant">
      <div className="flex justify-center mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
      <h3 className="text-xl font-bold mb-2 text-[hsl(var(--chocolate-dark))]">
        Loved Your Experience?
      </h3>
      <p className="text-muted-foreground mb-4">
        Share your sweet story with others! Your review helps us grow and spread the chocolate love.
      </p>
      <div className="flex gap-3 justify-center">
        <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="chocolate">
            Leave a Google Review
          </Button>
        </a>
      </div>
    </div>
  );
};
