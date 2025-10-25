import { Link } from "react-router-dom";
import { Coffee, Instagram, Facebook, Mail, Phone, MapPin } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Coffee className="h-6 w-6 text-[hsl(var(--chocolate-dark))]" />
              <span className="text-lg font-bold text-[hsl(var(--chocolate-dark))]">
                Mad for Chocolate
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Where every sip & bite melts your heart
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/shop" className="text-muted-foreground hover:text-foreground transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href="tel:+12014376767" className="hover:text-foreground transition-colors">
                  (201) 437-6767
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href="mailto:info@madforchocolate.com" className="hover:text-foreground transition-colors">
                  info@madforchocolate.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <a 
                  href="https://maps.google.com/?q=985+Avenue+C,+Bayonne,+NJ+07002" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors"
                >
                  985 Avenue C, Bayonne, NJ 07002
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Follow Us</h3>
            <div className="flex gap-4">
              <a
                href="https://instagram.com/madforchocolatecafe"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[hsl(var(--chocolate-dark))] transition-colors"
                aria-label="Follow us on Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://facebook.com/madforchocolatecafe"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[hsl(var(--chocolate-dark))] transition-colors"
                aria-label="Follow us on Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Mad for Chocolate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
