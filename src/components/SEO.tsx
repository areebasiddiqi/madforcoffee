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
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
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
