import { Helmet } from "react-helmet-async";

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  schema?: object;
}

export const SEO = ({
  title,
  description,
  keywords = "chocolate café, hot chocolate, desserts, artisan coffee, bakery, sweet treats, chocolate shop, Bayonne NJ, coffee shop near me, dessert café near me, best hot chocolate NJ",
  image = "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1200&q=80",
  url = "https://madforchocolate.com",
  type = "website",
  schema,
}: SEOProps) => {
  const fullTitle = `${title} | Mad for Chocolate - Bayonne, NJ`;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : url;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={currentUrl} />
      
      {/* Viewport and Mobile Optimization */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
      <meta name="theme-color" content="#5D3A1A" />
      
      {/* Geo Tags for Local SEO */}
      <meta name="geo.region" content="US-NJ" />
      <meta name="geo.placename" content="Bayonne" />
      <meta name="geo.position" content="40.668741;-74.114316" />
      <meta name="ICBM" content="40.668741, -74.114316" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />
      
      {/* Schema.org structured data */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
};
