import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.11.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');

if (!stripeSecretKey) {
  console.error('STRIPE_SECRET_KEY is not set');
}

const stripe = new Stripe(stripeSecretKey || '', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-platform',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Check if Stripe API key is configured
    if (!stripeSecretKey) {
      throw new Error('Stripe API key not configured. Please set STRIPE_SECRET_KEY in Supabase secrets.');
    }

    // Log authorization header for debugging
    const authHeader = req.headers.get('Authorization');
    console.log('Authorization header present:', !!authHeader);
    console.log('Authorization header value:', authHeader ? authHeader.substring(0, 20) + '...' : 'none');

    // Create Supabase client with auth header
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: authHeader ? { Authorization: authHeader } : {},
        },
      }
    );

    // Get authenticated user using the JWT token from the header
    let user = null;
    let userError = null;
    
    if (authHeader) {
      try {
        const { data, error } = await supabaseClient.auth.getUser(
          authHeader.replace('Bearer ', '')
        );
        user = data.user;
        userError = error;
      } catch (err) {
        console.error('Error getting user from token:', err);
        userError = err;
      }
    }
    
    // Log user info for debugging
    console.log('Auth getUser result:', { 
      hasUser: !!user, 
      userId: user?.id || null,
      userEmail: user?.email || null,
      error: userError?.message || null 
    });
    
    if (!user) {
      console.log('WARNING: No authenticated user found. Order will be created without user_id.');
      console.log('This means no reward points will be awarded.');
    }

    const { cartItems, customerInfo } = await req.json();

    // Validate input
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      throw new Error('Invalid cart items');
    }

    if (!customerInfo || !customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
      throw new Error('Missing customer information');
    }

    // Calculate total
    const totalAmount = cartItems.reduce((sum: number, item: any) => {
      return sum + (item.price * item.quantity);
    }, 0);

    // Create order in database
    console.log('Creating order with user_id:', user?.id || 'null');
    
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .insert({
        customer_name: customerInfo.name,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        delivery_address: customerInfo.address,
        order_notes: customerInfo.notes || null,
        total_amount: totalAmount,
        payment_status: 'pending',
        order_status: 'pending',
        user_id: user?.id || null, // Link to authenticated user if logged in
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      throw orderError;
    }
    
    console.log('Order created successfully:', {
      orderId: order.id,
      user_id: order.user_id,
      total_amount: order.total_amount
    });

    // Create order items with customizations
    const orderItems = cartItems.map((item: any) => ({
      order_id: order.id,
      product_name: item.name,
      product_size: item.selectedSize || null,
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.price * item.quantity,
      customizations: item.customizations || null, // Store custom drink/dessert details
    }));

    const { error: itemsError } = await supabaseClient
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // Create Stripe line items
    const lineItems = cartItems.map((item: any) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          description: item.selectedSize ? `Size: ${item.selectedSize}` : undefined,
        },
        unit_amount: Math.round(item.price * 100), // Convert to cents
      },
      quantity: item.quantity,
    }));

    // Determine if request is from mobile app
    const origin = req.headers.get('origin') || '';
    const userAgent = req.headers.get('user-agent') || '';
    const referer = req.headers.get('referer') || '';
    const platform = req.headers.get('x-platform') || '';
    
    // Check multiple indicators for mobile app
    const isMobileApp = 
      platform === 'mobile' ||
      userAgent.toLowerCase().includes('capacitor') || 
      origin.includes('capacitor://') ||
      referer.includes('capacitor://') ||
      origin === 'capacitor://localhost' ||
      origin === 'ionic://localhost' ||
      origin === 'https://localhost' ||  // Capacitor Android uses https://localhost
      origin === 'http://localhost' ||
      (origin.includes('localhost') && userAgent.includes('wv')); // WebView indicator
    
    console.log('Mobile detection:', {
      origin,
      userAgent: userAgent.substring(0, 100),
      referer,
      platform,
      isMobileApp
    });
    
    // Set appropriate URLs for web or mobile
    const baseUrl = isMobileApp ? 'mad4coco://app' : origin;
    
    console.log('Using redirect URL:', baseUrl);
    
    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${baseUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/payment-cancel`,
      customer_email: customerInfo.email,
      metadata: {
        order_id: order.id,
      },
    });

    // Update order with session ID
    await supabaseClient
      .from('orders')
      .update({ stripe_session_id: session.id })
      .eq('id', order.id);

    return new Response(
      JSON.stringify({ 
        sessionId: session.id, 
        sessionUrl: session.url,
        orderId: order.id 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
