import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
  }
});

export type Database = {
  public: {
    Tables: {
      orders: {
        Row: {
          id: string;
          created_at: string;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          delivery_address: string;
          order_notes: string | null;
          total_amount: number;
          stripe_payment_intent_id: string | null;
          stripe_session_id: string | null;
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
          order_status: 'pending' | 'processing' | 'completed' | 'cancelled';
          user_id: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          delivery_address: string;
          order_notes?: string | null;
          total_amount: number;
          stripe_payment_intent_id?: string | null;
          stripe_session_id?: string | null;
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
          order_status?: 'pending' | 'processing' | 'completed' | 'cancelled';
        };
        Update: {
          id?: string;
          created_at?: string;
          customer_name?: string;
          customer_email?: string;
          customer_phone?: string;
          delivery_address?: string;
          order_notes?: string | null;
          total_amount?: number;
          stripe_payment_intent_id?: string | null;
          stripe_session_id?: string | null;
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
          order_status?: 'pending' | 'processing' | 'completed' | 'cancelled';
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_name: string;
          product_size: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_name: string;
          product_size?: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_name?: string;
          product_size?: string | null;
          quantity?: number;
          unit_price?: number;
          total_price?: number;
        };
      };
    };
  };
};
