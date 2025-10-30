import { LocalNotifications } from '@capacitor/local-notifications';
import { supabase } from '@/lib/supabase';

export const initializeLocalNotifications = async () => {
  try {
    console.log('=== INITIALIZING LOCAL NOTIFICATIONS ===');
    
    // Check if running in Capacitor
    if (!(window as any).Capacitor) {
      console.log('❌ Not running in Capacitor - notifications disabled');
      return;
    }

    console.log('✅ Running in Capacitor');

    // Request permission
    let permStatus = await LocalNotifications.checkPermissions();
    console.log('📋 Current permission status:', JSON.stringify(permStatus, null, 2));

    if (permStatus.display === 'prompt' || permStatus.display === 'prompt-with-rationale') {
      console.log('🔔 Requesting notification permission...');
      permStatus = await LocalNotifications.requestPermissions();
      console.log('📋 Permission after request:', JSON.stringify(permStatus, null, 2));
    }

    if (permStatus.display !== 'granted') {
      console.log('❌ Local notification permission denied');
      return;
    }

    console.log('✅ Permission granted!');

    // Create notification channel (required for Android 8+)
    try {
      await LocalNotifications.createChannel({
        id: 'rewards',
        name: 'Rewards Notifications',
        description: 'Notifications for reward points and tier upgrades',
        importance: 5, // Max importance
        visibility: 1,
        sound: 'default.wav',
        vibration: true,
        lights: true,
        lightColor: '#8B4513'
      });
      console.log('✅ Notification channel created');
    } catch (channelError) {
      console.log('⚠️ Channel creation error (might already exist):', channelError);
    }

    // Listen for notification taps
    await LocalNotifications.addListener('localNotificationActionPerformed', (notification) => {
      console.log('👆 Notification tapped:', notification);
      
      // Handle notification tap - navigate based on type
      const data = notification.notification.extra;
      if (data?.route) {
        console.log('🔗 Navigating to:', data.route);
        window.location.href = data.route;
      }
    });

    console.log('✅ Local notifications initialized successfully!');

  } catch (error) {
    console.error('❌ ERROR initializing local notifications:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
  }
};

// Show local notification immediately
export const showLocalNotification = async (title: string, body: string, route?: string) => {
  try {
    console.log('=== ATTEMPTING TO SHOW NOTIFICATION ===');
    console.log('Title:', title);
    console.log('Body:', body);
    console.log('Route:', route);
    
    if (!(window as any).Capacitor) {
      console.log('❌ Not running in Capacitor - notifications disabled');
      return;
    }

    console.log('✅ Running in Capacitor');

    // Check permission first
    const permStatus = await LocalNotifications.checkPermissions();
    console.log('Permission status:', permStatus);

    if (permStatus.display !== 'granted') {
      console.log('❌ Notification permission not granted');
      return;
    }

    console.log('✅ Permission granted, scheduling notification...');

    // Get pending notifications before
    const pending = await LocalNotifications.getPending();
    console.log('Pending notifications before:', pending);

    const notificationId = Math.floor(Math.random() * 100000);
    
    const result = await LocalNotifications.schedule({
      notifications: [
        {
          title: title,
          body: body,
          id: notificationId,
          channelId: 'rewards',
          schedule: { 
            at: new Date(Date.now() + 100) // 100ms delay
          },
          sound: 'default',
          smallIcon: 'ic_stat_icon_config_sample',
          iconColor: '#8B4513',
          actionTypeId: '',
          extra: {
            route: route || '/rewards'
          }
        }
      ]
    });

    console.log('✅ Notification scheduled!', result);
    
    // Check if it was actually scheduled
    setTimeout(async () => {
      const pendingAfter = await LocalNotifications.getPending();
      console.log('Pending notifications after:', pendingAfter);
    }, 200);
  } catch (error) {
    console.error('❌ ERROR showing local notification:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
  }
};

// Send notification for reward points
export const sendRewardNotification = async (points: number, reason: string) => {
  await showLocalNotification(
    '🎁 Reward Points Earned!',
    `You earned ${points} points! ${reason}`,
    '/rewards'
  );
};

// Send notification for tier upgrade
export const sendTierUpgradeNotification = async (tier: string) => {
  const tierName = tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  await showLocalNotification(
    '🎉 Tier Upgrade!',
    `Congratulations! You've been upgraded to ${tierName}!`,
    '/rewards'
  );
};

export const cleanupLocalNotifications = async () => {
  try {
    if ((window as any).Capacitor) {
      await LocalNotifications.removeAllListeners();
    }
  } catch (error) {
    console.error('Error cleaning up local notifications:', error);
  }
};
