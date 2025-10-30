import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { sendRewardNotification, sendTierUpgradeNotification } from '@/services/pushNotifications';

export const useRewardsNotifications = () => {
  const { user } = useAuth();
  const lastCheckedRef = useRef<string | null>(null);
  const lastTierRef = useRef<string | null>(null);
  const notifiedTransactionsRef = useRef<Set<string>>(new Set());
  const initTimeRef = useRef<Date>(new Date());
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!user?.id) return;

    // Check for new rewards
    const checkForNewRewards = async () => {
      try {
        // Get latest transaction
        const { data: transactions, error: txError } = await supabase
          .from('rewards_transactions')
          .select('*')
          .eq('user_id', user.id)
          .eq('transaction_type', 'earned')
          .order('created_at', { ascending: false })
          .limit(1);

        if (txError) throw txError;

        if (transactions && transactions.length > 0) {
          const latestTx = transactions[0];
          const txCreatedAt = new Date(latestTx.created_at);
          
          // On first check, just store the latest transaction ID without notifying
          if (!isInitializedRef.current) {
            lastCheckedRef.current = latestTx.id;
            notifiedTransactionsRef.current.add(latestTx.id);
            isInitializedRef.current = true;
            console.log('Initialized with latest transaction:', latestTx.id);
            return;
          }
          
          // Only notify for transactions created AFTER initialization AND not already notified
          if (
            txCreatedAt > initTimeRef.current &&
            lastCheckedRef.current !== latestTx.id && 
            !notifiedTransactionsRef.current.has(latestTx.id)
          ) {
            lastCheckedRef.current = latestTx.id;
            notifiedTransactionsRef.current.add(latestTx.id);
            
            // Show notification for points earned
            console.log('Showing reward notification:', latestTx.points_change);
            await sendRewardNotification(
              latestTx.points_change,
              latestTx.description || 'Thank you for your order!'
            );
          }
        }

        // Check for tier changes
        const { data: account, error: accountError } = await supabase
          .from('rewards_accounts')
          .select('tier')
          .eq('user_id', user.id)
          .single();

        if (accountError) throw accountError;

        if (account && lastTierRef.current && lastTierRef.current !== account.tier) {
          // Tier changed! Show notification
          console.log('Showing tier upgrade notification:', account.tier);
          await sendTierUpgradeNotification(account.tier);
        }
        
        if (account) {
          lastTierRef.current = account.tier;
        }

      } catch (error) {
        console.error('Error checking for rewards:', error);
      }
    };

    // Initial check
    checkForNewRewards();

    // Set up real-time subscription for new transactions
    const transactionSubscription = supabase
      .channel('rewards_transactions_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'rewards_transactions',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('New transaction detected:', payload);
          checkForNewRewards();
        }
      )
      .subscribe();

    // Set up real-time subscription for tier changes
    const accountSubscription = supabase
      .channel('rewards_accounts_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'rewards_accounts',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Account updated:', payload);
          checkForNewRewards();
        }
      )
      .subscribe();

    // Also poll every 15 seconds as backup
    const interval = setInterval(checkForNewRewards, 15000);

    return () => {
      clearInterval(interval);
      transactionSubscription.unsubscribe();
      accountSubscription.unsubscribe();
    };
  }, [user]);
};
