import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.11.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return new Response(
      JSON.stringify({ error: 'No signature' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await req.text();
    const event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Webhook event type:', event.type);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.order_id;

        if (!orderId) {
          console.error('No order_id in session metadata');
          break;
        }

        // Update order with payment info
        const { error: updateError } = await supabaseClient
          .from('orders')
          .update({
            stripe_payment_intent_id: session.payment_intent as string,
            payment_status: 'paid',
            order_status: 'processing',
          })
          .eq('id', orderId);

        if (updateError) {
          console.error('Error updating order:', updateError);
          throw updateError;
        }

        console.log('Order updated successfully:', orderId);

        // Fetch order details to get user_id
        const { data: order, error: fetchError } = await supabaseClient
          .from('orders')
          .select('user_id, total_amount')
          .eq('id', orderId)
          .single();

        if (fetchError) {
          console.error('Error fetching order:', fetchError);
        }

        console.log('Order data:', { user_id: order?.user_id, total_amount: order?.total_amount });

        // Award loyalty points if user is logged in
        if (order?.user_id) {
          try {
            console.log('Attempting to award points for user:', order.user_id, 'amount:', order.total_amount);
            
            // First, ensure rewards account exists
            const { data: rewardsAccount, error: accountError } = await supabaseClient
              .from('rewards_accounts')
              .select('id')
              .eq('user_id', order.user_id)
              .single();

            if (accountError && accountError.code === 'PGRST116') {
              // Account doesn't exist, create it
              console.log('Creating rewards account for user:', order.user_id);
              const { error: createError } = await supabaseClient
                .from('rewards_accounts')
                .insert({
                  user_id: order.user_id,
                  points_balance: 0,
                  lifetime_points: 0,
                  tier: 'sweet_start'
                });

              if (createError) {
                console.error('Error creating rewards account:', createError);
              }
            }

            // Calculate points (1 point per dollar)
            const pointsEarned = Math.floor(order.total_amount);
            console.log('Points to award:', pointsEarned);

            // Get current account balance
            const { data: currentAccount } = await supabaseClient
              .from('rewards_accounts')
              .select('points_balance, lifetime_points')
              .eq('user_id', order.user_id)
              .single();

            if (currentAccount) {
              // Update rewards account with new balances
              const { error: updateError } = await supabaseClient
                .from('rewards_accounts')
                .update({
                  points_balance: currentAccount.points_balance + pointsEarned,
                  lifetime_points: currentAccount.lifetime_points + pointsEarned,
                  updated_at: new Date().toISOString()
                })
                .eq('user_id', order.user_id);

              if (updateError) {
                console.error('Error updating rewards account:', updateError);
              } else {
                console.log('Points balance updated successfully');
              }
            }

            // Record transaction
            const { error: transactionError } = await supabaseClient
              .from('rewards_transactions')
              .insert({
                user_id: order.user_id,
                order_id: orderId,
                points_change: pointsEarned,
                transaction_type: 'earned',
                description: `Points earned from order #${orderId.substring(0, 8)}`
              });

            if (transactionError) {
              console.error('Error recording transaction:', transactionError);
            } else {
              console.log('Transaction recorded successfully');
            }

            // Update tier if needed
            const { data: updatedAccount } = await supabaseClient
              .from('rewards_accounts')
              .select('lifetime_points, tier')
              .eq('user_id', order.user_id)
              .single();

            if (updatedAccount) {
              let newTier = 'sweet_start';
              if (updatedAccount.lifetime_points >= 500) {
                newTier = 'cocoa_royalty';
              } else if (updatedAccount.lifetime_points >= 200) {
                newTier = 'chocolate_lover';
              }

              if (newTier !== updatedAccount.tier) {
                await supabaseClient
                  .from('rewards_accounts')
                  .update({ tier: newTier })
                  .eq('user_id', order.user_id);
                console.log('Tier updated to:', newTier);
                
                // Send push notification for tier upgrade
                try {
                  await fetch(`${supabaseUrl}/functions/v1/send-push-notification`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${supabaseServiceKey}`,
                    },
                    body: JSON.stringify({
                      userId: order.user_id,
                      title: '🎉 Tier Upgrade!',
                      body: `Congratulations! You've been upgraded to ${newTier.replace('_', ' ')}!`,
                      data: { type: 'tier_upgrade', tier: newTier }
                    })
                  });
                } catch (notifError) {
                  console.error('Error sending tier upgrade notification:', notifError);
                }
              }
            }
            
            // Send push notification for points earned
            try {
              await fetch(`${supabaseUrl}/functions/v1/send-push-notification`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${supabaseServiceKey}`,
                },
                body: JSON.stringify({
                  userId: order.user_id,
                  title: '🎁 Points Earned!',
                  body: `You earned ${pointsEarned} reward points from your order!`,
                  data: { type: 'points_earned', points: pointsEarned }
                })
              });
            } catch (notifError) {
              console.error('Error sending points notification:', notifError);
            }
            
            // Send auto review request after 1 hour (simulated - in production use a scheduled job)
            try {
              await fetch(`${supabaseUrl}/functions/v1/send-review-request`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${supabaseServiceKey}`,
                },
                body: JSON.stringify({
                  orderId,
                  userId: order.user_id,
                  customerEmail: order.customer_email,
                  customerName: order.customer_name
                })
              });
              console.log('Review request sent');
            } catch (reviewError) {
              console.error('Error sending review request:', reviewError);
            }

            console.log('Points awarded successfully:', pointsEarned);
          } catch (error) {
            console.error('Error in points award:', error);
          }
        } else {
          console.log('No user_id in order, skipping points award');
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        // Update order status
        const { error: updateError } = await supabaseClient
          .from('orders')
          .update({
            payment_status: 'paid',
          })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        if (updateError) {
          console.error('Error updating order:', updateError);
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        // Update order status
        const { error: updateError } = await supabaseClient
          .from('orders')
          .update({
            payment_status: 'failed',
          })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        if (updateError) {
          console.error('Error updating order:', updateError);
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        
        // Update order status
        const { error: updateError } = await supabaseClient
          .from('orders')
          .update({
            payment_status: 'refunded',
          })
          .eq('stripe_payment_intent_id', charge.payment_intent as string);

        if (updateError) {
          console.error('Error updating order:', updateError);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (err) {
    console.error('Webhook error:', err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
