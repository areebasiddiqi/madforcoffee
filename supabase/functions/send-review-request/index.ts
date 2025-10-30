import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { orderId, userId, customerEmail, customerName } = await req.json();

    if (!orderId || !customerEmail) {
      throw new Error('Missing required fields: orderId, customerEmail');
    }

    // Generate unique review link with tracking
    const reviewToken = crypto.randomUUID();
    const reviewLink = `https://g.page/r/YOUR_GOOGLE_PLACE_ID/review?token=${reviewToken}`;
    
    // For Google Reviews, you can also use a direct link
    const googleReviewLink = `https://search.google.com/local/writereview?placeid=YOUR_GOOGLE_PLACE_ID`;

    // Save review request to database
    const { error: insertError } = await supabase
      .from('auto_review_requests')
      .insert({
        user_id: userId,
        order_id: orderId,
        email: customerEmail,
        review_link: reviewLink,
      });

    if (insertError) throw insertError;

    // Send email with review request
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #8B4513; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .stars { font-size: 30px; color: #FFD700; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🍫 Thank You for Your Order!</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName || 'Valued Customer'},</p>
            
            <p>We hope you enjoyed your delicious treats from Mad4Coco! Your satisfaction means the world to us.</p>
            
            <p>If you loved your experience, we'd be incredibly grateful if you could take a moment to share your thoughts with a 5-star review on Google!</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <div class="stars">⭐⭐⭐⭐⭐</div>
              <a href="${googleReviewLink}" class="button">Leave a 5-Star Review</a>
            </div>
            
            <p><strong>As a thank you, you'll earn 50 bonus reward points!</strong> 🎁</p>
            
            <p>Your feedback helps us continue to serve you better and helps other chocolate lovers discover us!</p>
            
            <p>Thank you for being an amazing customer!</p>
            
            <p>Sweet regards,<br>
            <strong>The Mad4Coco Team</strong></p>
          </div>
          <div class="footer">
            <p>Mad for Chocolate | 985 Avenue C, Bayonne, NJ 07002</p>
            <p>This email was sent because you recently placed an order with us.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email using a service (you'll need to configure this)
    // For now, we'll log it
    console.log('Review request email would be sent to:', customerEmail);
    console.log('Review link:', googleReviewLink);

    // Award bonus points for clicking the review link (tracked via webhook)
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Review request sent',
        reviewLink: googleReviewLink 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    );
  }
});
