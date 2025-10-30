# 📱 Mobile App Setup with Capacitor

## 🎯 Overview

Convert the Mad4Coco web app into native iOS and Android apps using Capacitor.

## 📋 Prerequisites

### Required Software

1. **Node.js** (already installed)
2. **Android Studio** (for Android development)
   - Download: https://developer.android.com/studio
3. **Xcode** (for iOS development - Mac only)
   - Download from Mac App Store
4. **CocoaPods** (for iOS - Mac only)
   ```bash
   sudo gem install cocoapods
   ```

## 🚀 Step-by-Step Setup

### Step 1: Install Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/ios
```

### Step 2: Initialize Capacitor

```bash
npx cap init
```

**Configuration:**
- App name: `Mad4Coco`
- App ID: `com.mad4coco.app` (or your custom domain)
- Web directory: `dist`

### Step 3: Update package.json

Add these scripts:

```json
{
  "scripts": {
    "build": "vite build",
    "cap:sync": "cap sync",
    "cap:android": "cap open android",
    "cap:ios": "cap open ios",
    "mobile:build": "npm run build && cap sync",
    "mobile:android": "npm run build && cap sync && cap open android",
    "mobile:ios": "npm run build && cap sync && cap open ios"
  }
}
```

### Step 4: Build the Web App

```bash
npm run build
```

### Step 5: Add Mobile Platforms

```bash
# Add Android
npx cap add android

# Add iOS (Mac only)
npx cap add ios
```

### Step 6: Sync Assets

```bash
npx cap sync
```

## 📱 Platform-Specific Setup

### Android Setup

1. **Open Android Studio:**
   ```bash
   npm run cap:android
   ```

2. **Configure Build:**
   - Android Studio will open
   - Wait for Gradle sync to complete
   - Click "Run" to test on emulator or device

3. **Update AndroidManifest.xml:**
   Location: `android/app/src/main/AndroidManifest.xml`
   
   Add permissions:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
   <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
   ```

### iOS Setup (Mac Only)

1. **Open Xcode:**
   ```bash
   npm run cap:ios
   ```

2. **Configure Project:**
   - Select your development team
   - Update bundle identifier
   - Configure signing

3. **Update Info.plist:**
   Location: `ios/App/App/Info.plist`
   
   Add permissions:
   ```xml
   <key>NSCameraUsageDescription</key>
   <string>To take photos for orders</string>
   <key>NSPhotoLibraryUsageDescription</key>
   <string>To select photos for orders</string>
   ```

## 🔧 Capacitor Configuration

Create/update `capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mad4coco.app',
  appName: 'Mad4Coco',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    hostname: 'app.mad4coco.com',
    // For development, use:
    // url: 'http://localhost:5173',
    // cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#8B4513',
      showSpinner: false,
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#8B4513',
    },
  },
};

export default config;
```

## 🎨 Mobile-Specific Features

### 1. Install Capacitor Plugins

```bash
# Status Bar
npm install @capacitor/status-bar

# Splash Screen
npm install @capacitor/splash-screen

# Camera
npm install @capacitor/camera

# Geolocation
npm install @capacitor/geolocation

# Push Notifications
npm install @capacitor/push-notifications

# App
npm install @capacitor/app

# Haptics
npm install @capacitor/haptics

# Share
npm install @capacitor/share
```

### 2. Update App.tsx for Mobile

```typescript
import { useEffect } from 'react';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

function App() {
  useEffect(() => {
    // Initialize mobile features
    const initMobile = async () => {
      // Hide splash screen
      await SplashScreen.hide();
      
      // Set status bar
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#8B4513' });
      
      // Handle back button on Android
      CapApp.addListener('backButton', ({ canGoBack }) => {
        if (!canGoBack) {
          CapApp.exitApp();
        } else {
          window.history.back();
        }
      });
    };

    initMobile();

    return () => {
      CapApp.removeAllListeners();
    };
  }, []);

  // ... rest of app
}
```

### 3. Add Mobile-Specific Components

Create `src/hooks/useMobile.ts`:

```typescript
import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

export const useMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');

  useEffect(() => {
    const mobile = Capacitor.isNativePlatform();
    const plat = Capacitor.getPlatform() as 'ios' | 'android' | 'web';
    
    setIsMobile(mobile);
    setPlatform(plat);
  }, []);

  return { isMobile, platform };
};
```

### 4. Add Share Functionality

```typescript
import { Share } from '@capacitor/share';

const shareOrder = async (orderId: string) => {
  await Share.share({
    title: 'My Mad4Coco Order',
    text: `Check out my order #${orderId}!`,
    url: `https://mad4coco.com/orders/${orderId}`,
    dialogTitle: 'Share Order',
  });
};
```

### 5. Add Camera for Profile Photos

```typescript
import { Camera, CameraResultType } from '@capacitor/camera';

const takePicture = async () => {
  const image = await Camera.getPhoto({
    quality: 90,
    allowEditing: true,
    resultType: CameraResultType.Uri
  });
  
  return image.webPath;
};
```

## 🎨 App Icons and Splash Screens

### Generate Icons

1. **Create base icon:**
   - Size: 1024x1024 px
   - Format: PNG with transparency
   - Location: `public/icon.png`

2. **Use Capacitor Assets Generator:**
   ```bash
   npm install -g @capacitor/assets
   npx capacitor-assets generate
   ```

### Custom Splash Screen

Create `resources/splash.png` (2732x2732 px)

## 🔐 Environment Variables for Mobile

Update `.env` for production:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-key
VITE_APP_URL=https://app.mad4coco.com
```

## 📦 Build for Production

### Android APK

```bash
# Build web app
npm run build

# Sync with Capacitor
npx cap sync android

# Open Android Studio
npx cap open android

# In Android Studio:
# Build > Generate Signed Bundle / APK
# Select APK
# Create/select keystore
# Build Release APK
```

### iOS App Store

```bash
# Build web app
npm run build

# Sync with Capacitor
npx cap sync ios

# Open Xcode
npx cap open ios

# In Xcode:
# Product > Archive
# Distribute App
# Upload to App Store Connect
```

## 🧪 Testing

### Test on Emulator

**Android:**
```bash
npm run mobile:android
# Click "Run" in Android Studio
```

**iOS:**
```bash
npm run mobile:ios
# Click "Run" in Xcode
```

### Test on Physical Device

**Android:**
1. Enable Developer Options on device
2. Enable USB Debugging
3. Connect via USB
4. Select device in Android Studio
5. Click "Run"

**iOS:**
1. Connect iPhone via USB
2. Trust computer on iPhone
3. Select device in Xcode
4. Click "Run"

## 🔄 Development Workflow

### Live Reload (Development)

Update `capacitor.config.ts`:

```typescript
const config: CapacitorConfig = {
  // ... other config
  server: {
    url: 'http://192.168.1.100:5173', // Your computer's IP
    cleartext: true
  }
};
```

Then:
```bash
# Start dev server
npm run dev

# Sync to mobile
npx cap sync

# Open in IDE
npx cap open android  # or ios
```

### Production Build

```bash
# Build and sync
npm run mobile:build

# Open and test
npm run mobile:android  # or mobile:ios
```

## 📱 Mobile-Specific UI Improvements

### 1. Add Safe Area Padding

```css
/* src/index.css */
body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
```

### 2. Improve Touch Targets

```css
/* Minimum 44x44 px for touch targets */
.button, .link {
  min-height: 44px;
  min-width: 44px;
}
```

### 3. Add Pull-to-Refresh

```typescript
import { useEffect } from 'react';
import { CapApp } from '@capacitor/app';

const MyOrders = () => {
  useEffect(() => {
    const handleRefresh = () => {
      fetchOrders();
    };

    // Add pull-to-refresh listener
    window.addEventListener('refresh', handleRefresh);

    return () => {
      window.removeEventListener('refresh', handleRefresh);
    };
  }, []);
};
```

## 🚀 App Store Submission

### Android (Google Play)

1. **Create Google Play Console Account**
2. **Create App Listing**
3. **Upload APK/AAB**
4. **Fill Store Listing:**
   - App name: Mad4Coco
   - Description
   - Screenshots (phone, tablet)
   - Feature graphic
   - Category: Food & Drink
5. **Submit for Review**

### iOS (App Store)

1. **Create App Store Connect Account**
2. **Create App Record**
3. **Upload Build via Xcode**
4. **Fill App Information:**
   - Name: Mad4Coco
   - Subtitle
   - Description
   - Screenshots (all device sizes)
   - App icon
   - Category: Food & Drink
5. **Submit for Review**

## 📊 Analytics and Monitoring

### Add Firebase

```bash
npm install @capacitor-firebase/analytics
npm install @capacitor-firebase/crashlytics
```

### Configure Firebase

```typescript
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

// Track events
await FirebaseAnalytics.logEvent({
  name: 'order_placed',
  params: {
    order_id: orderId,
    total: totalAmount,
  },
});
```

## 🔔 Push Notifications

### Setup

```bash
npm install @capacitor/push-notifications
```

### Configure

```typescript
import { PushNotifications } from '@capacitor/push-notifications';

const initPushNotifications = async () => {
  // Request permission
  const result = await PushNotifications.requestPermissions();
  
  if (result.receive === 'granted') {
    // Register for push
    await PushNotifications.register();
  }
  
  // Listen for token
  PushNotifications.addListener('registration', (token) => {
    console.log('Push token:', token.value);
    // Send to backend
  });
  
  // Listen for notifications
  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('Notification:', notification);
  });
};
```

## ✅ Checklist

- [ ] Install Capacitor and dependencies
- [ ] Initialize Capacitor configuration
- [ ] Add Android platform
- [ ] Add iOS platform (if on Mac)
- [ ] Configure app icons and splash screens
- [ ] Add mobile-specific plugins
- [ ] Update UI for mobile (safe areas, touch targets)
- [ ] Test on emulators
- [ ] Test on physical devices
- [ ] Configure environment variables
- [ ] Build production APK/IPA
- [ ] Submit to app stores

## 🎉 Result

You'll have:
- ✅ Native Android app
- ✅ Native iOS app
- ✅ Same codebase as web app
- ✅ Native features (camera, push notifications, etc.)
- ✅ App store ready builds

Your customers can now order Mad4Coco treats from their mobile devices with a native app experience! 📱☕🧁
