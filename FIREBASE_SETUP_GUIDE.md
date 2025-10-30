# Firebase Setup Guide for Push Notifications

## ⚠️ IMPORTANT: The app is crashing because Firebase is not configured yet!

Follow these steps to fix the crash:

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or select existing project
3. Enter project name: **"Mad4Coco"**
4. Click **Continue**
5. Disable Google Analytics (optional)
6. Click **Create project**

## Step 2: Add Android App to Firebase

1. In Firebase Console, click the **Android icon** (⚙️ Settings → Project settings)
2. Click **"Add app"** → Select **Android**
3. Enter these details:
   - **Android package name**: `com.mad4coco.app`
   - **App nickname**: Mad4Coco (optional)
   - **Debug signing certificate SHA-1**: Leave blank for now
4. Click **"Register app"**

## Step 3: Download google-services.json

1. Firebase will show **"Download google-services.json"**
2. Click **"Download google-services.json"**
3. Save the file to your computer

## Step 4: Add google-services.json to Your Project

**CRITICAL:** Place the file in the correct location:

```
android/
  app/
    google-services.json  ← PUT IT HERE!
    build.gradle
    src/
```

**Full path:** `D:\Dev\Fiverr\mad4coco-online-treats\android\app\google-services.json`

## Step 5: Enable Cloud Messaging

1. In Firebase Console, go to **Project settings**
2. Click **"Cloud Messaging"** tab
3. Under **"Cloud Messaging API (Legacy)"**, note your **Server Key**
4. Copy the **Server Key** (you'll need this for Supabase)

## Step 6: Add Server Key to Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Project Settings** → **Edge Functions** → **Secrets**
4. Add new secret:
   - **Name**: `FCM_SERVER_KEY`
   - **Value**: Paste your Firebase Server Key
5. Click **Save**

## Step 7: Rebuild the App

```bash
# From project root
npm run build
npx cap sync android

# Build APK
cd android
gradlew clean
gradlew assembleRelease
```

## Step 8: Test Push Notifications

1. Install the new APK on your device
2. Sign in to the app
3. Grant notification permission
4. Complete a test order
5. You should receive a push notification!

---

## Troubleshooting

### App Still Crashes?

1. **Check file location**: Make sure `google-services.json` is in `android/app/` folder
2. **Clean build**: Run `gradlew clean` before building
3. **Check package name**: Must be exactly `com.mad4coco.app`
4. **Sync Capacitor**: Run `npx cap sync android`

### No Notifications Received?

1. **Check FCM Server Key**: Verify it's set in Supabase
2. **Check permissions**: Make sure notification permission is granted
3. **Check logs**: Run `adb logcat | grep -i firebase`
4. **Check database**: Verify token is saved in `user_push_tokens` table

### How to View Logs

```bash
# View all logs
adb logcat

# Filter for Firebase
adb logcat | grep -i firebase

# Filter for push notifications
adb logcat | grep -i "push\|notification"

# Filter for errors
adb logcat | grep -E "ERROR|FATAL"
```

---

## What google-services.json Contains

The file contains:
- ✅ Project ID
- ✅ API keys
- ✅ App ID
- ✅ Cloud Messaging sender ID
- ✅ Storage bucket info

**DO NOT commit this file to public repositories!**

Add to `.gitignore`:
```
android/app/google-services.json
```

---

## Quick Checklist

- [ ] Created Firebase project
- [ ] Added Android app with package name `com.mad4coco.app`
- [ ] Downloaded `google-services.json`
- [ ] Placed file in `android/app/google-services.json`
- [ ] Copied FCM Server Key
- [ ] Added Server Key to Supabase as `FCM_SERVER_KEY`
- [ ] Ran `npx cap sync android`
- [ ] Rebuilt APK with `gradlew assembleRelease`
- [ ] Installed new APK on device
- [ ] Tested notifications

---

## Expected Result

After setup:
1. ✅ App opens without crashing
2. ✅ Notification permission prompt appears
3. ✅ Push token is saved to database
4. ✅ Notifications received after orders
5. ✅ Tapping notification opens Rewards page

---

## Need Help?

If you're still having issues:

1. Check Firebase Console for errors
2. View Android Studio logcat
3. Verify `google-services.json` is valid JSON
4. Make sure package name matches exactly
5. Try a clean rebuild

---

## Alternative: Disable Push Notifications Temporarily

If you want to test the app without push notifications:

Edit `src/App.tsx` and comment out this line:

```typescript
// await initializePushNotifications(user.id);
```

This will let the app run without Firebase until you're ready to set it up.
