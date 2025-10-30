import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReviewDialog = ({ open, onOpenChange }: ReviewDialogProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStarClick = (selectedRating: number) => {
    setRating(selectedRating);
    
    // If 5 stars, redirect to Google Reviews
    if (selectedRating === 5) {
      setTimeout(() => {
        window.open('https://g.page/r/YOUR_GOOGLE_PLACE_ID/review', '_blank');
        toast({
          title: "Thank you! 🌟",
          description: "Opening Google Reviews...",
        });
        onOpenChange(false);
      }, 500);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!feedback.trim()) {
      toast({
        title: "Please provide feedback",
        description: "Let us know how we can improve!",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Here you can save feedback to database or send to email
      // For now, just show success message
      
      toast({
        title: "Thank you for your feedback! 💝",
        description: "We appreciate your input and will work to improve.",
      });
      
      setFeedback("");
      setRating(0);
      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    onOpenChange(false);
    setRating(0);
    setFeedback("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            How was your experience? 🍫
          </DialogTitle>
          <DialogDescription className="text-center">
            Your feedback helps us serve you better!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Star Rating */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => handleStarClick(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`h-10 w-10 ${
                    star <= (hoveredRating || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Show feedback form for ratings < 5 */}
          {rating > 0 && rating < 5 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  How can we improve? (Optional)
                </label>
                <Textarea
                  placeholder="Tell us what went wrong or what we could do better..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  className="flex-1"
                >
                  Skip
                </Button>
                <Button
                  onClick={handleSubmitFeedback}
                  disabled={isSubmitting}
                  className="flex-1"
                  variant="chocolate"
                >
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                </Button>
              </div>
            </div>
          )}

          {/* Message for 5 stars */}
          {rating === 5 && (
            <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-2">
              <p className="text-lg font-medium text-green-600">
                🎉 Awesome! We're so glad you loved it!
              </p>
              <p className="text-sm text-muted-foreground">
                Would you mind sharing your experience on Google?
              </p>
              <Button
                onClick={() => {
                  window.open('https://g.page/r/YOUR_GOOGLE_PLACE_ID/review', '_blank');
                  onOpenChange(false);
                }}
                className="w-full"
                variant="chocolate"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Leave a Google Review
              </Button>
              <Button
                variant="ghost"
                onClick={handleSkip}
                className="w-full"
              >
                Maybe Later
              </Button>
            </div>
          )}

          {/* Initial state */}
          {rating === 0 && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Tap the stars above to rate your experience
              </p>
              <Button
                variant="ghost"
                onClick={handleSkip}
                className="mt-4"
              >
                Skip for now
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
