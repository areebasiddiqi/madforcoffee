import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { SEO } from "@/components/SEO";

const Contact = () => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message sent!",
      description: "We'll get back to you as soon as possible.",
    });
  };

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Mad for Chocolate",
    "telephone": "+15551234567",
    "email": "hello@madforchocolate.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Cocoa Street",
      "addressLocality": "Bayonne",
      "addressRegion": "NJ",
      "postalCode": "07002",
      "addressCountry": "US"
    }
  };

  return (
    <div className="min-h-screen py-12">
      <SEO
        title="Contact Us - Visit Our Café in Bayonne, NJ"
        description="Visit Mad for Chocolate at 123 Cocoa Street, Bayonne, NJ. Call (555) 123-4567 or message us on WhatsApp. Open daily with extended weekend hours."
        keywords="contact Mad for Chocolate, Bayonne café location, chocolate shop hours, visit café Bayonne NJ, directions"
        schema={contactSchema}
      />
      
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center text-[hsl(var(--chocolate-dark))]">
            Get in Touch
          </h1>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-6 w-6 text-[hsl(var(--chocolate-dark))] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Location</h3>
                      <p className="text-muted-foreground">
                        123 Cocoa Street<br />
                        Bayonne, NJ 07002
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Phone className="h-6 w-6 text-[hsl(var(--chocolate-dark))] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Phone</h3>
                      <a href="tel:+15551234567" className="text-muted-foreground hover:text-[hsl(var(--chocolate-dark))]">
                        (555) 123-4567
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <MessageCircle className="h-6 w-6 text-[hsl(var(--chocolate-dark))] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">WhatsApp</h3>
                      <a 
                        href="https://wa.me/15551234567" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-[hsl(var(--chocolate-dark))]"
                      >
                        Message Us
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Mail className="h-6 w-6 text-[hsl(var(--chocolate-dark))] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Email</h3>
                      <a href="mailto:hello@madforchocolate.com" className="text-muted-foreground hover:text-[hsl(var(--chocolate-dark))]">
                        hello@madforchocolate.com
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Clock className="h-6 w-6 text-[hsl(var(--chocolate-dark))] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Business Hours</h3>
                      <div className="text-muted-foreground space-y-1">
                        <p>Monday - Friday: 8:00 AM - 8:00 PM</p>
                        <p>Saturday - Sunday: 9:00 AM - 9:00 PM</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="contact-name">Name</Label>
                    <Input id="contact-name" required />
                  </div>

                  <div>
                    <Label htmlFor="contact-email">Email</Label>
                    <Input id="contact-email" type="email" required />
                  </div>

                  <div>
                    <Label htmlFor="contact-subject">Subject</Label>
                    <Input id="contact-subject" required />
                  </div>

                  <div>
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      required
                      placeholder="Tell us how we can help you..."
                    />
                  </div>

                  <Button type="submit" variant="chocolate" className="w-full">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Map */}
          <div className="rounded-lg overflow-hidden shadow-elegant h-[400px] bg-muted mb-6">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.9663095343008!2d-74.11431668459391!3d40.668741479338845!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDQwJzA3LjUiTiA3NMKwMDYnNTEuNSJX!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Mad for Chocolate Location - 123 Cocoa Street, Bayonne, NJ"
            />
          </div>
          
          <div className="text-center">
            <a 
              href="https://g.page/r/YOUR_GOOGLE_BUSINESS_ID" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="lg">
                <MapPin className="mr-2 h-5 w-5" />
                Get Directions on Google Maps
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
