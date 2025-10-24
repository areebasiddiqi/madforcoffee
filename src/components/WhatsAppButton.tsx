import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const WhatsAppButton = () => {
  const phoneNumber = "15551234567"; // Replace with actual WhatsApp Business number
  const message = "Hi! I'd like to order from Mad for Chocolate 🍫";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 animate-fade-in"
    >
      <Button
        size="lg"
        className="rounded-full h-14 w-14 shadow-elegant hover:shadow-glow transition-all duration-300 bg-[#25D366] hover:bg-[#20BA5A]"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>
    </a>
  );
};
