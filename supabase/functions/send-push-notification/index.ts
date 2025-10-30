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
    const fcmServerKey = Deno.env.get('FCM_SERVER_KEY'); // Firebase Cloud Messaging key

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId, title, body, data } = await req.json();

    if (!userId || !title || !body) {
      throw new Error('Missing required fields: userId, title, body');
    }

    // Get user's push tokens
    const { data: tokens, error: tokenError } = await supabase
      .from('user_push_tokens')
      .select('push_token, platform')
      .eq('user_id', userId);

    if (tokenError) throw tokenError;

    if (!tokens || tokens.length === 0) {
      console.log('No push tokens found for user:', userId);
      return new Response(
        JSON.stringify({ message: 'No push tokens found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Send notifications to all user's devices
    const results = await Promise.all(
      tokens.map(async (tokenData) => {
        if (tokenData.platform === 'android' && fcmServerKey) {
          return await sendFCMNotification(
            fcmServerKey,
            tokenData.push_token,
            title,
            body,
            data
          );
        }
        return { success: false, reason: 'Platform not supported or FCM key missing' };
      })
    );

    return new Response(
      JSON.stringify({ 
        success: true, 
        sent: results.filter(r => r.success).length,
        total: results.length 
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

async function sendFCMNotification(
  serverKey: string,
  token: string,
  title: string,
  body: string,
  data?: any
) {
  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `key=${serverKey}`,
      },
      body: JSON.stringify({
        to: token,
        notification: {
          title,
          body,
          icon: 'ic_notification',
          color: '#8B4513',
        },
        data: data || {},
        priority: 'high',
      }),
    });

    const result = await response.json();
    
    if (result.success === 1) {
      return { success: true };
    } else {
      console.error('FCM error:', result);
      return { success: false, reason: result.results?.[0]?.error || 'Unknown error' };
    }
  } catch (error) {
    console.error('FCM request error:', error);
    return { success: false, reason: error.message };
  }
}
